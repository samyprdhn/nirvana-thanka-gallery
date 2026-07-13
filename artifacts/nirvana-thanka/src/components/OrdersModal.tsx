import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { X, Package, ShoppingBag } from "lucide-react";

interface OrderItem {
  id?: string | number;
  productId?: string;
  title?: string;
  name?: string;
  price?: number;
  quantity?: number;
  q?: number;
  p?: number;
}

interface Order {
  id: number;
  userId: number;
  totalAmount: number;
  status: string;
  stripeSessionId?: string;
  itemsJson: string;
  createdAt: string;
}

export const OrdersModal: React.FC = () => {
  const { user, token, isOrdersModalOpen, setIsOrdersModalOpen, setIsAccountModalOpen } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOrdersModalOpen || !token || !user) return;
    setLoading(true);
    setError(null);
    fetch("/api/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) throw new Error("Orders service unavailable. Please try again.");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load orders");
        setOrders(data.orders || []);
      })
      .catch((err) => setError(err.message || "Failed to fetch your orders."))
      .finally(() => setLoading(false));
  }, [isOrdersModalOpen, token, user]);

  if (!isOrdersModalOpen) return null;

  const parseItems = (jsonStr: string): OrderItem[] => {
    try { const p = JSON.parse(jsonStr); return Array.isArray(p) ? p : []; } catch { return []; }
  };

  const formatItemName = (item: OrderItem) =>
    item.title || item.name || `Thangka #${item.productId || item.id}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px] p-4 overflow-y-auto animate-fade-in"
      onClick={() => setIsOrdersModalOpen(false)}
    >
      <div
        className="bg-[hsl(36,20%,98%)] border border-[hsl(36,15%,88%)] rounded-sm max-w-xl w-full shadow-xl relative max-h-[85vh] flex flex-col animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-[hsl(36,15%,88%)]">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[hsl(36,55%,38%)] mb-1 font-sans">Nirvana Thanka</div>
            <h3 className="font-serif text-xl font-semibold text-[hsl(30,10%,12%)] flex items-center gap-2">
              <Package size={16} className="text-[hsl(30,8%,48%)]" />
              Collection History
            </h3>
          </div>
          <button
            onClick={() => setIsOrdersModalOpen(false)}
            className="w-7 h-7 flex items-center justify-center text-[hsl(30,8%,48%)] hover:text-[hsl(30,10%,12%)] hover:bg-[hsl(36,10%,93%)] rounded-sm transition-all"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-7 py-5 space-y-3">
          {!user ? (
            <div className="text-center py-10">
              <p className="font-serif text-lg text-[hsl(30,10%,12%)] mb-4">Please sign in to view your orders</p>
              <button
                onClick={() => { setIsOrdersModalOpen(false); setIsAccountModalOpen(true); }}
                className="bg-[hsl(30,10%,12%)] hover:bg-[hsl(30,10%,22%)] text-white font-sans text-xs tracking-[0.15em] uppercase py-2.5 px-6 rounded-sm transition-all"
              >
                Sign In
              </button>
            </div>
          ) : loading ? (
            <div className="text-center py-10 text-[hsl(30,8%,48%)] font-serif italic text-sm">
              Loading your collection records…
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-4 rounded-sm text-center font-sans">
              {error}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag size={32} className="mx-auto text-[hsl(36,15%,78%)] mb-4" />
              <p className="font-serif text-lg text-[hsl(30,10%,12%)] mb-1">No Acquisitions Yet</p>
              <p className="text-xs text-[hsl(30,8%,55%)] max-w-xs mx-auto mb-6 font-sans leading-relaxed">
                Explore our sacred gallery and commission your first hand-painted masterpiece.
              </p>
              <button
                onClick={() => setIsOrdersModalOpen(false)}
                className="bg-[hsl(30,10%,12%)] hover:bg-[hsl(30,10%,22%)] text-white font-sans text-xs tracking-[0.15em] uppercase py-2.5 px-6 rounded-sm transition-all"
              >
                Explore Gallery
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const items = parseItems(order.itemsJson);
              const dateStr = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                : "Recent";

              return (
                <div
                  key={order.id}
                  className="bg-white border border-[hsl(36,15%,88%)] rounded-sm p-5 hover:border-[hsl(36,15%,75%)] transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[hsl(36,15%,92%)] pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-xs font-medium text-[hsl(30,10%,12%)]">Receipt #NT-{202600 + order.id}</span>
                      <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-wider font-sans">
                        {order.status}
                      </span>
                    </div>
                    <span className="text-[11px] text-[hsl(30,8%,55%)] font-sans">{dateStr}</span>
                  </div>

                  <div className="space-y-1.5 mb-3">
                    {items.map((item, idx) => {
                      const qty = item.quantity || item.q || 1;
                      const pr = item.price || item.p || 0;
                      return (
                        <div key={idx} className="flex justify-between items-center text-xs text-[hsl(30,10%,12%)] font-sans">
                          <div className="flex items-center gap-2">
                            <span className="text-[hsl(36,55%,38%)] font-semibold">{qty}×</span>
                            <span>{formatItemName(item)}</span>
                          </div>
                          <span className="font-serif text-sm">${(pr * qty).toLocaleString()}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-[hsl(36,15%,92%)] font-sans text-xs">
                    <span className="text-[hsl(30,8%,48%)] uppercase tracking-wider">Total</span>
                    <span className="font-serif text-base font-semibold text-[hsl(30,10%,12%)]">
                      ${order.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-7 py-4 border-t border-[hsl(36,15%,88%)] flex justify-end">
          <button
            onClick={() => setIsOrdersModalOpen(false)}
            className="bg-[hsl(30,10%,12%)] hover:bg-[hsl(30,10%,22%)] text-white font-sans text-xs tracking-[0.15em] uppercase py-2.5 px-6 rounded-sm transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
