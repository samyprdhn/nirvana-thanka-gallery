import React, { useState, useEffect, useRef } from "react";
import { BackgroundMandala } from "@/components/BackgroundMandala";
import { artworks } from "@/lib/data";
import { Search, User, ShoppingBag, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  const [cartCount, setCartCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filters
  const [medium, setMedium] = useState("All Mediums");
  const [size, setSize] = useState("All Sizes");
  const [price, setPrice] = useState("All Prices");
  const [activeTag, setActiveTag] = useState("All Art");

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const filteredArtworks = artworks.filter(art => {
    if (searchQuery && !art.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    
    if (medium !== "All Mediums" && art.medium !== medium) return false;
    if (size !== "All Sizes" && art.size !== size) return false;
    if (price !== "All Prices") {
      if (price === "Under $500" && art.priceRange !== "under500") return false;
      if (price === "$500-$2000" && art.priceRange !== "500to2000") return false;
      if (price === "$2000-$5000" && art.priceRange !== "2000to5000") return false;
      if (price === "$5000+" && art.priceRange !== "5000plus") return false;
    }

    if (activeTag !== "All Art") {
      if (activeTag === "New In" && !art.isNew) return false;
      if (activeTag !== "New In" && art.category !== activeTag) return false;
    }

    return true;
  });

  return (
    <div className="min-h-[100dvh] w-full font-sans text-foreground bg-transparent relative flex flex-col">
      <BackgroundMandala />
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-background/90 backdrop-blur-sm border-b border-border z-40 transition-shadow duration-300 flex items-center justify-between px-6">
        <div className="flex-1"></div>
        <div className="flex-1 flex justify-center">
          <h1 className="font-serif tracking-[0.2em] text-[22px] uppercase">Nirvana Thanka</h1>
        </div>
        <div className="flex-1 flex justify-end gap-5 items-center">
          <button onClick={() => setSearchOpen(true)} data-testid="button-search" className="hover:text-primary transition-colors">
            <Search size={20} strokeWidth={1.5} />
          </button>
          <button data-testid="button-user" className="hover:text-primary transition-colors">
            <User size={20} strokeWidth={1.5} />
          </button>
          <button data-testid="button-cart" className="relative hover:text-primary transition-colors">
            <ShoppingBag size={20} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="fixed top-0 left-0 right-0 h-24 bg-background z-50 border-b border-border flex items-center px-6"
          >
            <Search size={24} className="text-muted-foreground mr-4" />
            <input 
              ref={searchInputRef}
              type="text" 
              placeholder="Search by title..." 
              className="flex-1 bg-transparent border-none outline-none text-xl font-serif"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
            <button onClick={() => { setSearchOpen(false); setSearchQuery(""); }} data-testid="button-close-search">
              <X size={24} className="text-muted-foreground hover:text-foreground" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 pt-16 flex flex-col">
        {/* Hero Strip */}
        <section className="py-12 flex flex-col items-center justify-center px-6">
          <p className="font-serif italic text-lg text-muted-foreground mb-8">Sacred Art for the Modern Collector</p>
          <div className="w-16 h-px bg-border"></div>
        </section>

        {/* Filter Bar */}
        <section className="sticky top-16 z-30 bg-background/95 backdrop-blur py-4 border-b border-border px-6 md:px-12 flex flex-col gap-4">
          <div className="flex flex-wrap gap-4 text-sm">
            <select 
              value={medium} 
              onChange={e => setMedium(e.target.value)}
              className="bg-transparent border border-border rounded-md px-3 py-1.5 outline-none focus:ring-1 focus:ring-primary"
              data-testid="select-medium"
            >
              <option>All Mediums</option>
              <option>Mineral Pigment on Cotton</option>
              <option>Gold Leaf on Silk</option>
              <option>Acrylic on Canvas</option>
              <option>Hand-embroidered Silk</option>
            </select>
            <select 
              value={size} 
              onChange={e => setSize(e.target.value)}
              className="bg-transparent border border-border rounded-md px-3 py-1.5 outline-none focus:ring-1 focus:ring-primary"
              data-testid="select-size"
            >
              <option>All Sizes</option>
              <option>Small</option>
              <option>Medium</option>
              <option>Large</option>
              <option>Extra Large</option>
            </select>
            <select 
              value={price} 
              onChange={e => setPrice(e.target.value)}
              className="bg-transparent border border-border rounded-md px-3 py-1.5 outline-none focus:ring-1 focus:ring-primary"
              data-testid="select-price"
            >
              <option>All Prices</option>
              <option>Under $500</option>
              <option>$500-$2000</option>
              <option>$2000-$5000</option>
              <option>$5000+</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {["All Art", "Mandalas", "Deities", "Wheel of Life", "Buddha", "Green Tara", "Avalokiteshvara", "New In"].map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                data-testid={`button-tag-${tag.replace(/\s+/g, '-').toLowerCase()}`}
                className={`px-4 py-1.5 rounded-full text-xs transition-colors duration-200 ${
                  activeTag === tag 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted text-foreground hover:bg-border"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="px-6 md:px-12 py-12 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 gap-y-12">
            <AnimatePresence>
              {filteredArtworks.map((art, index) => (
                <motion.div
                  key={art.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="group flex flex-col gap-3 cursor-pointer"
                  data-testid={`card-artwork-${art.id}`}
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-muted rounded-sm flex-shrink-0">
                    <img 
                      src={art.imageUrl} 
                      alt={art.title} 
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                    
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setCartCount(c => c + 1);
                        }}
                        className="w-[80%] bg-background/90 text-foreground py-2.5 text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-colors backdrop-blur rounded-sm"
                        data-testid={`button-add-to-cart-${art.id}`}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-serif text-[15px] leading-tight">{art.title}</h3>
                      {art.isNew && (
                        <span className="bg-primary/10 text-primary text-[10px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap">
                          New In
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-muted-foreground italic">{art.artist}, {art.monastery}</p>
                    <p className="text-[14px] font-medium mt-1">{art.price}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {filteredArtworks.length === 0 && (
              <div className="col-span-full py-24 flex flex-col items-center justify-center text-center">
                <p className="font-serif text-xl text-muted-foreground mb-2">No artworks found</p>
                <p className="text-sm text-muted-foreground/70">Please try adjusting your filters</p>
                <button 
                  onClick={() => {
                    setMedium("All Mediums");
                    setSize("All Sizes");
                    setPrice("All Prices");
                    setActiveTag("All Art");
                    setSearchQuery("");
                  }}
                  className="mt-6 text-primary hover:underline text-sm"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border mt-auto">
        <div className="px-6 md:px-12 py-16 grid grid-cols-1 md:grid-cols-3 gap-12 text-sm">
          <div className="flex flex-col gap-4">
            <h4 className="font-serif font-semibold text-base mb-2">About Nirvana Thanka</h4>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Our Story</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">The Monasteries</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Art of Thangka</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Journal</a>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="font-serif font-semibold text-base mb-2">Collections</h4>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Masterworks</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">New Arrivals</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Commission an Art</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Exhibitions</a>
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="font-serif font-semibold text-base mb-2">Customer Care</h4>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Contact Us</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Shipping & Returns</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Care Instructions</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors">Authenticity Guarantee</a>
          </div>
        </div>
        <div className="border-t border-border py-6 flex justify-center">
          <p className="text-xs text-muted-foreground">© 2026 Nirvana Thanka. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}