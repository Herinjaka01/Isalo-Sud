import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

const uploadDir = path.resolve("uploads/images");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const { imageKey } = req.params;
    const ext = path.extname(file.originalname) || ".jpg";
    // We will clean up any old files with the same name but different extension
    const baseName = imageKey;
    fs.readdir(uploadDir, (err, files) => {
      if (!err) {
        for (const existingFile of files) {
          if (existingFile.startsWith(baseName + ".")) {
            try {
              fs.unlinkSync(path.join(uploadDir, existingFile));
            } catch (e) {
              console.error("Failed to delete old image:", e);
            }
          }
        }
      }
      cb(null, `${baseName}${ext}`);
    });
  },
});

const upload = multer({ storage });

router.post(
  "/upload-image/:imageKey",
  requireAuth,
  requireAdmin,
  upload.single("image"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    
    const fileUrl = `/uploads/images/${req.file.filename}`;
    res.json({ success: true, url: fileUrl });
  }
);

export default router;
