import "server-only";
import { env } from "../env";
import { fileStore } from "./file";
import type { Store } from "./types";

function pick(): Store {
  const p = env.dbProvider();
  if (p === "file") return fileStore;
  throw new Error(
    `DB_PROVIDER="${p}" is not implemented yet. The prototype ships the file store only; see README "Phase 2" and db/schema.sql.`,
  );
}

export const store: Store = new Proxy({} as Store, {
  get: (_t, prop) => (pick() as any)[prop],
});
export type { Store } from "./types";
