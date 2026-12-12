import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

const ROOT = path.join(process.env.DATA_DIR ?? path.join(process.cwd(), "data"), "uploads");

type Kind = "ppt" | "img";
const RULES: Record<Kind, { exts: Record<string, (b: Buffer) => boolean>; maxBytes: number }> = {
  ppt: {
    maxBytes: 10 * 1024 * 1024,
    exts: {
      ".pptx": (b) => b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04, // zip container
      ".ppt": (b) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0, // OLE2
      ".pdf": (b) => b.subarray(0, 4).toString() === "%PDF",
    },
  },
  img: {
    maxBytes: 3 * 1024 * 1024,
    exts: {
      ".png": (b) => b[0] === 0x89 && b.subarray(1, 4).toString() === "PNG",
      ".jpg": (b) => b[0] === 0xff && b[1] === 0xd8,
      ".jpeg": (b) => b[0] === 0xff && b[1] === 0xd8,
      ".webp": (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
    },
  },
};

export const MIME: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".pdf": "application/pdf", ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

/** Validates extension, size and magic bytes, then stores under a random name. The client's filename is never used on disk. */
export async function saveUpload(kind: Kind, file: File): Promise<{ ok: true; name: string; originalName: string; size: number } | { ok: false; error: string }> {
  const rule = RULES[kind];
  const ext = path.extname(file.name).toLowerCase();
  if (!rule.exts[ext]) return { ok: false, error: `Unsupported file type. Allowed: ${Object.keys(rule.exts).join(", ")}` };
  if (file.size > rule.maxBytes) return { ok: false, error: `File too large (max ${rule.maxBytes / 1024 / 1024} MB)` };
  const buf = Buffer.from(await file.arrayBuffer());
  if (!rule.exts[ext](buf)) return { ok: false, error: "File content does not match its extension" };
  const name = `${randomBytes(12).toString("hex")}${ext}`;
  await mkdir(path.join(ROOT, kind), { recursive: true });
  await writeFile(path.join(ROOT, kind, name), buf);
  return { ok: true, name, originalName: file.name.replace(/[^\w.\- ]/g, "_").slice(0, 100), size: buf.length };
}

export async function readUpload(kind: Kind, name: string): Promise<{ data: Buffer; ext: string } | null> {
  if (!/^[a-f0-9]{24}\.[a-z]{3,4}$/.test(name)) return null; // blocks path traversal outright
  try {
    return { data: await readFile(path.join(ROOT, kind, name)), ext: path.extname(name) };
  } catch {
    return null;
  }
}
