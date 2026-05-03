import { Router } from "express";
import bcrypt from "bcryptjs";
import { query } from "../db.js";
import { requireAuth, generateToken } from "../middleware/auth.js";
import { z } from "zod";

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
router.post("/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Email et mot de passe requis" });
      return;
    }

    const { email, password } = parsed.data;

    const result = await query(
      "SELECT id, email, password_hash, role FROM users WHERE email = $1",
      [email]
    );

    if (result.rowCount === 0) {
      res.status(401).json({ error: "Email ou mot de passe incorrect" });
      return;
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      res.status(401).json({ error: "Email ou mot de passe incorrect" });
      return;
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * GET /api/auth/me
 * Return the currently authenticated user
 */
router.get("/me", requireAuth, async (req, res) => {
  try {
    const result = await query(
      "SELECT id, email, role, created_at FROM users WHERE id = $1",
      [req.user!.id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Utilisateur non trouvé" });
      return;
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error("Auth/me error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
