# Task 4: Lorenz Attractor Simulation Component

## Summary
Created a comprehensive interactive Lorenz Attractor simulation component at `/home/z/my-project/src/components/universe/lorenz-attractor.tsx`.

## Implementation Details

### Core Simulation
- **4th-order Runge-Kutta integration** for accurate numerical solution of the Lorenz system
- Lorenz equations: dx/dt = σ(y - x), dy/dt = x(ρ - z) - y, dz/dt = xy - βz
- Canvas-based rendering with 3D→2D perspective projection

### Interactive Controls
- **σ (sigma)**: range 1-30, default 10
- **ρ (rho)**: range 1-50, default 28
- **β (beta)**: range 0.1-10, default 8/3
- **Speed**: simulation speed multiplier (0.1-5x)
- **Trail length**: 500-10,000 points
- **Rotation**: auto-rotate toggle with X/Y rotation sliders
- **Play/Pause** button
- **Reset** button
- **Controls** toggle (collapsible panel)
- **Equations** info toggle

### Visual Features
- Color-coded trail based on Z-value (deep purple → cyan → white-hot)
- Smooth 3D→2D perspective projection
- Pulsing glow halo at current position
- Auto-rotation for 3D effect
- Dark cosmic background with subtle grid
- FPS counter and step counter
- 3D axis indicators with labels (X=red, Y=green, Z=blue)
- Coordinate readout overlay (X, Y, Z values)

### Presets
1. **Classic Lorenz** (σ=10, ρ=28, β=8/3) - The iconic butterfly
2. **Transient Chaos** (σ=10, ρ=24.06, β=8/3) - Edge of stability
3. **Double Scroll** (σ=16, ρ=45.92, β=4) - Wide orbital sweeps
4. **Four-Wing** (σ=14, ρ=38, β=1.5) - Extended chaotic variant

### UI/UX
- Glass-morphism control panel with cosmic theme styling
- Inline styles for glass effects (backgroundColor: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(12px)')
- Color theme: #00d4ff (cyan) primary, #8b5cf6 (purple) secondary
- Beautiful equation display panel with color-coded equations
- Bottom info badges for key concepts
- Section wrapper with id="lorenz-sim"

### Integration
- Added import to `src/app/page.tsx`
- Placed between FluidSimulation and LongTermVision sections
- Lint passes cleanly

## Files Modified
- Created: `/home/z/my-project/src/components/universe/lorenz-attractor.tsx`
- Modified: `/home/z/my-project/src/app/page.tsx` (added import + component)
