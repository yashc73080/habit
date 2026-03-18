import "server-only";

import postgres from "postgres";

declare global {
  var __habitDb__: ReturnType<typeof postgres> | undefined;
}

function getDatabaseUrl() {
  const url = process.env.DIRECT_URL;

  if (!url) {
    throw new Error("Missing DIRECT_URL environment variable.");
  }

  return url;
}

export const db =
  global.__habitDb__ ??
  postgres(getDatabaseUrl(), {
    prepare: false,
    max: 1,
    ssl: "require"
  });

if (process.env.NODE_ENV !== "production") {
  global.__habitDb__ = db;
}
