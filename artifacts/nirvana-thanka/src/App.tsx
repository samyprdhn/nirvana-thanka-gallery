import React, { useState, useEffect, useRef } from "react";
import { BackgroundMandala, HeroMandala } from "@/components/BackgroundMandala";
import { artworks } from "@/lib/data";
import { Search, User, ShoppingBag, X, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { AccountModal } from "@/components/AccountModal";
import { OrdersModal } from "@/components/OrdersModal";
import { CartDrawer } from "@/components/CartDrawer";

const TAGS = ["All Art", "Mandalas", "Deities", "Wheel of Life", "Buddha", "Green Tara", "Avalokiteshvara", "New In"];
const MEDIUMS = ["All Mediums", "Mineral Pigment on Cotton", "Gold Leaf on Silk", "Acrylic on Canvas", "Hand-embroidered Silk"];
const SIZES = ["All Sizes", "Small", "Medium", "Large", "Extra Large"];
const PRICES = ["All Prices", "Under $500", "$500–$2,000", "$2,000–$5,000", "$5,000+"];

export default function App() {
  const { user, setIsAccountModalOpen } = useAuth();
  const { totalItems, toggleCart, addItem } = useCart();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [medium, setMedium] = useState("All Mediums");
  const [size, setSize] = useState("All Sizes");
  const [price, setPrice] = useState("All Prices");
  const [activeTag, setActiveTag] = useState("All Art");
  const [scrolled, setScrolled] = useState(false);
  const [addedId, setAddedId] = useState<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) searchInputRef.current.focus();
  }, [searchOpen]);

  const filteredArtworks = artworks.filter((art) => {
    if (searchQuery && !art.title.toLowerCase().includes(searchQuery.toLowerCase()) && !art.artist.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (medium !== "All Mediums" && art.medium !== medium) return false;
    if (size !== "All Sizes" && art.size !== size) return false;
    if (price !== "All Prices") {
      if (price === "Under $500" && art.priceRange !== "under500") return false;
      if (price === "$500–$2,000" && art.priceRange !== "500to2000") return false;
      if (price === "$2,000–$5,000" && art.priceRange !== "2000to5000") return false;
      if (price === "$5,000+" && art.priceRange !== "5000plus") return false;
    }
    if (activeTag !== "All Art") {
      if (activeTag === "New In" && !art.isNew) return false;
      if (activeTag !== "New In" && art.category !== activeTag) return false;
    }
    return true;
  });

  const handleAddToCart = async (e: React.MouseEvent, art: typeof artworks[0]) => {
    e.stopPropagation();
    await addItem(art);
    setAddedId(art.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const clearFilters = () => {
    setMedium("All Mediums");
    setSize("All Sizes");
    setPrice("All Prices");
    setActiveTag("All Art");
    setSearchQuery("");
  };

  return (
    <div className="min-h-[100dvh] w-full font-sans text-foreground bg-background relative flex flex-col">
      <BackgroundMandala />

      {/* ── HEADER ── */}
      <header className={`fixed top-0 left-0 right-0 h-14 z-40 flex items-center justify-between px-6 md:px-10 transition-all duration-300 ${scrolled ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm" : "bg-transparent"}`}>
        {/* Left: Nav links (desktop) */}
        <div className="flex-1 hidden md:flex items-center gap-7">
          <a href="#" className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors font-sans">Collections</a>
          <a href="#" className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors font-sans">About</a>
          <a href="#" className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors font-sans">Journal</a>
        </div>

        {/* Center: Logo */}
        <div className="flex-1 flex justify-center">
          <div className="text-center">
            <h1 className="font-serif tracking-[0.28em] text-[18px] md:text-[20px] uppercase text-foreground leading-none">Nirvana Thanka</h1>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex-1 flex justify-end items-center gap-4">
          <button
            onClick={() => setSearchOpen(true)}
            data-testid="button-search"
            className="text-muted-foreground hover:text-foreground transition-colors"
            title="Search"
          >
            <Search size={18} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => setIsAccountModalOpen(true)}
            data-testid="button-user"
            className="relative text-muted-foreground hover:text-foreground transition-colors"
            title={user ? `Account — ${user.name}` : "Sign In"}
          >
            <User size={18} strokeWidth={1.5} />
            {user && (
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500" />
            )}
          </button>
          <button
            onClick={toggleCart}
            data-testid="button-cart"
            className="relative text-muted-foreground hover:text-foreground transition-colors"
            title="Bag"
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-foreground text-background text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-medium font-sans">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ── SEARCH OVERLAY ── */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed top-0 left-0 right-0 z-50 h-14 bg-background border-b border-border flex items-center px-6 md:px-10 shadow-sm"
          >
            <Search size={17} className="text-muted-foreground mr-3 flex-shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search artworks, artists…"
              className="flex-1 bg-transparent border-none outline-none text-base font-serif placeholder-muted-foreground/60"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
            <button
              onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
              data-testid="button-close-search"
              className="text-muted-foreground hover:text-foreground ml-3 transition-colors"
            >
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 pt-14 flex flex-col">
        {/* ── HERO ── */}
        <section className="relative flex items-center justify-center overflow-hidden bg-background" style={{ minHeight: "88vh" }}>

          {/* Subtle radial gradient wash */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(ellipse 70% 60% at 50% 50%, hsl(36 40% 92% / 0.7) 0%, transparent 75%)" }}
          />

          {/* Outermost large pulse ring */}
          <div className="absolute w-[78vmin] h-[78vmin] rounded-full border border-border/30 animate-pulse-ring pointer-events-none" />
          <div className="absolute w-[68vmin] h-[68vmin] rounded-full border border-border/25 animate-pulse-ring pointer-events-none" style={{ animationDelay: "2s" }} />

          {/* Layer 1 — slowest, outermost ring spin */}
          <div className="absolute w-[62vmin] h-[62vmin] animate-spin-slow pointer-events-none opacity-[0.12]">
            <HeroMandala className="w-full h-full text-foreground stroke-current fill-current" />
          </div>

          {/* Layer 2 — medium speed, counter-clockwise, slightly smaller */}
          <div className="absolute w-[52vmin] h-[52vmin] animate-spin-reverse pointer-events-none opacity-[0.18]">
            <HeroMandala className="w-full h-full text-foreground stroke-current fill-current" />
          </div>

          {/* Layer 3 — medium forward, at 22.5° offset */}
          <div className="absolute w-[40vmin] h-[40vmin] animate-spin-medium pointer-events-none opacity-[0.22]" style={{ rotate: "22.5deg" }}>
            <HeroMandala className="w-full h-full text-foreground stroke-current fill-current" />
          </div>

          {/* Layer 4 — fastest, innermost, counter-clockwise */}
          <div className="absolute w-[28vmin] h-[28vmin] animate-spin-rev-medium pointer-events-none opacity-[0.30]">
            <HeroMandala className="w-full h-full text-foreground stroke-current fill-current" />
          </div>

          {/* Center golden dot */}
          <div className="absolute w-3 h-3 rounded-full bg-primary/60 shadow-[0_0_20px_6px_hsl(36,55%,38%,0.15)] pointer-events-none" />

          {/* Hero Text — floats gently above the mandala */}
          <div className="relative z-10 text-center px-6 animate-hero-float select-none">
            <div className="text-[10px] uppercase tracking-[0.42em] text-primary/80 mb-4 font-sans">
              Sacred · Himalayan · Art
            </div>
            <h2 className="font-serif font-semibold leading-[0.95] text-foreground mb-5"
              style={{ fontSize: "clamp(2.4rem, 7vw, 5.2rem)", letterSpacing: "0.04em" }}>
              Nirvana<br />
              <span className="italic font-light">Thanka</span>
            </h2>
            <p className="font-serif italic text-muted-foreground mb-8 text-[15px] md:text-[17px] leading-relaxed">
              Hand-painted masterpieces by consecrated<br className="hidden sm:block" /> Himalayan monastic artists
            </p>
            {/* Divider ornament */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="h-px w-10 bg-border" />
              <div className="w-1.5 h-1.5 rounded-full bg-primary/60" />
              <div className="h-px w-10 bg-border" />
            </div>
            <a
              href="#gallery"
              className="inline-block font-sans text-[11px] uppercase tracking-[0.22em] text-foreground/70 hover:text-foreground border border-border hover:border-foreground/40 px-8 py-3 rounded-sm transition-all duration-300 hover:shadow-sm"
            >
              Explore Collection
            </a>
          </div>
        </section>


        {/* ── VALUE STRIP ── */}
        <section className="border-y border-border bg-secondary/40 py-4 overflow-hidden">
          <div className="flex items-center justify-center gap-8 md:gap-16 flex-wrap px-6 text-[11px] uppercase tracking-[0.18em] text-muted-foreground font-sans">
            {["Monastery Certified", "Authenticated Provenance", "Insured Courier Delivery", "Certificate of Authenticity"].map((t) => (
              <span key={t} className="flex items-center gap-2 whitespace-nowrap">
                <span className="w-1 h-1 rounded-full bg-primary inline-block" />
                {t}
              </span>
            ))}
          </div>
        </section>

        {/* ── FILTER BAR ── */}
        <section id="gallery" className="sticky top-14 z-30 bg-background/96 backdrop-blur-md py-3.5 border-b border-border px-6 md:px-10">
          <div className="flex flex-wrap items-center gap-3">
            {/* Category pills */}
            <div className="flex flex-wrap gap-1.5 mr-auto">
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  data-testid={`button-tag-${tag.replace(/\s+/g, "-").toLowerCase()}`}
                  className={`px-3.5 py-1.5 rounded-sm text-[11px] font-sans tracking-[0.12em] uppercase transition-all duration-200 ${
                    activeTag === tag
                      ? "bg-foreground text-background"
                      : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            {/* Dropdowns */}
            <div className="flex items-center gap-2 flex-wrap">
              {([
                { value: medium, setter: setMedium, options: MEDIUMS, testId: "select-medium" },
                { value: size,   setter: setSize,   options: SIZES,   testId: "select-size"   },
                { value: price,  setter: setPrice,  options: PRICES,  testId: "select-price"  },
              ] as const).map(({ value, setter, options, testId }) => (
                <div key={testId} className="relative">
                  <select
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                    data-testid={testId}
                    className="appearance-none bg-background border border-border rounded-sm pl-3 pr-7 py-1.5 text-[11px] font-sans text-muted-foreground hover:text-foreground focus:outline-none focus:border-foreground/40 transition-colors cursor-pointer tracking-wide uppercase"
                  >
                    {options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                  <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── GALLERY GRID ── */}
        <section className="px-6 md:px-10 py-10 flex-1">
          {/* Results count */}
          <div className="mb-6 flex items-center justify-between">
            <p className="text-[11px] font-sans uppercase tracking-[0.15em] text-muted-foreground">
              {filteredArtworks.length} {filteredArtworks.length === 1 ? "work" : "works"} found
            </p>
            {(medium !== "All Mediums" || size !== "All Sizes" || price !== "All Prices" || activeTag !== "All Art" || searchQuery) && (
              <button onClick={clearFilters} className="text-[11px] font-sans uppercase tracking-[0.15em] text-muted-foreground hover:text-foreground border-b border-muted-foreground/40 hover:border-foreground/60 transition-all">
                Clear filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            <AnimatePresence>
              {filteredArtworks.map((art, index) => (
                <motion.div
                  key={art.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  className="group flex flex-col gap-3 cursor-pointer"
                  data-testid={`card-artwork-${art.id}`}
                >
                  {/* Image */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-secondary rounded-sm">
                    <img
                      src={art.imageUrl}
                      alt={art.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      loading="lazy"
                    />

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-all duration-300" />

                    {/* New In badge */}
                    {art.isNew && (
                      <div className="absolute top-3 left-3">
                        <span className="bg-background/90 backdrop-blur-sm text-[9px] uppercase tracking-[0.2em] px-2.5 py-1 font-sans font-medium text-foreground border border-border/60">
                          New In
                        </span>
                      </div>
                    )}

                    {/* Add to Cart — slides up on hover */}
                    <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <button
                        onClick={(e) => handleAddToCart(e, art)}
                        className={`w-full py-3 text-[11px] uppercase tracking-[0.18em] font-sans transition-all duration-200 backdrop-blur-md flex items-center justify-center gap-2 ${
                          addedId === art.id
                            ? "bg-foreground/90 text-background"
                            : "bg-background/90 hover:bg-foreground/90 text-foreground hover:text-background"
                        }`}
                        data-testid={`button-add-to-cart-${art.id}`}
                      >
                        <ShoppingBag size={12} />
                        {addedId === art.id ? "Added to Bag ✓" : "Add to Bag"}
                      </button>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-[15px] font-semibold text-foreground leading-tight">{art.title}</h3>
                    </div>
                    <p className="text-[12px] text-muted-foreground font-serif italic">{art.artist}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-[12px] text-muted-foreground font-sans">{art.medium}</p>
                      <p className="font-serif text-[14px] font-semibold text-foreground">{art.price}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {filteredArtworks.length === 0 && (
              <div className="col-span-full py-28 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-5">
                  <Search size={18} className="text-muted-foreground" />
                </div>
                <p className="font-serif text-xl text-foreground mb-1.5">No artworks found</p>
                <p className="text-sm text-muted-foreground mb-6 font-sans">Try adjusting your search or clearing the filters.</p>
                <button onClick={clearFilters} className="bg-foreground hover:bg-foreground/85 text-background font-sans text-xs tracking-[0.18em] uppercase py-2.5 px-6 rounded-sm transition-all">
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ── EDITORIAL STRIP ── */}
        <section className="px-6 md:px-10 py-14 bg-secondary/30 border-t border-border">
          <div className="max-w-2xl mx-auto text-center">
            <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-3 font-sans">Our Commitment</div>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold text-foreground mb-4 leading-snug">
              Sacred Art, Preserved for Generations
            </h2>
            <p className="text-[13px] text-muted-foreground font-serif italic leading-relaxed mb-6">
              Every Thangka in our collection is hand-painted using traditional mineral pigments and consecrated according to Buddhist ritual practice. We work directly with monasteries across Nepal, Tibet, and Bhutan to ensure authentic provenance and fair compensation for master artists.
            </p>
            <div className="flex items-center justify-center gap-2">
              <div className="h-px flex-1 max-w-[60px] bg-border" />
              <span className="text-[11px] uppercase tracking-[0.25em] text-muted-foreground font-sans">Est. 2019</span>
              <div className="h-px flex-1 max-w-[60px] bg-border" />
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="border-t border-border bg-background">
          <div className="px-6 md:px-10 py-14 grid grid-cols-1 md:grid-cols-4 gap-10 text-[12px]">
            <div className="md:col-span-1">
              <div className="font-serif text-lg font-semibold text-foreground mb-3 tracking-wide">Nirvana Thanka</div>
              <p className="text-muted-foreground leading-relaxed font-serif italic text-[11px]">
                Sacred Himalayan art for discerning collectors worldwide.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="font-sans text-[10px] uppercase tracking-[0.2em] text-foreground mb-1">Gallery</h4>
              {["Our Story", "The Monasteries", "Art of Thangka", "Commission an Art"].map(l => (
                <a key={l} href="#" className="text-muted-foreground hover:text-foreground transition-colors font-sans">{l}</a>
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="font-sans text-[10px] uppercase tracking-[0.2em] text-foreground mb-1">Collections</h4>
              {["Masterworks", "New Arrivals", "Mandalas", "Deities & Buddhas"].map(l => (
                <a key={l} href="#" className="text-muted-foreground hover:text-foreground transition-colors font-sans">{l}</a>
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="font-sans text-[10px] uppercase tracking-[0.2em] text-foreground mb-1">Care & Support</h4>
              {["Contact Us", "Shipping & Returns", "Care Instructions", "Authenticity Guarantee"].map(l => (
                <a key={l} href="#" className="text-muted-foreground hover:text-foreground transition-colors font-sans">{l}</a>
              ))}
            </div>
          </div>
          <div className="border-t border-border py-5 flex flex-col sm:flex-row items-center justify-between gap-2 px-6 md:px-10">
            <p className="text-[11px] text-muted-foreground font-sans">© 2026 Nirvana Thanka Gallery. All rights reserved.</p>
            <div className="flex items-center gap-4">
              {["Privacy Policy", "Terms of Service"].map(l => (
                <a key={l} href="#" className="text-[11px] text-muted-foreground hover:text-foreground transition-colors font-sans">{l}</a>
              ))}
            </div>
          </div>
        </footer>
      </main>

      {/* ── MODALS & DRAWER ── */}
      <AccountModal />
      <OrdersModal />
      <CartDrawer />
    </div>
  );
}