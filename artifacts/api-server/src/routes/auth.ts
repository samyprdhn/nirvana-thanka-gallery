import { Router } from "express";
import crypto from "node:crypto";
import { storage } from "../lib/storage";
import { authenticateToken, requireAuth, generateToken, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

// Helper for simple hash comparison
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "nt_salt_2026").digest("hex");
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      res.status(400).json({ error: "Email, password, and name are required." });
      return;
    }

    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      res.status(409).json({ error: "An account with this email address already exists." });
      return;
    }

    const passwordHash = hashPassword(password);
    const confirmationToken = crypto.randomUUID();

    let user = await storage.createUser({
      email,
      passwordHash,
      name,
      confirmationToken,
    });

    // Automatically verify the user so they can immediately purchase artworks
    user = (await storage.verifyUser(user.id)) || user;

    const token = generateToken(user);

    logger.info({ userId: user.id, email: user.email }, "User registered and verified successfully");

    res.status(201).json({
      message: "Registration successful!",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isVerified: user.isVerified,
      },
    });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "User registration error");
    res.status(500).json({ error: "An error occurred during registration." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required." });
      return;
    }

    const user = await storage.getUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const inputHash = hashPassword(password);
    if (user.passwordHash !== inputHash) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const token = generateToken(user);

    logger.info({ userId: user.id, email: user.email }, "User logged in successfully");

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isVerified: user.isVerified,
      },
    });
  } catch (err: any) {
    logger.error({ err: err?.message || err }, "User login error");
    res.status(500).json({ error: "An error occurred during login." });
  }
});

router.get("/me", authenticateToken, (req: AuthRequest, res) => {
  if (!req.user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json({ user: req.user });
});

router.get("/profile", requireAuth, async (req: AuthRequest, res) => {
  const user = await storage.getUserById(req.user!.id);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      isVerified: user.isVerified,
    },
  });
});

router.post("/verify", async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ error: "Confirmation token is required." });
      return;
    }

    const user = await storage.getUserByConfirmationToken(token);
    if (!user) {
      res.status(400).json({ error: "Invalid confirmation token." });
      return;
    }

    const verifiedUser = await storage.verifyUser(user.id);
    const jwtToken = generateToken(verifiedUser || user);

    res.json({
      message: "Email verified successfully!",
      token: jwtToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isVerified: true,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to verify email." });
  }
});

export default router;
