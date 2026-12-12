#!/usr/bin/env node
/** Restaura prisma/schema.prisma a partir de scripts/schema.z64 */
const fs = require("fs");
const zlib = require("zlib");
const path = require("path");
const b64 = fs.readFileSync(path.join(__dirname, "schema.z64"), "utf8").trim();
const out = path.join(__dirname, "..", "prisma", "schema.prisma");
const buf = zlib.inflateSync(Buffer.from(b64, "base64"));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, buf);
console.log("schema.prisma restaurado:", buf.length, "bytes");
