import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, "../server/.env");

if (!process.env.DATABASE_URL && fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  const match = envContent.match(/^DATABASE_URL\s*=\s*['"]?([^'"\r\n]+)['"]?/m);
  if (match) {
    process.env.DATABASE_URL = match[1];
  }
}

export default {
  schema: path.resolve(__dirname, "schema.prisma"),
  migrations: {
    path: path.resolve(__dirname, "migrations"),
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
};
