import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { X, User, Package } from "lucide-react";

export const AccountModal: React.FC = () => {
  const {
    user,
    loading,
    isAccountModalOpen,
    setIsAccountModalOpen,
    setIsOrdersModalOpen,
    register,
    login,
    logout,
  } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAccountModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === "signup") {
        if (!name || !email || !password) { setError("All fields are required."); setIsSubmitting(false); return; }
        const res = await register(email, password, name);
        if (!res.success) setError(res.error || "Failed to create account.");
        else setIsAccountModalOpen(false);
      } else {
        if (!email || !password) { setError("Email and password are required."); setIsSubmitting(false); return; }
        const res = await login(email, password);
        if (!res.success) setError(res.error || "Failed to sign in.");
        else setIsAccountModalOpen(false);
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls = "w-full bg-white border border-[hsl(36,15%,85%)] rounded-sm px-4 py-2.5 text-sm text-[hsl(30,10%,12%)] placeholder-[hsl(30,8%,65%)] focus:outline-none focus:border-[hsl(36,55%,38%)] focus:ring-1 focus:ring-[hsl(36,55%,38%)/0.2] transition-all font-sans";
  const labelCls = "block text-[10px] uppercase tracking-[0.18em] text-[hsl(30,8%,48%)] mb-1.5 font-sans";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[2px] p-4 overflow-y-auto animate-fade-in"
      onClick={() => setIsAccountModalOpen(false)}
    >
      <div
        className="bg-[hsl(36,20%,98%)] border border-[hsl(36,15%,88%)] rounded-sm max-w-sm w-full p-7 shadow-xl relative animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={() => setIsAccountModalOpen(false)}
          className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center text-[hsl(30,8%,48%)] hover:text-[hsl(30,10%,12%)] hover:bg-[hsl(36,10%,93%)] rounded-sm transition-all"
        >
          <X size={15} />
        </button>

        {user ? (
          /* ── LOGGED IN STATE ── */
          <div className="text-center py-2">
            <div className="w-12 h-12 rounded-full bg-[hsl(36,30%,90%)] border border-[hsl(36,15%,82%)] flex items-center justify-center mx-auto mb-4">
              <User size={20} className="text-[hsl(36,55%,38%)]" />
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[hsl(36,55%,38%)] mb-1 font-sans">Art Collector</div>
            <h3 className="font-serif text-xl font-semibold text-[hsl(30,10%,12%)] mb-0.5">{user.name}</h3>
            <p className="text-xs text-[hsl(30,8%,48%)] mb-6">{user.email}</p>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => { setIsAccountModalOpen(false); setIsOrdersModalOpen(true); }}
                className="w-full flex items-center justify-center gap-2 bg-[hsl(30,10%,12%)] hover:bg-[hsl(30,10%,20%)] text-white font-sans text-xs tracking-[0.15em] uppercase py-3 rounded-sm transition-all"
              >
                <Package size={13} />
                View Order History
              </button>
              <button
                onClick={() => setIsAccountModalOpen(false)}
                className="w-full text-xs text-[hsl(30,8%,48%)] hover:text-[hsl(30,10%,12%)] border border-[hsl(36,15%,88%)] hover:border-[hsl(36,15%,75%)] py-2.5 rounded-sm transition-all font-sans tracking-wide uppercase"
              >
                Return to Gallery
              </button>
              <button
                onClick={logout}
                className="text-[11px] text-[hsl(30,8%,60%)] hover:text-red-500 uppercase tracking-widest mt-1 transition-colors font-sans"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          /* ── AUTH FORM ── */
          <div>
            {/* Header */}
            <div className="mb-6">
              <div className="text-[10px] uppercase tracking-[0.22em] text-[hsl(36,55%,38%)] mb-1.5 font-sans">Nirvana Thanka</div>
              <h3 className="font-serif text-2xl font-semibold text-[hsl(30,10%,12%)]">
                {mode === "signup" ? "Create Your Account" : "Welcome Back"}
              </h3>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[hsl(36,15%,88%)] mb-6">
              {(["signup", "signin"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(null); }}
                  className={`flex-1 pb-2.5 text-[11px] font-sans tracking-[0.15em] uppercase transition-all ${
                    mode === m
                      ? "text-[hsl(30,10%,12%)] border-b-2 border-[hsl(30,10%,12%)] -mb-px"
                      : "text-[hsl(30,8%,55%)] hover:text-[hsl(30,10%,12%)]"
                  }`}
                >
                  {m === "signup" ? "Sign Up" : "Sign In"}
                </button>
              ))}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-sm mb-4 text-center font-sans">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === "signup" && (
                <div>
                  <label className={labelCls}>Full Name</label>
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Tenzing Norgay" className={inputCls} />
                </div>
              )}
              <div>
                <label className={labelCls}>Email Address</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Password</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className={inputCls} />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || loading}
                className="mt-1 w-full bg-[hsl(30,10%,12%)] hover:bg-[hsl(30,10%,22%)] text-white font-sans text-xs tracking-[0.18em] uppercase py-3.5 rounded-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting
                  ? (mode === "signup" ? "Creating Account…" : "Signing In…")
                  : (mode === "signup" ? "Create Account" : "Sign In")}
              </button>
            </form>

            <p className="text-[11px] text-[hsl(30,8%,55%)] text-center mt-5 leading-relaxed font-serif italic">
              By joining, you support authentic Himalayan monastic artists and traditional Thangka preservation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
