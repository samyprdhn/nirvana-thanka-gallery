import { Router } from "express";
import { storage } from "../lib/storage";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: AuthRequest, res) => {
  try {
    const orders = await storage.getOrdersByUserId(req.user!.id);
    res.json({ orders });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "Error getting user orders");
    res.status(500).json({ error: "Failed to retrieve order history." });
  }
});

export default router;
