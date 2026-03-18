#!/usr/bin/env node

/**
 * Database migration script
 * Runs the schema.sql file against your Supabase database
 *
 * Usage: node scripts/migrate.js
 */

import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import postgres from "postgres";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env.local
dotenv.config({ path: join(__dirname, "..", ".env.local") });

async function migrate() {
  console.log("🚀 Starting database migration...\n");

  // Check for DIRECT_URL env var
  const connectionString = process.env.DIRECT_URL;

  if (!connectionString) {
    console.error("❌ Error: DIRECT_URL environment variable is not set");
    console.error("   Please add it to your .env.local file\n");
    process.exit(1);
  }

  console.log("✓ Found DIRECT_URL environment variable");

  // Create database connection
  let sql;
  try {
    sql = postgres(connectionString, {
      max: 1, // Single connection for migration
      prepare: false,
      ssl: false // Supabase pooler doesn't use SSL
    });
    console.log("✓ Database connection created\n");
  } catch (error) {
    console.error("❌ Failed to create database connection:");
    console.error(error.message);
    process.exit(1);
  }

  // Test connection
  try {
    console.log("Testing database connection...");
    await sql`SELECT NOW()`;
    console.log("✓ Database connection successful\n");
  } catch (error) {
    console.error("❌ Failed to connect to database:");
    console.error(error.message);
    await sql.end();
    process.exit(1);
  }

  // Read schema file
  let schemaSQL;
  try {
    const schemaPath = join(__dirname, "..", "supabase", "schema.sql");
    schemaSQL = readFileSync(schemaPath, "utf-8");
    console.log("✓ Loaded schema.sql file\n");
  } catch (error) {
    console.error("❌ Failed to read schema.sql:");
    console.error(error.message);
    await sql.end();
    process.exit(1);
  }

  // Execute schema
  try {
    console.log("Executing schema migration...");
    console.log("This will:");
    console.log("  - Drop existing tables (if any)");
    console.log("  - Create: persons, groups, group_members, habits, habit_logs");
    console.log("  - Disable RLS policies");
    console.log("  - Create indexes\n");

    // Execute the entire schema as a single statement
    await sql.unsafe(schemaSQL);

    console.log("✓ Schema migration executed successfully\n");
  } catch (error) {
    console.error("❌ Failed to execute schema migration:");
    console.error(error.message);
    await sql.end();
    process.exit(1);
  }

  // Verify tables were created
  try {
    console.log("Verifying tables...");
    const tables = await sql`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
        AND table_name IN ('persons', 'groups', 'group_members', 'habits', 'habit_logs')
      ORDER BY table_name
    `;

    if (tables.length === 5) {
      console.log("✓ All 5 tables created successfully:");
      tables.forEach(t => console.log(`  - ${t.table_name}`));
    } else {
      console.warn(`⚠️  Warning: Expected 5 tables but found ${tables.length}`);
      tables.forEach(t => console.log(`  - ${t.table_name}`));
    }
  } catch (error) {
    console.error("⚠️  Could not verify tables:", error.message);
  }

  // Close connection
  await sql.end();
  console.log("\n✅ Migration completed successfully!");
}

// Run migration
migrate().catch((error) => {
  console.error("\n❌ Unexpected error during migration:");
  console.error(error);
  process.exit(1);
});
