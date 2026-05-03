import { Router } from "express";
import { query } from "../db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { z } from "zod";

const router = Router();

const guideSchema = z.object({
  name: z.string().min(1).max(80),
  specialty: z.string().min(1).max(80),
  languages: z.string().max(80).optional().default(""),
  phone: z.string().max(30).optional().default(""),
  bio: z.string().max(600).optional().default(""),
});

/**
 * GET /api/guides
 * Public: list approved guides
 */
router.get("/", async (_req, res) => {
  try {
    const result = await query(
      "SELECT * FROM guides WHERE status = 'approved' ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /guides error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * GET /api/guides/all
 * Admin: list all guides
 */
router.get("/all", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const result = await query(
      "SELECT * FROM guides ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /guides/all error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * POST /api/guides
 * Public: register as a guide
 */
router.post("/", async (req, res) => {
  try {
    const parsed = guideSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Données invalides", details: parsed.error.flatten() });
      return;
    }

    const { name, specialty, languages, phone, bio } = parsed.data;

    const result = await query(
      `INSERT INTO guides (name, specialty, languages, phone, bio)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, specialty, languages || null, phone || null, bio || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST /guides error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * PATCH /api/guides/:id/status
 * Admin: change moderation status
 */
router.patch("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["approved", "rejected", "pending"].includes(status)) {
      res.status(400).json({ error: "Statut invalide" });
      return;
    }

    const result = await query(
      "UPDATE guides SET status = $1 WHERE id = $2 RETURNING *",
      [status, req.params.id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Guide non trouvé" });
      return;
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("PATCH /guides/:id/status error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * DELETE /api/guides/:id
 * Admin: delete a guide
 */
router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await query(
      "DELETE FROM guides WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Guide non trouvé" });
      return;
    }

    res.json({ message: "Supprimé" });
  } catch (err) {
    console.error("DELETE /guides/:id error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
