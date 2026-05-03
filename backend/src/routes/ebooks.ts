import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { query } from "../db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

// Configure multer for ebook uploads
const uploadsDir = path.resolve("uploads", "ebooks");
fs.mkdirSync(uploadsDir, { recursive: true });

const coversDir = path.resolve("uploads", "ebooks", "covers");
fs.mkdirSync(coversDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "cover") {
      cb(null, coversDir);
    } else {
      cb(null, uploadsDir);
    }
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB for PDFs
});

/**
 * GET /api/ebooks
 * Public: list all ebooks
 */
router.get("/", async (_req, res) => {
  try {
    const result = await query(
      "SELECT * FROM ebooks ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("GET /ebooks error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * POST /api/ebooks
 * Admin: upload a new ebook (PDF + optional cover image)
 */
router.post(
  "/",
  requireAuth,
  requireAdmin,
  upload.fields([
    { name: "file", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { title, description } = req.body;

      if (!title || !title.trim()) {
        res.status(400).json({ error: "Titre requis" });
        return;
      }

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const pdfFile = files?.file?.[0];
      const coverFile = files?.cover?.[0];

      if (!pdfFile) {
        res.status(400).json({ error: "Fichier PDF requis" });
        return;
      }

      const fileUrl = `/uploads/ebooks/${pdfFile.filename}`;
      const coverUrl = coverFile
        ? `/uploads/ebooks/covers/${coverFile.filename}`
        : null;

      const result = await query(
        `INSERT INTO ebooks (title, description, file_url, file_size, cover_url)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
          title.trim(),
          description?.trim() || null,
          fileUrl,
          pdfFile.size,
          coverUrl,
        ]
      );

      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("POST /ebooks error:", err);
      res.status(500).json({ error: "Erreur serveur" });
    }
  }
);

/**
 * DELETE /api/ebooks/:id
 * Admin: delete an ebook
 */
router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    // Get file URLs to clean up
    const ebook = await query(
      "SELECT file_url, cover_url FROM ebooks WHERE id = $1",
      [req.params.id]
    );

    const result = await query(
      "DELETE FROM ebooks WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: "E-book non trouvé" });
      return;
    }

    // Clean up files
    if (ebook.rows[0]?.file_url) {
      fs.unlink(path.resolve("." + ebook.rows[0].file_url), () => {});
    }
    if (ebook.rows[0]?.cover_url) {
      fs.unlink(path.resolve("." + ebook.rows[0].cover_url), () => {});
    }

    res.json({ message: "Supprimé" });
  } catch (err) {
    console.error("DELETE /ebooks/:id error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
