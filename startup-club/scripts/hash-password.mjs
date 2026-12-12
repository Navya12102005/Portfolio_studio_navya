// Usage: node scripts/hash-password.mjs "your password"  -> prints ADMIN_PASSWORD_HASH value
import { randomBytes, scryptSync } from "node:crypto";
const pw = process.argv[2];
if (!pw || pw.length < 10) { console.error('Usage: node scripts/hash-password.mjs "a password of 10+ characters"'); process.exit(1); }
const salt = randomBytes(16).toString("hex");
console.log(`ADMIN_PASSWORD_HASH=scrypt$${salt}$${scryptSync(pw, salt, 32).toString("hex")}`);
