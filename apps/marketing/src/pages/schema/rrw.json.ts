import type { APIRoute } from "astro";

import { buildRrwProjectFileJsonSchema } from "@rrwtools/shared/rrwProjectFile";

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(buildRrwProjectFileJsonSchema(), null, 2)}\n`, {
    headers: { "Content-Type": "application/json" },
  });
