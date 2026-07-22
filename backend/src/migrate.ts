import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

/**
 * Migration script — creates the database schema from scratch.
 * Run: npm run migrate
 */
async function migrate() {
  // Connect to 'postgres' DB first to create our DB if it doesn't exist
  const adminPool = new pg.Pool({
    connectionString: process.env.DATABASE_URL!.replace(/\/[^/]+$/, "/postgres"),
  });

  try {
    const exists = await adminPool.query(
      "SELECT 1 FROM pg_database WHERE datname = 'isalo_sud'"
    );
    if (exists.rowCount === 0) {
      await adminPool.query("CREATE DATABASE isalo_sud");
      console.log("✅ Database 'isalo_sud' created");
    } else {
      console.log("ℹ️  Database 'isalo_sud' already exists");
    }
  } catch (err) {
    console.error("Error creating database:", err);
  } finally {
    await adminPool.end();
  }

  // Now connect to our database and create tables
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    // Drop old tables to start fresh (this is a dev migration)
    await pool.query(`
      DROP TABLE IF EXISTS souvenirs CASCADE;
      DROP TABLE IF EXISTS guides CASCADE;
      DROP TABLE IF EXISTS ebooks CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
      DROP TABLE IF EXISTS user_roles CASCADE;
      DROP TABLE IF EXISTS settings CASCADE;
      DROP TYPE IF EXISTS moderation_status CASCADE;
      DROP TYPE IF EXISTS app_role CASCADE;
    `);
    console.log("🗑️  Dropped old tables and types");

    await pool.query(`
      -- Enums
      CREATE TYPE moderation_status AS ENUM ('pending', 'approved', 'rejected');
      CREATE TYPE app_role AS ENUM ('admin', 'moderator', 'user');

      -- Users table (replaces Supabase Auth)
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role app_role NOT NULL DEFAULT 'user',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      -- Souvenirs table
      CREATE TABLE souvenirs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(80) NOT NULL,
        origin VARCHAR(80),
        message TEXT NOT NULL,
        rating SMALLINT CHECK (rating >= 1 AND rating <= 5),
        photo_url TEXT,
        has_tipped BOOLEAN NOT NULL DEFAULT false,
        tip_phone VARCHAR(30),
        tip_screenshot_url TEXT,
        status moderation_status NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      -- Settings table (key-value store for admin config)
      CREATE TABLE settings (
        key VARCHAR(100) PRIMARY KEY,
        value TEXT NOT NULL
      );

      -- Default tip phone numbers
      INSERT INTO settings (key, value) VALUES ('tip_phone_telma', '0386357173');
      INSERT INTO settings (key, value) VALUES ('tip_phone_airtel', '0333251988');

      -- Guides table
      CREATE TABLE guides (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(80) NOT NULL,
        specialty VARCHAR(80) NOT NULL,
        languages VARCHAR(80),
        phone VARCHAR(30),
        bio VARCHAR(600),
        status moderation_status NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      -- Ebooks table
      CREATE TABLE ebooks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        file_url TEXT NOT NULL,
        file_size INTEGER,
        cover_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );

      -- Indexes
      CREATE INDEX idx_souvenirs_status ON souvenirs(status);
      CREATE INDEX idx_guides_status ON guides(status);
      CREATE INDEX idx_users_email ON users(email);
    `);

    console.log("✅ All tables, enums, and indexes created successfully");
  } catch (err) {
    console.error("Migration error:", err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
