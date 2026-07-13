import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { useAuth } from "./AuthContext";
import { artworks, type Artwork } from "@/lib/data";

export interface CartItem {
  id?: number;
  productId: string;
  title: string;
  artist?: string;
  monastery?: string;
  medium?: string;
  imageUrl?: string;
  price: number;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  toggleCart: () => void;
  addItem: (artwork: Artwork | { id?: number; productId: string; title: string; artist?: string; monastery?: string; medium?: string; imageUrl?: string; price: number | string; quantity?: number }) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function parsePrice(p: number | string): number {
  if (typeof p === "number") return p;
  const cleaned = p.replace(/[^0-9.]/g, "");
  return Number(cleaned) || 0;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, token } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("nt_cart");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { return []; }
    }
    return [];
  });
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Sync cart with backend when logged in
  useEffect(() => {
    const fetchRemoteCart = async () => {
      if (!token || !user) return;
      try {
        const res = await fetch("/api/cart", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items) && data.items.length > 0) {
            const mapped = data.items.map((remote: any) => {
              const art = artworks.find(a => String(a.id) === String(remote.productId));
              return {
                id: remote.id,
                productId: String(remote.productId),
                title: art?.title || `Artwork #${remote.productId}`,
                artist: art?.artist || "Sacred Artist",
                monastery: art?.monastery || "Himalayan Monastery",
                medium: art?.medium || "Traditional Thangka",
                imageUrl: art?.imageUrl || "/20241222_161435.jpg",
                price: Number(remote.price),
                quantity: Number(remote.quantity),
              };
            });
            setItems(mapped);
          } else if (items.length > 0) {
            for (const local of items) {
              await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ productId: local.productId, quantity: local.quantity, price: local.price }),
              });
            }
          }
        }
      } catch (err) {
        console.error("Failed to sync cart with remote server:", err);
      }
    };
    fetchRemoteCart();
  }, [token, user]);

  useEffect(() => {
    localStorage.setItem("nt_cart", JSON.stringify(items));
  }, [items]);

  const addItem = async (itemOrArtwork: Artwork | any) => {
    const productId = String(itemOrArtwork.productId || itemOrArtwork.id);
    const title = itemOrArtwork.title || itemOrArtwork.name || `Artwork #${productId}`;
    const price = parsePrice(itemOrArtwork.price);
    const quantity = itemOrArtwork.quantity || 1;
    const artist = itemOrArtwork.artist;
    const monastery = itemOrArtwork.monastery;
    const medium = itemOrArtwork.medium;
    const imageUrl = itemOrArtwork.imageUrl;

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.productId === productId);
      if (existingIndex >= 0) {
        const copy = [...prev];
        copy[existingIndex] = {
          ...copy[existingIndex],
          quantity: copy[existingIndex].quantity + quantity,
          price,
        };
        return copy;
      }
      return [...prev, { productId, title, artist, monastery, medium, imageUrl, price, quantity }];
    });

    setIsCartOpen(true);

    if (token && user) {
      try {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ productId, quantity, price }),
        });
      } catch (err) {
        console.error("Failed to add item to remote cart:", err);
      }
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.productId !== productId);
      return prev.map((i) => i.productId === productId ? { ...i, quantity } : i);
    });

    if (token && user) {
      const item = items.find((i) => i.productId === productId);
      if (item) {
        if (quantity <= 0 && item.id) {
          await fetch(`/api/cart/${item.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }).catch(() => {});
        } else if (item.id) {
          await fetch(`/api/cart/${item.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ quantity }),
          }).catch(() => {});
        }
      }
    }
  };

  const removeItem = async (productId: string) => {
    const item = items.find((i) => i.productId === productId);
    setItems((prev) => prev.filter((i) => i.productId !== productId));

    if (token && user && item?.id) {
      await fetch(`/api/cart/${item.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  };

  const clearCart = async () => {
    setItems([]);
    if (token && user) {
      await fetch("/api/cart", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  };

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + (item.price * item.quantity), 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        toggleCart: () => setIsCartOpen((prev) => !prev),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};
