import { eq, and, desc } from "drizzle-orm";
import { pool, db, usersTable, cartItemsTable, ordersTable, type User, type InsertUser, type CartItem, type InsertCartItem, type Order, type InsertOrder } from "@workspace/db";

let tablesInitialized = false;

async function ensureTablesExist() {
  if (!pool || tablesInitialized) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        name TEXT NOT NULL,
        is_verified BOOLEAN DEFAULT false NOT NULL,
        confirmation_token TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
      CREATE TABLE IF NOT EXISTS cart_items (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER DEFAULT 1 NOT NULL,
        price DOUBLE PRECISION NOT NULL
      );
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        total_amount DOUBLE PRECISION NOT NULL,
        status TEXT DEFAULT 'completed' NOT NULL,
        stripe_session_id TEXT,
        items_json TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);
    tablesInitialized = true;
  } catch (err) {
    console.error("Failed to verify/create Drizzle database tables:", err);
  }
}

// In-Memory Fallback Storage
const usersMap = new Map<number, User>();
const cartItemsMap = new Map<number, CartItem>();
const ordersMap = new Map<number, Order>();

let nextUserId = 1;
let nextCartItemId = 1;
let nextOrderId = 1;

export class StorageService {
  // ── USER METHODS ──
  async getUserByEmail(email: string): Promise<User | null> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        const results = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
        return results[0] || null;
      } catch (err) {
        console.error("PG query error in getUserByEmail, checking memory:", err);
      }
    }
    for (const u of usersMap.values()) {
      if (u.email.toLowerCase() === email.toLowerCase()) return u;
    }
    return null;
  }

  async getUserById(id: number): Promise<User | null> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        const results = await db.select().from(usersTable).where(eq(usersTable.id, id));
        return results[0] || null;
      } catch (err) {
        console.error("PG query error in getUserById, checking memory:", err);
      }
    }
    return usersMap.get(id) || null;
  }

  async getUserByConfirmationToken(token: string): Promise<User | null> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        const results = await db.select().from(usersTable).where(eq(usersTable.confirmationToken, token));
        return results[0] || null;
      } catch (err) {
        console.error("PG query error in getUserByConfirmationToken:", err);
      }
    }
    for (const u of usersMap.values()) {
      if (u.confirmationToken === token) return u;
    }
    return null;
  }

  async createUser(data: { email: string; passwordHash: string; name: string; confirmationToken?: string }): Promise<User> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        const results = await db.insert(usersTable).values({
          email: data.email.toLowerCase(),
          passwordHash: data.passwordHash,
          name: data.name,
          isVerified: false,
          confirmationToken: data.confirmationToken || null,
        }).returning();
        return results[0];
      } catch (err) {
        console.error("PG query error in createUser, falling back to memory:", err);
      }
    }
    const id = nextUserId++;
    const newUser: User = {
      id,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      name: data.name,
      isVerified: false,
      confirmationToken: data.confirmationToken || null,
      createdAt: new Date(),
    };
    usersMap.set(id, newUser);
    return newUser;
  }

  async verifyUser(id: number): Promise<User | null> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        const results = await db.update(usersTable)
          .set({ isVerified: true, confirmationToken: null })
          .where(eq(usersTable.id, id))
          .returning();
        return results[0] || null;
      } catch (err) {
        console.error("PG query error in verifyUser:", err);
      }
    }
    const user = usersMap.get(id);
    if (!user) return null;
    user.isVerified = true;
    user.confirmationToken = null;
    usersMap.set(id, user);
    return user;
  }

  // ── CART METHODS ──
  async getCartItems(userId: number): Promise<CartItem[]> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        return await db.select().from(cartItemsTable).where(eq(cartItemsTable.userId, userId));
      } catch (err) {
        console.error("PG query error in getCartItems:", err);
      }
    }
    const items: CartItem[] = [];
    for (const item of cartItemsMap.values()) {
      if (item.userId === userId) items.push(item);
    }
    return items;
  }

  async addOrUpdateCartItem(data: { userId: number; productId: string; quantity: number; price: number }): Promise<CartItem> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        const existing = await db.select().from(cartItemsTable)
          .where(and(eq(cartItemsTable.userId, data.userId), eq(cartItemsTable.productId, data.productId)));
        if (existing[0]) {
          const newQty = existing[0].quantity + data.quantity;
          if (newQty <= 0) {
            await db.delete(cartItemsTable).where(eq(cartItemsTable.id, existing[0].id));
            return existing[0];
          }
          const updated = await db.update(cartItemsTable)
            .set({ quantity: newQty, price: data.price })
            .where(eq(cartItemsTable.id, existing[0].id))
            .returning();
          return updated[0];
        }
        const inserted = await db.insert(cartItemsTable).values({
          userId: data.userId,
          productId: data.productId,
          quantity: data.quantity,
          price: data.price,
        }).returning();
        return inserted[0];
      } catch (err) {
        console.error("PG query error in addOrUpdateCartItem:", err);
      }
    }

    // In-memory update
    for (const item of cartItemsMap.values()) {
      if (item.userId === data.userId && item.productId === data.productId) {
        item.quantity += data.quantity;
        item.price = data.price;
        if (item.quantity <= 0) {
          cartItemsMap.delete(item.id);
        } else {
          cartItemsMap.set(item.id, item);
        }
        return item;
      }
    }
    const id = nextCartItemId++;
    const newItem: CartItem = {
      id,
      userId: data.userId,
      productId: data.productId,
      quantity: data.quantity,
      price: data.price,
    };
    cartItemsMap.set(id, newItem);
    return newItem;
  }

  async updateCartItemQuantity(id: number, userId: number, quantity: number): Promise<CartItem | null> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        if (quantity <= 0) {
          await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.userId, userId)));
          return null;
        }
        const updated = await db.update(cartItemsTable)
          .set({ quantity })
          .where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.userId, userId)))
          .returning();
        return updated[0] || null;
      } catch (err) {
        console.error("PG query error in updateCartItemQuantity:", err);
      }
    }
    const item = cartItemsMap.get(id);
    if (!item || item.userId !== userId) return null;
    if (quantity <= 0) {
      cartItemsMap.delete(id);
      return null;
    }
    item.quantity = quantity;
    cartItemsMap.set(id, item);
    return item;
  }

  async removeCartItem(id: number, userId: number): Promise<boolean> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, id), eq(cartItemsTable.userId, userId)));
        return true;
      } catch (err) {
        console.error("PG query error in removeCartItem:", err);
      }
    }
    const item = cartItemsMap.get(id);
    if (!item || item.userId !== userId) return false;
    cartItemsMap.delete(id);
    return true;
  }

  async clearCart(userId: number): Promise<void> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));
        return;
      } catch (err) {
        console.error("PG query error in clearCart:", err);
      }
    }
    for (const [id, item] of cartItemsMap.entries()) {
      if (item.userId === userId) cartItemsMap.delete(id);
    }
  }

  // ── ORDER METHODS ──
  async getOrderByStripeSessionId(sessionId: string): Promise<Order | null> {
    if (!sessionId) return null;
    if (db && pool) {
      await ensureTablesExist();
      try {
        const results = await db.select().from(ordersTable).where(eq(ordersTable.stripeSessionId, sessionId));
        if (results && results.length > 0) return results[0];
      } catch (err) {
        console.error("Error looking up order by stripeSessionId inside Postgres:", err);
      }
    }
    for (const order of ordersMap.values()) {
      if (order.stripeSessionId === sessionId) return order;
    }
    return null;
  }

  async createOrder(data: { userId: number; totalAmount: number; status?: string; stripeSessionId?: string; itemsJson: string }): Promise<Order> {
    if (data.stripeSessionId) {
      const existing = await this.getOrderByStripeSessionId(data.stripeSessionId);
      if (existing) {
        return existing;
      }
    }

    if (db && pool) {
      await ensureTablesExist();
      try {
        const results = await db.insert(ordersTable).values({
          userId: data.userId,
          totalAmount: data.totalAmount,
          status: data.status || "completed",
          stripeSessionId: data.stripeSessionId || null,
          itemsJson: data.itemsJson,
        }).returning();
        return results[0];
      } catch (err) {
        console.error("Error creating order in Postgres, saving in memory:", err);
      }
    }
    const id = nextOrderId++;
    const newOrder: Order = {
      id,
      userId: data.userId,
      totalAmount: data.totalAmount,
      status: data.status || "completed",
      stripeSessionId: data.stripeSessionId || null,
      itemsJson: data.itemsJson,
      createdAt: new Date(),
    };
    ordersMap.set(id, newOrder);
    return newOrder;
  }

  async getOrdersByUserId(userId: number): Promise<Order[]> {
    if (db && pool) {
      await ensureTablesExist();
      try {
        return await db.select().from(ordersTable).where(eq(ordersTable.userId, userId)).orderBy(desc(ordersTable.createdAt));
      } catch (err) {
        console.error("Error pulling orders from Postgres:", err);
      }
    }
    const userOrders: Order[] = [];
    for (const order of ordersMap.values()) {
      if (order.userId === userId) userOrders.push(order);
    }
    return userOrders.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }
}

export const storage = new StorageService();
