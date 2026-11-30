import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { loadHome, loadProject } from "./public-data.server";

export const getHome = createServerFn({ method: "GET" }).handler(async () => loadHome());
export const getProject = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ slug: z.string().min(1).max(120) }).parse(data))
  .handler(async ({ data }) => loadProject(data.slug));

// One minute of freshness keeps sheet edits visible quickly without refetching on every interaction.
const STALE_MS = 60_000;
export const homeQuery = () => queryOptions({ queryKey: ["projects"], queryFn: () => getHome(), staleTime: STALE_MS });
export const projectQuery = (slug: string) => queryOptions({ queryKey: ["project", slug], queryFn: () => getProject({ data: { slug } }), staleTime: STALE_MS });
