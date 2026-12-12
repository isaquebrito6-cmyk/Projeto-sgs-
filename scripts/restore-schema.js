#!/usr/bin/env node
const fs = require("fs");
const zlib = require("zlib");
const path = require("path");
const a = fs.readFileSync(path.join(__dirname, "schema.z64.a"), "utf8").trim();
const b = fs.readFileSync(path.join(__dirname, "schema.z64.b"), "utf8").trim();
const buf = zlib.inflateSync(Buffer.from(a + b, "base64"));
const out = path.join(__dirname, "..", "prisma", "schema.prisma");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, buf);
console.log("schema.prisma restaurado:", buf.length, "bytes");
