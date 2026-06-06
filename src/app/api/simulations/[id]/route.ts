import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/simulations/[id]
 * Get a single simulation by ID.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const simulation = await db.simulation.findUnique({
      where: { id },
    })

    if (!simulation) {
      return NextResponse.json(
        { error: 'Simulation not found.' },
        { status: 404 }
      )
    }

    return NextResponse.json({ simulation })
  } catch (error) {
    console.error('[Simulation GET Error]', error)
    return NextResponse.json(
      { error: 'Failed to fetch simulation.' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/simulations/[id]
 * Update a simulation. Body can include any updatable fields.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Verify the simulation exists
    const existing = await db.simulation.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Simulation not found.' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { name, description, fidelity, parameters, thumbnail, status, progress } = body as {
      name?: string
      description?: string
      fidelity?: string
      parameters?: string
      thumbnail?: string
      status?: string
      progress?: number
    }

    // Build the update data object with only provided fields
    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name.trim()
    if (description !== undefined) updateData.description = description?.trim() || null
    if (fidelity !== undefined) updateData.fidelity = fidelity
    if (parameters !== undefined) updateData.parameters = parameters || null
    if (thumbnail !== undefined) updateData.thumbnail = thumbnail || null
    if (status !== undefined) updateData.status = status
    if (progress !== undefined) {
      const progressValue = Number(progress)
      if (isNaN(progressValue) || progressValue < 0 || progressValue > 100) {
        return NextResponse.json(
          { error: 'Progress must be a number between 0 and 100.' },
          { status: 400 }
        )
      }
      updateData.progress = progressValue
    }

    const simulation = await db.simulation.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({ simulation })
  } catch (error) {
    console.error('[Simulation PATCH Error]', error)
    return NextResponse.json(
      { error: 'Failed to update simulation.' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/simulations/[id]
 * Delete a simulation by ID.
 */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Verify the simulation exists
    const existing = await db.simulation.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Simulation not found.' },
        { status: 404 }
      )
    }

    await db.simulation.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Simulation DELETE Error]', error)
    return NextResponse.json(
      { error: 'Failed to delete simulation.' },
      { status: 500 }
    )
  }
}
