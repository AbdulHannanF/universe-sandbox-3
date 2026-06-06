# Task P3-2/P3-3 — API Developer Work Record

## Summary
Created three API route files for the Universe Sandbox 3 backend:

1. **`/api/simulations/route.ts`** — GET (list all, ordered by updatedAt desc) + POST (create new simulation)
2. **`/api/simulations/[id]/route.ts`** — GET (single by ID) + PATCH (update) + DELETE (remove)
3. **`/api/generate-image/route.ts`** — POST (generate image via z-ai-web-dev-sdk, save to disk)

## Key Implementation Details

### Simulations CRUD
- Uses `import { db } from '@/lib/db'` for Prisma client
- Proper validation: `name` and `domain` required for POST, `progress` validated 0–100 for PATCH
- 404 responses for missing simulations on GET/PATCH/DELETE
- Next.js 16 async params pattern: `params: Promise<{ id: string }>`

### Image Generation
- Uses `z-ai-web-dev-sdk` (server-side only)
- Supports both `b64_json` and `url` response formats from the SDK
- Saves images to `/home/z/my-project/download/sim-{timestamp}.png`
- Returns relative URL path `/download/sim-{timestamp}.png`
- Valid sizes: 1024x1024, 1344x768, 768x1344

## Verification
- `bun run db:push` ✅ Database in sync
- `bun run lint` ✅ 0 errors, 0 warnings
- Dev server ✅ Running on port 3000
