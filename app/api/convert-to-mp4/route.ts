import { NextRequest, NextResponse } from 'next/server'
import { writeFile, readFile, unlink } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export async function POST(request: NextRequest) {
  try {
    // Get the uploaded WebM file
    const formData = await request.formData()
    const file = formData.get('video') as File

    if (!file) {
      return NextResponse.json(
        { error: 'No video file provided' },
        { status: 400 }
      )
    }

    // Try to find ffmpeg - always try /opt/homebrew/bin/ffmpeg first on macOS
    const ffmpegPaths = [
      '/opt/homebrew/bin/ffmpeg',
      '/usr/local/bin/ffmpeg',
      'ffmpeg',
      '/usr/bin/ffmpeg',
    ]
    
    let ffmpegPath = null
    for (const path of ffmpegPaths) {
      try {
        await execAsync(`"${path}" -version`, { timeout: 2000 })
        ffmpegPath = path
        break
      } catch (error) {
        console.log(`FFmpeg not found at ${path}`)
        continue
      }
    }
    
    if (!ffmpegPath) {
      console.error('FFmpeg not found in any location')
      // FFmpeg not found - return error instead of WebM
      return NextResponse.json(
        { error: 'FFmpeg is not installed. Please install FFmpeg to export as MP4.' },
        { status: 500 }
      )
    }

    // Create temporary file paths
    const inputPath = join(tmpdir(), `input-${Date.now()}.webm`)
    const outputPath = join(tmpdir(), `output-${Date.now()}.mp4`)

    try {
      // Save uploaded file to temporary location
      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      await writeFile(inputPath, buffer)

      // Convert WebM to MP4 using ffmpeg
      // Scale to ensure dimensions are even (required by libx264)
      await execAsync(
        `${ffmpegPath} -i "${inputPath}" -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -preset fast -crf 23 -movflags +faststart -pix_fmt yuv420p -an "${outputPath}" -y`,
        { timeout: 30000 } // 30 second timeout
      )

      // Read the converted MP4 file
      const mp4Buffer = await readFile(outputPath)

      // Clean up temporary files
      await unlink(inputPath).catch(() => {})
      await unlink(outputPath).catch(() => {})

      // Return the MP4 file
      return new NextResponse(mp4Buffer, {
        headers: {
          'Content-Type': 'video/mp4',
          'Content-Disposition': 'attachment; filename="animation.mp4"',
        },
      })
    } catch (error) {
      // Clean up on error
      await unlink(inputPath).catch(() => {})
      await unlink(outputPath).catch(() => {})

      console.error('FFmpeg conversion error:', error)
      // Return error instead of WebM fallback
      return NextResponse.json(
        { error: 'Failed to convert video to MP4', details: String(error) },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Conversion error:', error)
    return NextResponse.json(
      { error: 'Failed to process video', details: String(error) },
      { status: 500 }
    )
  }
}

