import React, { useState } from "react";
import { useCart, type CartItem } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { X, CreditCard, CheckCircle, ExternalLink } from "lucide-react";

interface StripeCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  totalAmount: number;
}

export const StripeCheckoutModal: React.FC<StripeCheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  totalAmount,
}) => {
  const { token, setIsOrdersModalOpen } = useAuth();
  const { clearCart } = useCart();

  // Form state (used only for fallback simulate flow)
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExp, setCardExp] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("123");
  const [billingName, setBillingName] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderReceipt, setOrderReceipt] = useState<any | null>(null);
  // "form" = show form, "stripe" = Stripe hosted page opened, user returning
  const [mode, setMode] = useState<"form" | "simulate">("form");

  if (!isOpen) return null;

  /**
   * PRIMARY: Try to create a real Stripe Checkout Session and redirect there.
   * FALLBACK: If no Stripe key is configured server-side, the API returns
   *   { simulated: true } and we fall through to the simulate form.
   */
  const handleInitiateStripe = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsProcessing(true);

    try {
      const successUrl = window.location.origin + "/?checkout=success";
      const cancelUrl = window.location.origin + "/?checkout=canceled";

      const res = await fetch("/api/checkout/stripe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items, successUrl, cancelUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to start Stripe checkout.");
        setIsProcessing(false);
        return;
      }

      if (data.simulated) {
        // No Stripe key on server — fall back to simulated form
        setMode("simulate");
        setIsProcessing(false);
        return;
      }

      // ✅ Real Stripe session — redirect to Stripe hosted checkout page
      if (data.url) {
        window.location.href = data.url;
        // Keep spinner visible while navigating
        return;
      }

      setError("Unexpected response from server.");
      setIsProcessing(false);
    } catch (err: any) {
      setError(err?.message || "Network error during checkout.");
      setIsProcessing(false);
    }
  };

  /** FALLBACK: simulate payment when no Stripe secret key is configured */
  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsProcessing(true);

    try {
      const res = await fetch("/api/checkout/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items, cardNumber, cardExp, cardCvc, billingName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Payment failed.");
      } else {
        await clearCart();
        setOrderReceipt(data);
      }
    } catch (err: any) {
      setError(err?.message || "Network error during checkout.");
    } finally {
      setIsProcessing(false);
    }
  };

  const inputCls =
    "w-full bg-white border border-[hsl(36,15%,85%)] rounded-sm px-4 py-2.5 text-sm text-[hsl(30,10%,12%)] placeholder-[hsl(30,8%,65%)] focus:outline-none focus:border-[hsl(30,10%,12%)] focus:ring-1 focus:ring-[hsl(30,10%,12%)]/10 transition-all font-sans";
  const labelCls =
    "block text-[10px] uppercase tracking-[0.18em] text-[hsl(30,8%,48%)] mb-1.5 font-sans";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px] p-4 overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[hsl(36,20%,98%)] border border-[hsl(36,15%,88%)] rounded-sm max-w-md w-full p-7 shadow-xl relative animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center text-[hsl(30,8%,48%)] hover:text-[hsl(30,10%,12%)] hover:bg-[hsl(36,10%,93%)] rounded-sm transition-all"
        >
          <X size={15} />
        </button>

        {/* ── SUCCESS STATE ── */}
        {orderReceipt ? (
          <div className="text-center py-4 animate-fade-in">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-5">
              <CheckCircle size={24} className="text-emerald-500" />
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[hsl(36,55%,38%)] mb-1.5 font-sans">
              Acquisition Confirmed
            </div>
            <h3 className="font-serif text-2xl font-semibold text-[hsl(30,10%,12%)] mb-2">
              Payment Successful
            </h3>
            <p className="text-xs text-[hsl(30,8%,55%)] font-sans mb-6 leading-relaxed">
              Thank you! Your acquisition record{" "}
              <strong className="text-[hsl(30,10%,12%)]">
                {orderReceipt.receiptNumber || `NT-${orderReceipt.order?.id}`}
              </strong>{" "}
              has been logged.
            </p>

            <div className="bg-white border border-[hsl(36,15%,88%)] rounded-sm p-4 mb-6 text-left space-y-2 text-xs font-sans">
              <div className="flex justify-between border-b border-[hsl(36,15%,92%)] pb-2 text-[hsl(30,8%,48%)]">
                <span>Session</span>
                <span className="font-mono text-[hsl(30,10%,12%)] truncate max-w-[180px]">
                  {orderReceipt.order?.stripeSessionId}
                </span>
              </div>
              <div className="flex justify-between border-b border-[hsl(36,15%,92%)] pb-2 text-[hsl(30,8%,48%)]">
                <span>Method</span>
                <span className="text-[hsl(30,10%,12%)]">Stripe Test Card · 4242</span>
              </div>
              <div className="flex justify-between font-semibold text-sm font-serif text-[hsl(30,10%,12%)] pt-1">
                <span>Total Paid</span>
                <span>${totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={() => {
                  onClose();
                  setIsOrdersModalOpen(true);
                }}
                className="flex-1 bg-[hsl(30,10%,12%)] hover:bg-[hsl(30,10%,22%)] text-white font-sans text-xs tracking-[0.15em] uppercase py-3 rounded-sm transition-all"
              >
                View Orders
              </button>
              <button
                onClick={onClose}
                className="flex-1 border border-[hsl(36,15%,88%)] hover:border-[hsl(36,15%,75%)] text-[hsl(30,10%,12%)] font-sans text-xs tracking-[0.15em] uppercase py-3 rounded-sm transition-all"
              >
                Continue
              </button>
            </div>
          </div>
        ) : mode === "simulate" ? (
          /* ── FALLBACK SIMULATE FORM (no Stripe key on server) ── */
          <div>
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-amber-500/20 text-amber-700 text-[9px] font-bold px-2 py-0.5 rounded-sm tracking-wider uppercase border border-amber-300">
                    Test Mode
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.15em] text-[hsl(30,8%,48%)] font-sans">
                    Simulated Checkout
                  </span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[hsl(30,10%,12%)]">
                  Complete Payment
                </h3>
              </div>
              <div className="text-right font-serif">
                <div className="text-[10px] uppercase tracking-[0.15em] text-[hsl(30,8%,48%)] font-sans mb-0.5">
                  Total Due
                </div>
                <div className="text-xl font-semibold text-[hsl(30,10%,12%)]">
                  ${totalAmount.toLocaleString()}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-sm mb-4 text-center font-sans">
                {error}
              </div>
            )}

            <form onSubmit={handleSimulate} className="space-y-4">
              <div>
                <label className={labelCls}>Cardholder Name</label>
                <input
                  type="text"
                  required
                  value={billingName}
                  onChange={(e) => setBillingName(e.target.value)}
                  placeholder="e.g. Tenzing Norgay"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>
                  Card Number{" "}
                  <span className="normal-case tracking-normal text-[hsl(36,55%,38%)]">
                    (Stripe Test Card)
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className={`${inputCls} pr-14 font-mono`}
                  />
                  <span className="absolute right-3 top-2.5 text-[10px] font-bold text-[#635BFF] bg-[#635BFF]/10 px-1.5 py-0.5 rounded-sm">
                    VISA
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Expires</label>
                  <input
                    type="text"
                    required
                    value={cardExp}
                    onChange={(e) => setCardExp(e.target.value)}
                    placeholder="MM/YY"
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className={labelCls}>CVC</label>
                  <input
                    type="text"
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    placeholder="123"
                    className={`${inputCls} font-mono`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-[#635BFF] hover:bg-[#5249E0] text-white font-sans text-xs tracking-[0.15em] uppercase py-3.5 rounded-sm transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                <CreditCard size={13} />
                {isProcessing
                  ? "Processing…"
                  : `Pay $${totalAmount.toLocaleString()} (Simulated)`}
              </button>
            </form>
          </div>
        ) : (
          /* ── PRIMARY STRIPE CHECKOUT FORM ── */
          <div>
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-[#635BFF] text-white text-[9px] font-bold px-2 py-0.5 rounded-sm tracking-wider uppercase">
                    Stripe
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.15em] text-[hsl(30,8%,48%)] font-sans">
                    Secure Checkout
                  </span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[hsl(30,10%,12%)]">
                  Complete Acquisition
                </h3>
              </div>
              <div className="text-right font-serif">
                <div className="text-[10px] uppercase tracking-[0.15em] text-[hsl(30,8%,48%)] font-sans mb-0.5">
                  Total Due
                </div>
                <div className="text-xl font-semibold text-[hsl(30,10%,12%)]">
                  ${totalAmount.toLocaleString()}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-sm mb-4 text-center font-sans">
                {error}
              </div>
            )}

            {/* Order summary */}
            <div className="bg-white border border-[hsl(36,15%,88%)] rounded-sm p-4 mb-5 space-y-2">
              <div className="text-[10px] uppercase tracking-[0.18em] text-[hsl(30,8%,48%)] font-sans mb-2">
                Order Summary
              </div>
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between text-xs font-sans text-[hsl(30,10%,12%)]"
                >
                  <span className="truncate max-w-[200px]">
                    {item.quantity}× {item.title}
                  </span>
                  <span className="font-serif font-semibold ml-2 shrink-0">
                    ${(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="border-t border-[hsl(36,15%,90%)] pt-2 mt-2 flex justify-between font-serif text-sm font-semibold text-[hsl(30,10%,12%)]">
                <span>Total</span>
                <span>${totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[hsl(30,8%,55%)] font-sans bg-[hsl(36,10%,95%)] border border-[hsl(36,15%,88%)] rounded-sm p-3 mb-5">
              <ExternalLink size={13} className="text-[#635BFF] flex-shrink-0" />
              <span>
                You'll be redirected to Stripe's secure hosted checkout page to
                complete payment.
              </span>
            </div>

            <form onSubmit={handleInitiateStripe}>
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-[#635BFF] hover:bg-[#5249E0] text-white font-sans text-xs tracking-[0.15em] uppercase py-3.5 rounded-sm transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CreditCard size={13} />
                {isProcessing
                  ? "Opening Stripe Checkout…"
                  : `Pay $${totalAmount.toLocaleString()} with Stripe →`}
              </button>
            </form>

            <p className="text-[11px] text-[hsl(30,8%,55%)] text-center mt-4 font-serif italic leading-relaxed">
              Protected by 256-bit TLS encryption and Stripe payment
              infrastructure.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
