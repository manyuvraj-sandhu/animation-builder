# MP4 Export Setup

The MP4 export functionality requires FFmpeg to be installed on your system.

## Installation

### macOS
```bash
brew install ffmpeg
```

### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

### Windows
1. Download FFmpeg from https://ffmpeg.org/download.html
2. Extract and add to your system PATH
3. Or use Chocolatey: `choco install ffmpeg`

## Verification

Verify FFmpeg is installed:
```bash
ffmpeg -version
```

The API route at `/api/convert-to-mp4` will use FFmpeg to convert WebM videos to MP4 format.

## How It Works

1. **Client-side**: The animation is captured frame-by-frame using `html2canvas` and recorded as WebM using `MediaRecorder`
2. **Server-side**: The WebM file is sent to the API route which converts it to MP4 using FFmpeg
3. **Download**: The converted MP4 is automatically downloaded to the user's device

