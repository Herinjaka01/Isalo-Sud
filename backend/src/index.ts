import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// Setup __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

import authRoutes from "./routes/auth.js";
import souvenirsRoutes from "./routes/souvenirs.js";
import guidesRoutes from "./routes/guides.js";
import ebooksRoutes from "./routes/ebooks.js";
import adminRoutes from "./routes/admin.js";
import settingsRoutes from "./routes/settings.js";

const app = express();
const PORT = parseInt(process.env.PORT || "3001", 10);

// Middleware
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import fs from "fs";

// Serve uploaded files statically
app.use("/uploads", express.static(path.resolve("uploads")));

// Dynamic image server (ignores extensions)
app.get("/api/images/:imageKey", (req, res) => {
  const { imageKey } = req.params;
  const dir = path.resolve("uploads/images");
  if (!fs.existsSync(dir)) return res.status(404).end();
  const files = fs.readdirSync(dir);
  const file = files.find(f => f.startsWith(imageKey + "."));
  if (file) {
    res.sendFile(path.join(dir, file));
  } else {
    res.status(404).end();
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/souvenirs", souvenirsRoutes);
app.use("/api/guides", guidesRoutes);
app.use("/api/ebooks", ebooksRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/settings", settingsRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Serve Frontend in Production
// We resolve the path assuming the backend runs next to Isalo-Sud folder
const frontendDistPath = path.resolve(__dirname, "../../Isalo-Sud/dist");
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  // Catch-all route to serve React's index.html for client-side routing (fixes 404 on refresh)
  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendDistPath, "index.html"));
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Isalo Sud Backend running on http://localhost:${PORT}`);
  console.log(`📁 Uploads served from /uploads`);
  console.log(`🔗 API available at http://localhost:${PORT}/api`);
  if (fs.existsSync(frontendDistPath)) {
    console.log(`🌐 Serving frontend from ${frontendDistPath}`);
  }
});
