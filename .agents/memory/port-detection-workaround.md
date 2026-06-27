---
name: Port detection broken for new artifacts
description: New artifacts created during a session can never pass the workflow health check — only pre-registered ports (8080, 8081) in .replit [[ports]] work. Workaround: serve static files from the api-server.
---

## Problem
Any new artifact created via `createArtifact` during a session fails the workflow health check with `DIDNT_OPEN_A_PORT` — `getWorkflowStatus` returns `openPorts: null` even when a server is actively listening. Direct `.replit` editing is blocked. `configureWorkflow` does NOT add to `[[ports]]`.

**Why:** The Replit workspace health check only sees ports pre-registered in `.replit [[ports]]`. This workspace only has ports 8080 (api-server) and 8081 (mockup-sandbox) pre-registered. No new port can be successfully health-checked.

**Constraints:**
- Cannot edit `.replit` directly (blocked)
- Cannot remove/override artifact-managed workflows
- `configureWorkflow` adds workflow entries but NOT `[[ports]]` entries
- Artifact ID format `"artifacts/<slug>"` (vs UUID like `"3B4_..."`) may indicate broken backend registration from `createArtifact`

## Workaround
Serve the new artifact's built static files from the already-working api-server (port 8080):

1. Build the static app: `pnpm --filter @workspace/<slug> run build`
2. Add `express.static` + catch-all SPA route to `artifacts/api-server/src/app.ts`
3. Use `import.meta.dirname` relative path: `path.resolve(__dirname, "../../<slug>/dist/public")`
4. Update api-server artifact.toml: `paths = ["/"]` (serves root)
5. Restart api-server workflow → app is accessible at `/`
6. Set nirvana-thanka artifact.toml: `paths = []` and `run = "tail -f /dev/null"` to stop conflicts

**Express 5 catch-all syntax:** `app.get("/{*splat}", ...)` NOT `app.get("*", ...)` — the old wildcard throws a PathError.

## How to apply
When a new `react-vite` artifact workflow fails with `DIDNT_OPEN_A_PORT` and `openPorts: null`, skip the Vite dev workflow entirely. Build the static app and serve from api-server. Update api-server's `paths` to `["/"]`.
