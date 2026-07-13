import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { X, ShoppingBag, Minus, Plus, Trash2 } from "lucide-react";
import { StripeCheckoutModal } from "./StripeCheckoutModal";

export const CartDrawer: React.FC = () => {
  const { items, isCartOpen, setIsCartOpen, updateQuantity, removeItem, clearCart, totalItems, subtotal } = useCart();
  const { user, setIsAccountModalOpen } = useAuth();
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  if (!isCartOpen && !isCheckoutModalOpen) return null;

  const shipping = subtotal >= 5000 || subtotal === 0 ? 0 : 150;
  const total = subtotal + shipping;

  const handleCheckoutClick = () => {
    if (!user) {
      setIsCartOpen(false);
      setIsAccountModalOpen(true);
      return;
    }
    setIsCartOpen(false);
    setIsCheckoutModalOpen(true);
  };

  return (
    <>
      <StripeCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        items={items}
        totalAmount={total}
      />

      {isCartOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px] animate-fade-in"
            onClick={() => setIsCartOpen(false)}
          />

          {/* Drawer */}
          <div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm bg-[hsl(36,20%,98%)] border-l border-[hsl(36,15%,88%)] flex flex-col shadow-2xl animate-slide-in-right">
            {/* Header */}
            <div className="px-6 py-5 border-b border-[hsl(36,15%,88%)] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={17} className="text-[hsl(30,10%,12%)]" />
                <div>
                  <h3 className="font-serif text-[17px] font-semibold text-[hsl(30,10%,12%)]">Your Bag</h3>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[hsl(36,55%,38%)] font-sans">
                    {totalItems} {totalItems === 1 ? "Thangka" : "Thangkas"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-7 h-7 flex items-center justify-center text-[hsl(30,8%,48%)] hover:text-[hsl(30,10%,12%)] hover:bg-[hsl(36,10%,93%)] rounded-sm transition-all"
              >
                <X size={15} />
              </button>
            </div>

            {/* Shipping threshold banner */}
            <div className="px-6 py-2 bg-[hsl(36,10%,95%)] border-b border-[hsl(36,15%,88%)] text-[11px] font-sans text-[hsl(30,8%,48%)] flex items-center justify-between">
              <span>Insured Himalayan Courier</span>
              {subtotal >= 5000 ? (
                <span className="text-emerald-600 font-medium">✓ Free Shipping Unlocked</span>
              ) : (
                <span>Add ${(5000 - subtotal).toLocaleString()} for free shipping</span>
              )}
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingBag size={36} className="mx-auto text-[hsl(36,15%,80%)] mb-4" />
                  <h4 className="font-serif text-[17px] font-semibold text-[hsl(30,10%,12%)] mb-1">Your bag is empty</h4>
                  <p className="text-xs text-[hsl(30,8%,55%)] font-sans max-w-[220px] mx-auto leading-relaxed mb-6">
                    Discover hand-painted masterpieces consecrated by traditional Himalayan artists.
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="bg-[hsl(30,10%,12%)] hover:bg-[hsl(30,10%,22%)] text-white font-sans text-xs tracking-[0.15em] uppercase py-2.5 px-6 rounded-sm transition-all"
                  >
                    Explore Gallery
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex gap-3 p-3 bg-white border border-[hsl(36,15%,88%)] hover:border-[hsl(36,15%,75%)] rounded-sm transition-all group"
                  >
                    <div className="w-16 h-20 flex-shrink-0 overflow-hidden rounded-sm border border-[hsl(36,15%,90%)]">
                      <img
                        src={item.imageUrl || "/20241222_161435.jpg"}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-serif text-[13px] font-semibold text-[hsl(30,10%,12%)] leading-tight truncate">
                            {item.title}
                          </h4>
                          <button
                            onClick={() => removeItem(item.productId)}
                            className="text-[hsl(30,8%,65%)] hover:text-red-500 transition-colors flex-shrink-0 ml-1"
                            title="Remove"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <div className="text-[11px] text-[hsl(30,8%,55%)] font-sans mt-0.5 truncate">
                          {item.artist} · {item.medium}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-[hsl(36,15%,88%)] rounded-sm bg-[hsl(36,20%,98%)]">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="w-6 h-6 flex items-center justify-center text-[hsl(30,8%,48%)] hover:text-[hsl(30,10%,12%)] transition-colors"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="px-2 text-xs text-[hsl(30,10%,12%)] font-sans font-medium border-x border-[hsl(36,15%,88%)]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="w-6 h-6 flex items-center justify-center text-[hsl(30,8%,48%)] hover:text-[hsl(30,10%,12%)] transition-colors"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                        <div className="font-serif text-sm font-semibold text-[hsl(30,10%,12%)]">
                          ${(item.price * item.quantity).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-[hsl(36,15%,88%)] bg-white space-y-4">
                <div className="space-y-1.5 text-xs font-sans text-[hsl(30,8%,48%)]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-[hsl(30,10%,12%)] font-medium">${subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-[hsl(30,10%,12%)] font-medium">{shipping === 0 ? "Free" : `$${shipping}`}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-[hsl(30,10%,12%)] pt-2 border-t border-[hsl(36,15%,88%)] font-serif">
                    <span>Total</span>
                    <span>${total.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckoutClick}
                  className="w-full bg-[hsl(30,10%,12%)] hover:bg-[hsl(30,10%,22%)] text-white font-sans text-xs tracking-[0.18em] uppercase py-3.5 rounded-sm transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  {user ? "Proceed to Checkout →" : "Sign In to Checkout →"}
                </button>

                <button
                  onClick={() => clearCart()}
                  className="w-full text-[10px] text-[hsl(30,8%,60%)] hover:text-red-500 uppercase tracking-widest font-sans transition-colors"
                >
                  Clear Bag
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
};
