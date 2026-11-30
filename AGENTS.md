# Architecture
- Keep room parsing and override merge rules in a browser-safe shared module so sync and admin verification use the same tested logic.
- Load PDF.js and its worker URL only from upload handlers; render, crop, and encode plans in the browser to keep SSR worker-compatible.
- Store admin plan/room/status/price overrides on units; sheet synchronization must preserve locked fields and never write override flags.
- Mount plan management inside the existing admin-only area and use the generated browser client with existing RLS admin policies for all writes.
- Upload unit plans and resolve their public URLs through the existing plans bucket; its admin-only write policies avoid reliance on an unprovisioned bucket.
