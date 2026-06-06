import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

const SYSTEM_PROMPT = `You are the Universe Sandbox 3 AI Research Assistant, a scientific simulation expert. You help users design, configure, and analyze simulations across astrophysics, nuclear engineering, particle physics, aerospace, materials science, climate science, biology, and chemistry. You provide equations, explain physical models, suggest simulation parameters, and help interpret results. Be concise but thorough. Use scientific notation where appropriate.`

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, history } = body as {
      message?: string
      history?: Array<{ role: string; content: string }>
    }

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json(
        { error: 'Message is required and must be a non-empty string.' },
        { status: 400 }
      )
    }

    // Build the conversation messages
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: SYSTEM_PROMPT },
    ]

    // Append conversation history if provided
    if (Array.isArray(history)) {
      for (const msg of history) {
        if (
          msg.role &&
          (msg.role === 'user' || msg.role === 'assistant') &&
          typeof msg.content === 'string'
        ) {
          messages.push({ role: msg.role, content: msg.content })
        }
      }
    }

    // Add the current user message
    messages.push({ role: 'user', content: message })

    // Create ZAI instance and call the LLM
    const zai = await ZAI.create()
    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: 'disabled' },
    })

    // Extract the response text
    const responseText =
      completion?.choices?.[0]?.message?.content ??
      completion?.content ??
      'I apologize, but I was unable to generate a response. Please try again.'

    return NextResponse.json({ response: responseText })
  } catch (error) {
    console.error('[Assistant API Error]', error)

    // Determine appropriate status code
    const status =
      error instanceof Error && error.message.includes('rate limit') ? 429 : 500

    return NextResponse.json(
      {
        error:
          status === 429
            ? 'Rate limit exceeded. Please wait a moment and try again.'
            : 'An internal error occurred while processing your request.',
      },
      { status }
    )
  }
}
