'use client'

import { useState } from 'react'
import AnimationPreview from '@/components/AnimationPreview'
import EditableSidebar from '@/components/EditableSidebar'

export default function Home() {
  const [openingLine, setOpeningLine] = useState('Now my startup\n#grow-in-public')
  const [mainHeadline, setMainHeadline] = useState('Follow our journey on Unicorns Club!')
  const [mainImage, setMainImage] = useState<string | null>(null)
  const [headlineFont, setHeadlineFont] = useState('Arial')
  const [reactionEmoji, setReactionEmoji] = useState('😎')
  const [showReactionEmoji, setShowReactionEmoji] = useState(true)
  const [coverAnimation, setCoverAnimation] = useState('Party Pop')
  const [brandLogo, setBrandLogo] = useState<string | null>(null)
  const [captionText, setCaptionText] = useState('unicorns.club')
  const [backgroundColor, setBackgroundColor] = useState('#1a1a2e')

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Animation Preview - Left Side */}
          <div className="flex-1">
            <AnimationPreview
              openingLine={openingLine}
              mainHeadline={mainHeadline}
              mainImage={mainImage}
              headlineFont={headlineFont}
              reactionEmoji={reactionEmoji}
              showReactionEmoji={showReactionEmoji}
              coverAnimation={coverAnimation}
              brandLogo={brandLogo}
              captionText={captionText}
              backgroundColor={backgroundColor}
            />
          </div>

          {/* Editable Sidebar - Right Side */}
          <div className="w-full lg:w-96 lg:shrink-0">
            <EditableSidebar
              openingLine={openingLine}
              mainHeadline={mainHeadline}
              mainImage={mainImage}
              headlineFont={headlineFont}
              reactionEmoji={reactionEmoji}
              showReactionEmoji={showReactionEmoji}
              coverAnimation={coverAnimation}
              brandLogo={brandLogo}
              captionText={captionText}
              backgroundColor={backgroundColor}
              onOpeningLineChange={setOpeningLine}
              onMainHeadlineChange={setMainHeadline}
              onMainImageChange={setMainImage}
              onHeadlineFontChange={setHeadlineFont}
              onReactionEmojiChange={setReactionEmoji}
              onShowReactionEmojiChange={setShowReactionEmoji}
              onCoverAnimationChange={setCoverAnimation}
              onBrandLogoChange={setBrandLogo}
              onCaptionTextChange={setCaptionText}
              onBackgroundColorChange={setBackgroundColor}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
