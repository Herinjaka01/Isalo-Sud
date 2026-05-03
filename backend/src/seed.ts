import pg from "pg";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

/**
 * Seed script — creates the default admin user.
 * Run: npm run seed
 */
async function seed() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const email = process.env.ADMIN_EMAIL || "admin@isalosud.com";
  const password = process.env.ADMIN_PASSWORD || "admin123";

  try {
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rowCount && existing.rowCount > 0) {
      console.log(`ℹ️  Admin user '${email}' already exists`);
      return;
    }

    const hash = await bcrypt.hash(password, 12);
    await pool.query(
      "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin')",
      [email, hash]
    );

    console.log(`✅ Admin user created: ${email} / ${password}`);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
