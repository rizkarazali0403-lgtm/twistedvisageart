/* ============================================================
   TWISTED VISAGE - first-time administrator setup
   Creates a scrypt password hash outside the public web root.
   Passwords are never stored or written to frontend files.
   ============================================================ */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const readline = require("node:readline");

const ROOT = __dirname;
const DATA_DIR = process.env.TV_DATA_DIR ? path.resolve(process.env.TV_DATA_DIR) : path.join(ROOT, ".data");
const ADMIN_FILE = path.join(DATA_DIR, "admin.json");
const SECRET_FILE = path.join(DATA_DIR, "session-secret");
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 };
const FORCE = process.argv.includes("--force");

function ask(label) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(label, answer => { rl.close(); resolve(answer.trim()); });
  });
}

function askSecret(label) {
  return new Promise(resolve => {
    if (!process.stdin.isTTY) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      rl.question(`${label} (input visible in this terminal): `, answer => { rl.close(); resolve(answer); });
      return;
    }
    process.stdout.write(label);
    let value = "";
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const finish = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
      process.stdout.write("\n");
      resolve(value);
    };
    const onData = chunk => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") { finish(); return; }
        if (char === "\u0003") { process.stdout.write("\n"); process.exit(1); }
        if (char === "\u007f" || char === "\b") {
          value = value.slice(0, -1);
          process.stdout.write("\b \b");
        } else {
          value += char;
          process.stdout.write("*");
        }
      }
    };
    stdin.on("data", onData);
  });
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, SCRYPT_OPTIONS);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

async function main() {
  if (fs.existsSync(ADMIN_FILE) && !FORCE) {
    console.log("Admin already configured. Re-run with --force to replace it.");
    console.log(`  ${ADMIN_FILE}`);
    process.exit(0);
  }
  if (FORCE && fs.existsSync(ADMIN_FILE)) {
    const answer = (await ask("Replace the existing owner admin? (yes/no): ")).toLowerCase();
    if (answer !== "yes" && answer !== "y") {
      console.log("Cancelled.");
      process.exit(0);
    }
  }

  const envEmail = process.env.TV_ADMIN_EMAIL;
  const envPassword = process.env.TV_ADMIN_PASSWORD;
  const email = (envEmail || await ask("Owner email: ")).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Please provide a valid email address.");
    process.exit(1);
  }

  let password = envPassword || "";
  if (!password) {
    password = await askSecret("Owner password (min 8 chars): ");
    const confirm = await askSecret("Confirm password: ");
    if (password !== confirm) {
      console.error("Passwords do not match.");
      process.exit(1);
    }
  }
  if (password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(SECRET_FILE)) {
    fs.writeFileSync(SECRET_FILE, crypto.randomBytes(32).toString("hex"), { mode: 0o600 });
  }
  const record = {
    email,
    hash: hashPassword(password),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
  console.log("Administrator configured.");
  console.log(`  ${ADMIN_FILE}`);
  console.log("The password was NOT saved. Only a scrypt hash was written.");
}

main().catch(err => { console.error(err.message || err); process.exit(1); });
