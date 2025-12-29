import { Router } from "express";
import Setting from "../models/Setting.js";

const router = Router();

// GET current settings
router.get("/", async (_req, res) => {
  try {
    const doc = await Setting.findOne({ key: "global" }).lean();
    res.json(doc?.data || {});
  } catch (e) {
    res.status(500).json({ error: e.message || "Failed to load settings" });
  }
});

// PUT replace/merge full settings document
router.put("/", async (req, res) => {
  try {
    const payload = req.body?.data || req.body;
    if (!payload || typeof payload !== "object") {
      return res.status(400).json({ error: "Invalid settings payload" });
    }
    const doc = await Setting.findOneAndUpdate(
      { key: "global" },
      { $set: { data: payload } },
      { upsert: true, new: true }
    ).lean();
    res.json(doc?.data || {});
  } catch (e) {
    res.status(500).json({ error: e.message || "Failed to save settings" });
  }
});

// PATCH update a specific section, e.g. /api/settings/general
router.patch("/:section", async (req, res) => {
  try {
    const section = String(req.params.section || "").trim();
    if (!section) return res.status(400).json({ error: "Missing section" });
    const data = req.body?.data || req.body;
    if (!data || typeof data !== "object") {
      return res.status(400).json({ error: "Invalid section payload" });
    }
    const current = (await Setting.findOne({ key: "global" }).lean()) || { data: {} };
    const merged = { ...(current.data || {}), [section]: data };
    const doc = await Setting.findOneAndUpdate(
      { key: "global" },
      { $set: { data: merged } },
      { upsert: true, new: true }
    ).lean();
    res.json(doc?.data || {});
  } catch (e) {
    res.status(500).json({ error: e.message || "Failed to update section" });
  }
});

// GET a public subset of settings for frontend branding/theme
router.get("/public/summary", async (_req, res) => {
  try {
    const doc = await Setting.findOne({ key: "global" }).lean();
    const data = doc?.data || {};
    const summary = {
      general: {
        companyName: data?.general?.companyName,
        logoUrl: data?.general?.logoUrl,
        faviconUrl: data?.general?.faviconUrl,
        brandingEnabled: data?.general?.brandingEnabled,
        primaryColor: data?.general?.primaryColor,
        accentColor: data?.general?.accentColor,
        secondaryColor: data?.general?.secondaryColor,
        fontFamily: data?.general?.fontFamily,
        darkMode: data?.general?.darkMode,
        compactMode: data?.general?.compactMode,
      },
      meta: data?.meta || {},
      system: { debugMode: data?.system?.debugMode, maintenanceMode: data?.system?.maintenanceMode, maintenanceMessage: data?.system?.maintenanceMessage },
    };
    res.json(summary);
  } catch (e) {
    res.status(500).json({ error: e.message || "Failed to load public settings" });
  }
});

// POST test email configuration (validates shape; does not send email in this lightweight variant)
router.post("/email/test", async (_req, res) => {
  try {
    const doc = await Setting.findOne({ key: "global" }).lean();
    const email = doc?.data?.email || {};
    const result = {
      hasHost: !!email.smtpHost,
      hasPort: Number.isFinite(Number(email.smtpPort)),
      hasUser: !!email.smtpUser,
      hasFrom: !!email.fromEmail,
      secure: !!email.secure,
    };
    const ok = result.hasHost && result.hasPort && result.hasUser && result.hasFrom;
    res.json({ ok, result });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message || "Test failed" });
  }
});

// POST test Slack integration (best effort HTTP call if webhook exists)
router.post("/integration/slack/test", async (_req, res) => {
  try {
    const doc = await Setting.findOne({ key: "global" }).lean();
    const url = doc?.data?.integration?.slackWebhookUrl;
    if (!url) return res.status(400).json({ ok: false, error: "No Slack webhook configured" });
    try {
      if (typeof fetch === "function") {
        await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: "HealthSpire test: Slack integration is configured." }),
        }).catch(() => null);
      }
    } catch {}
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message || "Slack test failed" });
  }
});

// POST run cron now (updates lastRunAt timestamp)
router.post("/cron/run", async (_req, res) => {
  try {
    const now = new Date().toISOString();
    const current = (await Setting.findOne({ key: "global" }).lean()) || { data: {} };
    const data = { ...(current.data || {}), cron: { ...(current.data?.cron || {}), lastRunAt: now } };
    const doc = await Setting.findOneAndUpdate(
      { key: "global" },
      { $set: { data } },
      { upsert: true, new: true }
    ).lean();
    res.json({ ok: true, lastRunAt: doc?.data?.cron?.lastRunAt || now });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message || "Cron run failed" });
  }
});

export default router;
