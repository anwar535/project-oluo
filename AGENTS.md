# Architecture
- Keep room parsing and override merge rules in a browser-safe shared module so sync and admin verification use the same tested logic.
- Load PDF.js and its worker URL only from upload handlers; render, crop, and encode plans in the browser to keep SSR worker-compatible.
- Store admin plan/room/status/price overrides on units; sheet synchronization must preserve locked fields and never write override flags.
- Mount plan management inside the existing admin-only area and use the generated browser client with existing RLS admin policies for all writes.
- Upload unit plans and resolve their public URLs through the existing plans bucket; its admin-only write policies avoid reliance on an unprovisioned bucket.
- Resolve the public language in the root route (`?lang`, then the `lang` cookie, then Arabic; admin and login stay Arabic) and read it with `useI18n()`, so server and browser render the same language.
- Keep every public UI string in `src/lib/i18n.ts` for both languages and translate stored Arabic data only at display time, so the sheet stays the single source of data.
- Load public project and unit data through the server functions in `src/lib/public-data.functions.ts` from route loaders, so pages render with data and the sign-in client stays out of the first load.
- Lazy-load the unit details sheet, plan viewer and all admin plan tools; public routes must not import them statically.
