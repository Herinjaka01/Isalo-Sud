import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { query } from "../db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { z } from "zod";

const router = Router();

// Configure multer for photo uploads
const uploadsDir = path.resolve("uploads", "souvenirs");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Seules les images sont acceptées"));
    }
  },
});

const souvenirSchema = z.object({
  name: z.string().min(1).max(80),
  origin: z.string().max(80).optional().default(""),
  message: z.string().min(1).max(800),
  rating: z.coerce.number().int().min(0).max(5).optional().default(0),
});

/**
 * GET /api/souvenirs
 * Public: list approved souvenirs
 */
router.get("/", async (_req, res) => {
  try {
    const result = await query(
      "SELECT * FROM souvenirs WHERE status = 'approved' ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /souvenirs error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * GET /api/souvenirs/all
 * Admin: list all souvenirs
 */
router.get("/all", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const result = await query(
      "SELECT * FROM souvenirs ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /souvenirs/all error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * POST /api/souvenirs
 * Public: submit a new souvenir (with optional photo)
 */
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const parsed = souvenirSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Données invalides", details: parsed.error.flatten() });
      return;
    }

    const { name, origin, message, rating } = parsed.data;
    const photoUrl = req.file ? `/uploads/souvenirs/${req.file.filename}` : null;

    const result = await query(
      `INSERT INTO souvenirs (name, origin, message, rating, photo_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, origin || null, message, rating || null, photoUrl]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("POST /souvenirs error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * PATCH /api/souvenirs/:id/status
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
      "UPDATE souvenirs SET status = $1 WHERE id = $2 RETURNING *",
      [status, req.params.id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Souvenir non trouvé" });
      return;
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("PATCH /souvenirs/:id/status error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * DELETE /api/souvenirs/:id
 * Admin: delete a souvenir
 */
router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    // Get photo URL to delete file
    const souvenir = await query(
      "SELECT photo_url FROM souvenirs WHERE id = $1",
      [req.params.id]
    );

    const result = await query(
      "DELETE FROM souvenirs WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Souvenir non trouvé" });
      return;
    }

    // Clean up photo file
    if (souvenir.rows[0]?.photo_url) {
      const filePath = path.resolve("." + souvenir.rows[0].photo_url);
      fs.unlink(filePath, () => {}); // silent fail
    }

    res.json({ message: "Supprimé" });
  } catch (err) {
    console.error("DELETE /souvenirs/:id error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
