# Task 3c: Keyboard Shortcuts Component

## Summary
Created `/home/z/my-project/src/components/universe/keyboard-shortcuts.tsx` — a premium keyboard shortcuts overlay component for the Universe Sandbox 3 app.

## What was built

### Component: `KeyboardShortcuts`
- **Export**: Named export `KeyboardShortcuts`
- **Directive**: `'use client'`
- **Location**: `/home/z/my-project/src/components/universe/keyboard-shortcuts.tsx`

### Features implemented

1. **Global keyboard event handling** via `useEffect` + `useCallback` with proper cleanup
2. **All 15 shortcuts** working:
   - `?` — Toggle shortcuts overlay
   - `1-9` — Scroll to sections (Hero, Philosophy, Quick Start, Domains, Modes, Agents, Assistant, Visualization, N-Body Sim)
   - `0` — Scroll to top
   - `Space` — Pause/resume simulation (dispatches `universe:toggle-simulation`)
   - `h` — Toggle heat sim (dispatches `universe:toggle-heat`)
   - `w` — Toggle wave sim (dispatches `universe:toggle-wave`)
   - `f` — Toggle fluid sim (dispatches `universe:toggle-fluid`)
   - `t` — Scroll to periodic table
   - `/` — Focus search input in periodic table
   - `Escape` — Close overlay or dispatch `universe:close-overlay`
   - `s` — Open cosmic settings (dispatches `universe:open-settings`)
   - `ArrowDown/ArrowUp` — Scroll by viewport

3. **Overlay design**:
   - Full-screen semi-transparent backdrop (rgba(0,0,0,0.7) + backdrop-blur)
   - Centered card with glass-morphism styling
   - Two-column grid layout (md breakpoint)
   - Keyboard keys styled as physical keys (bordered, rounded, shadow, monospace)
   - Three shortcut groups: Navigation, Simulations, Tools
   - Close button (X) in top-right
   - "Press ? to close" hint at bottom
   - framer-motion AnimatePresence for enter/exit animations

4. **Floating hint**: "Press ? for shortcuts" in bottom-left corner, auto-fades after 5 seconds

5. **Input field protection**: Shortcuts don't fire when typing in `input`, `textarea`, `select`, or `contentEditable` elements

### Section mapping
Uses actual DOM IDs from existing components:
- `''` (Hero — scroll to top), `philosophy`, `quick-start`, `domains`, `modes`, `agents`, `assistant`, `visualization`, `nbody-sim`, `periodic-table`

### Custom events dispatched
- `universe:toggle-simulation` — Space key
- `universe:toggle-heat` — H key
- `universe:toggle-wave` — W key
- `universe:toggle-fluid` — F key
- `universe:open-settings` — S key
- `universe:close-overlay` — Escape key (when overlay not open)

## Integration note
The component needs to be added to `page.tsx` and the existing components (cosmic-settings, heat-sim, wave-sim, etc.) need to listen for the custom events to respond to keyboard shortcuts.
