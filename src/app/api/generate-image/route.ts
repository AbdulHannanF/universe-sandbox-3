import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import ZAI from 'z-ai-web-dev-sdk'

const VALID_SIZES = ['1024x1024', '1344x768', '768x1344']
const DEFAULT_SIZE = '1024x1024'
const DOWNLOAD_DIR = '/home/z/my-project/download'

/**
 * POST /api/generate-image
 * Generate an image using z-ai-web-dev-sdk and save it to disk.
 * Body: { prompt: string, size?: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, size } = body as {
      prompt?: string
      size?: string
    }

    // Validate prompt
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: 'Field "prompt" is required and must be a non-empty string.' },
        { status: 400 }
      )
    }

    // Validate and default size
    const imageSize = size && VALID_SIZES.includes(size) ? size : DEFAULT_SIZE

    // Ensure download directory exists
    if (!fs.existsSync(DOWNLOAD_DIR)) {
      fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })
    }

    // Create ZAI instance and generate image
    const zai = await ZAI.create()
    const result = await zai.images.generations.create({
      prompt: prompt.trim(),
      size: imageSize,
    })

    // Extract base64 image data from the response
    // The SDK may return images in different formats; handle both cases
    const imageData = result?.data?.[0]
    if (!imageData) {
      return NextResponse.json(
        { error: 'No image data returned from generation service.' },
        { status: 502 }
      )
    }

    // Get base64 content - could be in b64_json or url field
    const base64 = imageData.b64_json
    const imageUrl = imageData.url

    if (!base64 && !imageUrl) {
      return NextResponse.json(
        { error: 'Image generation returned no usable data.' },
        { status: 502 }
      )
    }

    // Generate a unique filename
    const timestamp = Date.now()
    const filename = `sim-${timestamp}.png`
    const filepath = path.join(DOWNLOAD_DIR, filename)

    if (base64) {
      // Save base64 data to file
      const buffer = Buffer.from(base64, 'base64')
      fs.writeFileSync(filepath, buffer)
    } else if (imageUrl) {
      // If the SDK returns a URL instead of base64, fetch and save
      const response = await fetch(imageUrl)
      if (!response.ok) {
        return NextResponse.json(
          { error: 'Failed to download generated image from URL.' },
          { status: 502 }
        )
      }
      const arrayBuffer = await response.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      fs.writeFileSync(filepath, buffer)
    }

    return NextResponse.json({
      success: true,
      imageUrl: `/download/${filename}`,
    })
  } catch (error) {
    console.error('[Generate Image Error]', error)

    // Determine appropriate status code
    const status =
      error instanceof Error && error.message.includes('rate limit') ? 429 : 500

    return NextResponse.json(
      {
        error:
          status === 429
            ? 'Rate limit exceeded. Please wait a moment and try again.'
            : 'An internal error occurred while generating the image.',
      },
      { status }
    )
  }
}
