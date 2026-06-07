# Universe Sandbox 3: Astrophysics Edition

## What This Is

Universe Sandbox 3 is a **real-time gravitational physics simulation** running in the browser. It is the spiritual successor to Universe Sandbox 2, rebuilt from scratch with modern web technology. The experience is a full-screen interactive 3D environment — not a landing page, not a demo reel — where users create and observe solar systems, stellar collisions, and cosmic events with accurate Newtonian (and optionally relativistic) physics.

The guiding principle: **every pixel should feel like you are looking through a telescope at something real.**

---

## Architecture

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| 3D Rendering | Three.js + @react-three/fiber + @react-three/drei |
| Post-processing | @react-three/postprocessing (Bloom, LensFlare, ChromaticAberration) |
| Physics | Custom N-body engine (Barnes-Hut tree, RK4 integration) |
| State | Zustand |
| UI | Shadcn/ui + Radix + TailwindCSS v4 + Framer Motion |
| Database | Prisma + SQLite (save/load scenarios) |
| Runtime | Bun |

### Directory Layout

```
src/
├── app/
│   ├── layout.tsx              # Root layout — minimal, dark, no scroll
│   ├── page.tsx                # Simulation app shell
│   ├── globals.css             # Tailwind + custom CSS vars
│   └── api/
│       └── simulations/        # CRUD for saved scenarios
├── simulation/
│   ├── constants.ts            # G, AU, solar mass, planet data
│   ├── physics.ts              # Barnes-Hut N-body + RK4 integrator
│   ├── presets.ts              # Solar System, Alpha Centauri, etc.
│   └── store.ts                # Zustand simulation state
├── components/
│   ├── scene/                  # Three.js / R3F components
│   │   ├── SimulationCanvas.tsx    # R3F Canvas root
│   │   ├── SolarSystem.tsx         # Scene orchestrator
│   │   ├── SunMesh.tsx             # Star with GLSL shader
│   │   ├── PlanetMesh.tsx          # Planet + atmosphere + rings
│   │   ├── StarBackground.tsx      # Milky Way backdrop + star field
│   │   ├── OrbitPath.tsx           # Elliptical orbit trail lines
│   │   ├── AsteroidBelt.tsx        # Instanced particle belt
│   │   └── EffectsLayer.tsx        # Bloom, lens flare, vignette
│   └── overlay/                # React HUD (absolute-positioned over canvas)
│       ├── SimulationOverlay.tsx   # HUD root wrapper
│       ├── TopBar.tsx              # Simulation name + object counter
│       ├── BottomControls.tsx      # Play/pause, time speed, step
│       ├── LeftPanel.tsx           # Scenario library + object list
│       ├── RightPanel.tsx          # Selected object inspector
│       └── AddObjectDialog.tsx     # Create new body dialog
└── lib/
    ├── db.ts                   # Prisma client singleton
    └── utils.ts                # cn() helper
```

---

## Physics Engine

### Integration

The engine runs in the main thread synchronized with the render loop. Each frame:
1. Advance simulation time by `dt * timeScale`
2. Run Barnes-Hut O(n log n) gravity calculation
3. RK4 integrate positions and velocities
4. Detect collisions (merge bodies when radii overlap)
5. Update Zustand store → R3F components re-render

### Units

| Quantity | Internal Unit | Notes |
|---|---|---|
| Mass | kg | Real SI |
| Distance | AU (internally stored in meters) | 1 AU = 1.496e11 m |
| Time | seconds | Real SI |
| Display scale | 1 AU = 10 Three.js units | Bodies visually scaled ×50–2000 |

### Constants (`simulation/constants.ts`)
- `G = 6.674e-11` — gravitational constant
- `AU = 1.496e11` — astronomical unit in meters
- `SOLAR_MASS = 1.989e30` — kg
- `DISPLAY_SCALE = 10` — Three.js units per AU
- `BODY_VISUAL_SCALE = 100` — visual inflation factor (bodies would be invisible at true scale)

---

## Rendering Philosophy

### The Sun (SunMesh.tsx)

