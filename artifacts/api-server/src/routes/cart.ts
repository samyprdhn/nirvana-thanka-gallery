import { Router } from "express";
import { storage } from "../lib/storage";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: AuthRequest, res) => {
  try {
    const items = await storage.getCartItems(req.user!.id);
    res.json({ items });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "Error getting cart items");
    res.status(500).json({ error: "Failed to retrieve shopping bag." });
  }
});

router.post("/", async (req: AuthRequest, res) => {
  try {
    const { productId, quantity = 1, price } = req.body;
    if (!productId || price === undefined) {
      res.status(400).json({ error: "productId and price are required." });
      return;
    }
    const item = await storage.addOrUpdateCartItem({
      userId: req.user!.id,
      productId: String(productId),
      quantity: Number(quantity),
      price: Number(price),
    });
    res.status(201).json({ item });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "Error adding cart item");
    res.status(500).json({ error: "Failed to add item to bag." });
  }
});

router.put("/:id", async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const { quantity } = req.body;
    if (isNaN(id) || quantity === undefined) {
      res.status(400).json({ error: "Valid item ID and quantity required." });
      return;
    }
    const updated = await storage.updateCartItemQuantity(id, req.user!.id, Number(quantity));
    res.json({ item: updated });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "Error updating cart item quantity");
    res.status(500).json({ error: "Failed to update item quantity." });
  }
});

router.delete("/:id", async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Valid item ID required." });
      return;
    }
    const success = await storage.removeCartItem(id, req.user!.id);
    if (!success) {
      res.status(404).json({ error: "Item not found in your bag." });
      return;
    }
    res.json({ success: true });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "Error removing cart item");
    res.status(500).json({ error: "Failed to remove item." });
  }
});

router.delete("/", async (req: AuthRequest, res) => {
  try {
    await storage.clearCart(req.user!.id);
    res.json({ success: true, message: "Shopping bag cleared." });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "Error clearing cart");
    res.status(500).json({ error: "Failed to clear bag." });
  }
});

export default router;
