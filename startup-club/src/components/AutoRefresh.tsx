"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
export function AutoRefresh({ ms = 3000, max = 20 }: { ms?: number; max?: number }) {
  const r = useRouter();
  useEffect(() => { let n = 0; const id = setInterval(() => { if (++n > max) clearInterval(id); else r.refresh(); }, ms); return () => clearInterval(id); }, [r, ms, max]);
  return null;
}