Custom GLSL `ShaderMaterial` — no pre-baked textures. The surface is fully procedural:
- **Granulation**: Fractional Brownian Motion (6-octave fBm) for convection cell structure
- **Temperature color**: Blackbody approximation mapping 3000K–50000K to red→yellow→white→blue
- **Limb darkening**: dot(normal, viewDir)^0.4 attenuation toward edge
- **Corona**: Separate additive-blended sphere (1.3× radius) with fresnel glow
- **Solar flares**: Animated noise spikes at the limb, hue-shifted from core color
- `uTime` uniform advances each frame from the R3F `useFrame` hook

### Planets (PlanetMesh.tsx)

- **Base material**: `MeshStandardMaterial` with procedural color maps generated at runtime via OffscreenCanvas
- **Atmosphere**: Separate transparent sphere (1.05× radius) with custom fresnel shader, lit by sun direction
- **Ring system**: `RingGeometry` with alpha-mapped texture (Saturn, Uranus)
- **Axial tilt**: Applied as a rotation on the mesh group
- **Night side**: Earth has emissive city-lights texture on the dark hemisphere

### Post-Processing (EffectsLayer.tsx)

Applied via `@react-three/postprocessing` EffectComposer:
1. **Bloom** — UnrealBloom, threshold 0.8, intensity 1.2, radius 0.4
2. **LensFlare** — sun only, screen-space position tracked via projected matrix
3. **ChromaticAberration** — subtle (offset 0.0003), adds cinematic realism
4. **Vignette** — darkness 0.4 toward edges
5. **DepthOfField** — shallow when zoomed in on a planet

### Star Background (StarBackground.tsx)

- 8000 `Points` sprites randomly distributed on a sphere (radius 800 AU)
- Milky Way HDR equirectangular as `scene.background`
- Star colors sampled from a stellar spectral distribution (O/B/A/F/G/K/M percentages)

---

## Solar System Presets

Accurate initial conditions from NASA JPL Horizons (J2000.0 epoch):

| Body | Mass (kg) | Semi-major Axis (AU) | Orbital Speed (km/s) |
|---|---|---|---|
| Sun | 1.989e30 | 0 | 0 |
| Mercury | 3.301e23 | 0.387 | 47.9 |
| Venus | 4.867e24 | 0.723 | 35.0 |
| Earth | 5.972e24 | 1.000 | 29.8 |
| Mars | 6.417e23 | 1.524 | 24.1 |
| Jupiter | 1.898e27 | 5.203 | 13.1 |
| Saturn | 5.683e26 | 9.537 | 9.7 |
| Uranus | 8.681e25 | 19.19 | 6.8 |
| Neptune | 1.024e26 | 30.07 | 5.4 |

---

## UI Design System

The HUD is a **game-style overlay** — dark translucent panels, minimal chrome, maximum canvas. Design rules:
- Background panels: `bg-black/50 backdrop-blur-md border border-white/10`
- Accent color: `#00d4ff` (cyan) for interactive elements
- Secondary: `#7c3aed` (purple) for selection states
- Danger/impact: `#ef4444` (red) for collision warnings
- Text: white primary, `text-white/60` for secondary info
- No rounded corners larger than `rounded-lg`
- Icons from `lucide-react`

---

## Development

```bash
# Install everything
bun install

# Start dev server (with DB init)
bun run db:push && bun run dev

# Build for production
./.zscripts/build.sh
```

### Adding a New Celestial Body

1. Add its data to `simulation/constants.ts` (`BODY_DATA` record)
2. Add it to the desired preset in `simulation/presets.ts`
3. If it needs a unique shader variant, extend `SunMesh.tsx` or `PlanetMesh.tsx`

### Adding a New Preset Scenario

Add to `simulation/presets.ts` — export a `ScenarioPreset` object with `id`, `name`, `description`, `bodies[]`.

---

## What This Is NOT

- Not a landing page or marketing site
- Not a showcase of unrelated physics demos (double pendulum, Mandelbrot, etc.)
- Not dependent on any external AI SDK (z-ai, OpenAI, etc.)
- Not a mini-services architecture — it's a single Next.js app

---

## Roadmap

**Phase 1 (current)** — Solar System simulation, 9 bodies, RK4 physics, custom shaders  
**Phase 2** — Galaxy-scale view, stellar evolution (main sequence → red giant → supernova), black hole Schwarzschild radius visualization  
**Phase 3** — Multiplayer scenarios via WebRTC, shared simulation state  
**Phase 4** — General Relativistic corrections (perihelion precession, frame dragging)  
