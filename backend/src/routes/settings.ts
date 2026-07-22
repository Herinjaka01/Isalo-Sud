import { Router } from "express";
import { query } from "../db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

/**
 * GET /api/settings/tip-phones
 * Public: get the tip phone numbers to display to visitors
 */
router.get("/tip-phones", async (_req, res) => {
  try {
    const result = await query(
      "SELECT key, value FROM settings WHERE key IN ('tip_phone_telma', 'tip_phone_airtel')"
    );
    const phones: Record<string, string> = {};
    for (const row of result.rows) {
      phones[row.key] = row.value;
    }
    res.json(phones);
  } catch (err) {
    console.error("GET /settings/tip-phones error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

/**
 * PUT /api/settings/tip-phones
 * Admin: update the tip phone numbers
 */
router.put("/tip-phones", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { tip_phone_telma, tip_phone_airtel } = req.body;

    if (tip_phone_telma) {
      await query(
        "INSERT INTO settings (key, value) VALUES ('tip_phone_telma', $1) ON CONFLICT (key) DO UPDATE SET value = $1",
        [tip_phone_telma]
      );
    }
    if (tip_phone_airtel) {
      await query(
        "INSERT INTO settings (key, value) VALUES ('tip_phone_airtel', $1) ON CONFLICT (key) DO UPDATE SET value = $1",
        [tip_phone_airtel]
      );
    }

    res.json({ message: "Numéros mis à jour" });
  } catch (err) {
    console.error("PUT /settings/tip-phones error:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;
