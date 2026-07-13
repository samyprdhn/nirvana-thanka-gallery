import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { storage } from "../lib/storage";

const JWT_SECRET = process.env.JWT_SECRET || "nirvana-thanka-gallery-secret-2026";

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
    isVerified: boolean;
  } | null;
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; email: string };
    const user = await storage.getUserById(decoded.id);
    if (!user) {
      req.user = null;
    } else {
      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        isVerified: user.isVerified,
      };
    }
  } catch (err) {
    req.user = null;
  }
  next();
};

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  await new Promise<void>((resolve) => {
    authenticateToken(req, res, () => resolve());
  });

  if (!req.user) {
    res.status(401).json({ error: "Unauthorized. Please log in to continue." });
    return;
  }
  next();
};

export const generateToken = (user: { id: number; email: string }) => {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
};
