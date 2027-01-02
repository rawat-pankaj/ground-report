import { defineConfig } from "prisma/config";

// Prisma 7 CLI settings. The app itself connects in lib/prisma.js; this file is
// only read by the `prisma` command (generate, and `db push` on a new database).
//
// Prisma 7 no longer reads .env by itself. Load it with Node's built-in loader
// when there is one (local runs); on Vercel there is no .env and the variables
// are already set. `generate` needs no database, so a missing address is left
// empty instead of stopping the build.
try {
  process.loadEnvFile(".env");
} catch {
  // no .env file: use the environment as it is
}

// CLI database commands use the direct (non-pooled) connection.
export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.POSTGRES_URL_NON_POOLING ?? "",
  },
});
