import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/simulations
 * List all simulations ordered by updatedAt descending.
 */
export async function GET() {
  try {
    const simulations = await db.simulation.findMany({
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json({ simulations })
  } catch (error) {
    console.error('[Simulations GET Error]', error)
    return NextResponse.json(
      { error: 'Failed to fetch simulations.' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/simulations
 * Create a new simulation.
 * Body: { name, domain, description?, preset?, fidelity?, parameters? }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, domain, description, preset, fidelity, parameters } = body as {
      name?: string
      domain?: string
      description?: string
      preset?: string
      fidelity?: string
      parameters?: string
    }

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Field "name" is required and must be a non-empty string.' },
        { status: 400 }
      )
    }

    if (!domain || typeof domain !== 'string' || domain.trim().length === 0) {
      return NextResponse.json(
        { error: 'Field "domain" is required and must be a non-empty string.' },
        { status: 400 }
      )
    }

    const simulation = await db.simulation.create({
      data: {
        name: name.trim(),
        domain: domain.trim(),
        description: description?.trim() || null,
        preset: preset?.trim() || null,
        fidelity: fidelity || 'sandbox',
        parameters: parameters || null,
      },
    })

    return NextResponse.json({ simulation }, { status: 201 })
  } catch (error) {
    console.error('[Simulations POST Error]', error)
    return NextResponse.json(
      { error: 'Failed to create simulation.' },
      { status: 500 }
    )
  }
}
