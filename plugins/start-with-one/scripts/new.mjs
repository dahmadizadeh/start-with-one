// Copies the starter app into a new folder. Usage: node new.mjs <folder> "<App name>"
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [folder, name] = process.argv.slice(2);
if (!folder || !name?.trim()) { console.error('Usage: node new.mjs <folder> "<App name>"'); process.exit(1); }
const to = resolve(folder), from = fileURLToPath(new URL("../starter", import.meta.url));
if (existsSync(to) && readdirSync(to).some((f) => ![".DS_Store", ".claude", ".git"].includes(f))) { console.error(`${to} already has files in it. Choose an empty folder.`); process.exit(1); }
cpSync(from, to, { recursive: true, filter: (f) => !/[\\/](node_modules|\.next)([\\/]|$)/.test(f.slice(from.length)) });
const edit = (file, change) => writeFileSync(`${to}/${file}`, change(readFileSync(`${to}/${file}`, "utf8")));
const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-app";
const pkg = (s) => { const p = JSON.parse(s); p.name = slug; if (p.packages?.[""]) p.packages[""].name = slug; return `${JSON.stringify(p, null, 2)}\n`; };
edit("package.json", pkg);
if (existsSync(`${to}/package-lock.json`)) edit("package-lock.json", pkg);
edit("src/app.config.ts", (s) => s.replace('name: "My App"', () => `name: ${JSON.stringify(name.trim())}`));
console.log(`Made ${name.trim()} in ${to}`);
