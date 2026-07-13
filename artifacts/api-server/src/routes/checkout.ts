import { Router } from "express";
import Stripe from "stripe";
import crypto from "node:crypto";
import { storage } from "../lib/storage";
import { authenticateToken, requireAuth, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

router.use(authenticateToken);

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

router.post("/stripe", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { items, successUrl, cancelUrl } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Your shopping bag is empty." });
      return;
    }

    const totalAmount = items.reduce((sum: number, item: any) => sum + (Number(item.price) * Number(item.quantity)), 0);

    // If Stripe key is configured, create live/test session
    if (stripe) {
      const lineItems = items.map((item: any) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.title || item.name || `Thangka #${item.productId}`,
            description: `Nirvana Thanka Gallery Sacred Art (${item.medium || "Hand-painted Masterpiece"})`,
          },
          unit_amount: Math.round(Number(item.price) * 100),
        },
        quantity: Number(item.quantity) || 1,
      }));

      const baseSuccessUrl = successUrl || "http://localhost:5173/?checkout=success";
      const formattedSuccessUrl = baseSuccessUrl + (baseSuccessUrl.includes("?") ? "&" : "?") + "session_id={CHECKOUT_SESSION_ID}";

      const conciseItems = items.map((item: any) => ({
        productId: item.productId || item.id,
        title: item.title || item.name,
        price: Number(item.price),
        quantity: Number(item.quantity),
      }));
      let itemsJsonStr = JSON.stringify(conciseItems);
      if (itemsJsonStr.length > 500) {
        itemsJsonStr = JSON.stringify(items.map((i: any) => ({ id: i.productId || i.id, q: i.quantity, p: i.price }))).slice(0, 500);
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        customer_email: req.user!.email,
        line_items: lineItems,
        success_url: formattedSuccessUrl,
        cancel_url: cancelUrl || "http://localhost:5173/?checkout=canceled",
        metadata: {
          userId: String(req.user!.id),
          itemsJson: itemsJsonStr,
        },
      });

      res.json({ url: session.url, sessionId: session.id, simulated: false });
      return;
    }

    // Fallback: If no Stripe secret key is set, return simulated checkout prompt
    logger.info("No STRIPE_SECRET_KEY configured. Triggering high-fidelity interactive Stripe Checkout simulation.");
    res.json({
      simulated: true,
      message: "Stripe test mode active. Proceeding with interactive simulated checkout.",
      totalAmount,
      items,
    });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "Stripe checkout session creation error");
    res.status(500).json({ error: err?.message || "Failed to initialize Stripe checkout session." });
  }
});

router.post("/simulate", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { items, cardNumber, cardExp, cardCvc, billingName } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Your shopping bag is empty." });
      return;
    }

    const cleanCard = (cardNumber || "").replace(/\s+/g, "");
    if (!cleanCard || cleanCard.length < 12) {
      res.status(400).json({ error: "Please enter a valid test credit card number (e.g. 4242 4242 4242 4242)." });
      return;
    }

    const totalAmount = items.reduce((sum: number, item: any) => sum + (Number(item.price) * Number(item.quantity)), 0);
    const simulatedSessionId = "sim_stripe_" + crypto.randomUUID();

    const order = await storage.createOrder({
      userId: req.user!.id,
      totalAmount,
      status: "paid",
      stripeSessionId: simulatedSessionId,
      itemsJson: JSON.stringify(items),
    });

    await storage.clearCart(req.user!.id);

    logger.info({ orderId: order.id, totalAmount }, "Simulated Stripe order paid successfully");

    res.status(201).json({
      success: true,
      message: "Payment processed successfully via Stripe simulation!",
      order,
      receiptNumber: `NT-${202600 + order.id}`,
    });
  } catch (err) {
    logger.error({ err }, "Simulated checkout error");
    res.status(500).json({ error: "Failed to process simulated payment." });
  }
});

router.post("/verify-live-session", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId || !stripe) {
      res.status(400).json({ error: "Stripe session ID required or Stripe not configured." });
      return;
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      res.status(400).json({ error: "Stripe session is not marked as paid." });
      return;
    }

    const itemsJson = session.metadata?.itemsJson || "[]";
    const totalAmount = (session.amount_total || 0) / 100;

    let order = await storage.getOrderByStripeSessionId(session.id);
    if (!order) {
      order = await storage.createOrder({
        userId: req.user!.id,
        totalAmount,
        status: "paid",
        stripeSessionId: session.id,
        itemsJson,
      });
    }

    await storage.clearCart(req.user!.id);

    res.json({
      success: true,
      order,
      receiptNumber: `NT-${202600 + order.id}`,
    });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "Error verifying live Stripe session");
    res.status(500).json({ error: "Could not verify Stripe session." });
  }
});

export default router;
