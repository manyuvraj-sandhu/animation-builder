'use client'

import { useRef, ChangeEvent } from 'react'
import { Label } from './ui/label'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Select } from './ui/select'
import { Button } from './ui/button'

interface EditableSidebarProps {
  openingLine: string
  mainHeadline: string
  mainImage: string | null
  headlineFont: string
  reactionEmoji: string
  showReactionEmoji: boolean
  coverAnimation: string
  brandLogo: string | null
  captionText: string
  backgroundColor: string
  onOpeningLineChange: (value: string) => void
  onMainHeadlineChange: (value: string) => void
  onMainImageChange: (file: string | null) => void
  onHeadlineFontChange: (value: string) => void
  onReactionEmojiChange: (value: string) => void
  onShowReactionEmojiChange: (value: boolean) => void
  onCoverAnimationChange: (value: string) => void
  onBrandLogoChange: (file: string | null) => void
  onCaptionTextChange: (value: string) => void
  onBackgroundColorChange: (value: string) => void
}

const MAX_SYMBOLS = 200

export default function EditableSidebar({
  openingLine,
  mainHeadline,
  mainImage,
  headlineFont,
  reactionEmoji,
  showReactionEmoji,
  coverAnimation,
  brandLogo,
  captionText,
  backgroundColor,
  onOpeningLineChange,
  onMainHeadlineChange,
  onMainImageChange,
  onHeadlineFontChange,
  onReactionEmojiChange,
  onShowReactionEmojiChange,
  onCoverAnimationChange,
  onBrandLogoChange,
  onCaptionTextChange,
  onBackgroundColorChange,
}: EditableSidebarProps) {
  const mainImageInputRef = useRef<HTMLInputElement>(null)
  const brandLogoInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = (
    file: File | null,
    callback: (url: string | null) => void
  ) => {
    if (!file) {
      callback(null)
      return
    }

    // Validate file type
    const validTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp']
    if (!validTypes.includes(file.type)) {
      alert('Invalid file type. Please upload PNG, JPG, JPEG, or WEBP files.')
      return
    }

    // Validate file size (20MB)
    if (file.size > 20 * 1024 * 1024) {
      alert('File size exceeds 20MB limit.')
      return
    }

    // Create object URL for preview
    const url = URL.createObjectURL(file)
    callback(url)
  }

  const handleMainImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    handleFileUpload(file, onMainImageChange)
  }

  const handleBrandLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    handleFileUpload(file, onBrandLogoChange)
  }

  const openingLineSymbolsLeft = MAX_SYMBOLS - openingLine.length
  const captionSymbolsLeft = MAX_SYMBOLS - captionText.length

  return (
    <div className="w-full max-w-md bg-white rounded-lg p-6 space-y-8 overflow-y-auto max-h-[calc(100vh-2rem)]">
      {/* TEMPLATE Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold uppercase">TEMPLATE</h2>
        <div className="space-y-2">
          <Label htmlFor="template">Select a template*</Label>
          <Select id="template" defaultValue="text-screenshot">
            <option value="text-screenshot">Text & Screenshot</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="background">BACKGROUND</Label>
          <div className="flex items-center gap-3">
            <Input
              id="background"
              type="color"
              value={backgroundColor}
              onChange={(e) => onBackgroundColorChange(e.target.value)}
              className="w-10 h-10 cursor-pointer border-2 border-gray-300 rounded-md shrink-0"
              style={{ padding: 0 }}
            />
            <Input
              type="text"
              value={backgroundColor}
              onChange={(e) => onBackgroundColorChange(e.target.value)}
              placeholder="#1a1a2e"
              className="flex-1"
              pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
            />
          </div>
        </div>
      </div>

      {/* OPENING SCENE Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold uppercase">OPENING SCENE</h2>
        <div className="space-y-2">
          <Label htmlFor="opening-line">Opening line*</Label>
          <Textarea
            id="opening-line"
            value={openingLine}
            onChange={(e) => onOpeningLineChange(e.target.value)}
            placeholder="Enter your opening line..."
            className="min-h-[100px]"
            maxLength={MAX_SYMBOLS}
          />
          <p className="text-sm text-gray-500">
            {openingLineSymbolsLeft} symbols left
          </p>
        </div>
      </div>

      {/* MAIN SCENE Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold uppercase">MAIN SCENE</h2>
        
        {/* Main Headline */}
        <div className="space-y-2">
          <Label htmlFor="main-headline">Main headline*</Label>
          <Input
            id="main-headline"
            value={mainHeadline}
            onChange={(e) => onMainHeadlineChange(e.target.value)}
            placeholder="Enter your main headline..."
            maxLength={MAX_SYMBOLS}
          />
        </div>

        {/* Headline Font */}
        <div className="space-y-2">
          <Label htmlFor="headline-font">Headline font (optional)</Label>
          <Select
            id="headline-font"
            value={headlineFont}
            onChange={(e) => onHeadlineFontChange(e.target.value)}
          >
            <option value="Arial">Arial (Default)</option>
            <option value="Helvetica">Helvetica</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Georgia">Georgia</option>
            <option value="Verdana">Verdana</option>
            <option value="Comic Sans MS">Comic Sans MS</option>
            <option value="Impact">Impact</option>
          </Select>
        </div>

        {/* Main Image */}
        <div className="space-y-2">
          <Label htmlFor="main-image">Main image*</Label>
          <div className="flex items-center gap-3">
            {mainImage && (
              <div className="relative w-24 h-24 rounded border overflow-hidden">
                <img
                  src={mainImage}
                  alt="Main image preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => mainImageInputRef.current?.click()}
              >
                {mainImage ? 'CHANGE' : 'UPLOAD'}
              </Button>
              <Input
                ref={mainImageInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={handleMainImageChange}
                className="hidden"
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            *.png, *.jpg, *.jpeg, *.webp files up to 20 MB at least 100 px by 100 px.
          </p>
        </div>

        {/* Reaction Emoji */}
        <div className="space-y-2">
          <Label htmlFor="reaction-emoji">Reaction emoji</Label>
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-4xl border-2 border-gray-300">
              {showReactionEmoji && reactionEmoji ? (
                <span>{reactionEmoji}</span>
              ) : (
                <span className="text-gray-400">😀</span>
              )}
            </div>
            <Select
              id="reaction-emoji"
              value={reactionEmoji}
              onChange={(e) => onReactionEmojiChange(e.target.value)}
              className="flex-1"
            >
              <option value="😎">😎 Cool</option>
              <option value="🎉">🎉 Party</option>
              <option value="🎊">🎊 Celebration</option>
              <option value="🚀">🚀 Rocket</option>
              <option value="💯">💯 100</option>
              <option value="🔥">🔥 Fire</option>
              <option value="⭐">⭐ Star</option>
              <option value="✨">✨ Sparkles</option>
              <option value="🎯">🎯 Target</option>
              <option value="🏆">🏆 Trophy</option>
              <option value="🎁">🎁 Gift</option>
              <option value="❤️">❤️ Heart</option>
              <option value="👍">👍 Thumbs Up</option>
              <option value="🙌">🙌 Raising Hands</option>
              <option value="👏">👏 Clapping</option>
              <option value="💪">💪 Flex</option>
              <option value="🤝">🤝 Handshake</option>
              <option value="💼">💼 Briefcase</option>
              <option value="🌟">🌟 Glowing Star</option>
              <option value="🎈">🎈 Balloon</option>
              <option value="🎂">🎂 Cake</option>
            </Select>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!showReactionEmoji}
              onChange={(e) => onShowReactionEmojiChange(!e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">Do not display</span>
          </label>
        </div>

        {/* Cover Animation */}
        <div className="space-y-2">
          <Label htmlFor="cover-animation">Cover animation (optional)</Label>
          <Select
            id="cover-animation"
            value={coverAnimation}
            onChange={(e) => onCoverAnimationChange(e.target.value)}
          >
            <option value="No Effect">No Effect</option>
            <option value="Blast Confetti">Blast Confetti</option>
            <option value="Classic Confetti">Classic Confetti</option>
            <option value="Firework Confetti">Firework Confetti</option>
            <option value="Magic Stars">Magic Stars</option>
            <option value="Money Confetti">Money Confetti</option>
            <option value="Party Pop">Party Pop</option>
            <option value="Rainbow Confetti">Rainbow Confetti</option>
            <option value="Sparkle Confetti">Sparkle Confetti</option>
            <option value="Surprise Confetti">Surprise Confetti</option>
          </Select>
        </div>
      </div>

      {/* CAPTION Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold uppercase">CAPTION</h2>
        
        {/* Brand Logo */}
        <div className="space-y-2">
          <Label htmlFor="brand-logo">Brand logo*</Label>
          <div className="flex items-center gap-3">
            {brandLogo && (
              <div className="relative w-16 h-16 rounded border overflow-hidden">
                <img
                  src={brandLogo}
                  alt="Brand logo preview"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => brandLogoInputRef.current?.click()}
              >
                {brandLogo ? 'CHANGE' : 'UPLOAD'}
              </Button>
              <Input
                ref={brandLogoInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={handleBrandLogoChange}
                className="hidden"
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            *.png, *.jpg, *.jpeg, *.webp files up to 20 MB at least 100 px by 100 px.
          </p>
        </div>

        {/* Caption Text */}
        <div className="space-y-2">
          <Label htmlFor="caption-text">Caption text*</Label>
          <Input
            id="caption-text"
            value={captionText}
            onChange={(e) => onCaptionTextChange(e.target.value)}
            placeholder="Enter caption text..."
            maxLength={MAX_SYMBOLS}
          />
          <p className="text-sm text-gray-500">
            {captionSymbolsLeft} symbols left
          </p>
        </div>
      </div>
    </div>
  )
}

