import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Utensils, Check, Loader2, Sparkles, AlertCircle } from "lucide-react";

interface DiningMenuProps {
  isOpen: boolean;
  onClose: () => void;
  isLightTheme?: boolean;
}

interface MenuItem {
  id: string;
  name: string;
  category: "starters" | "mains" | "desserts" | "elixirs";
  description: string;
  price: number;
  dietary?: string[];
  image: string;
}

const MENU_ITEMS: MenuItem[] = [
  // Starters
  {
    id: "fries",
    name: "Caviar & Truffle Pommes Frites",
    category: "starters",
    description: "Triple-cooked organic russet potatoes, hand-shaved Perigord black truffle, Oscietra caviar dusting, 24k gold leaf flakes.",
    price: 35,
    dietary: ["Gluten-Free"],
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=600"
  },
  {
    id: "burrata",
    name: "Heritage Burrata & Fig",
    category: "starters",
    description: "Creamy pugliese burrata, compressed black mission figs, aged white balsamic reduction, toasted wild pine nuts, micro-basil.",
    price: 28,
    dietary: ["Vegetarian", "Gluten-Free"],
    image: "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?q=80&w=600"
  },
  {
    id: "blinis",
    name: "Imperial Oscietra Caviar Blinis",
    category: "starters",
    description: "Three warm house-pressed buckwheat blinis, organic crème fraîche, chives, chopped farm egg yolk, topped with pristine caviar.",
    price: 65,
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=600"
  },
  // Mains
  {
    id: "burger",
    name: "Elite Signature Wagyu Burger",
    category: "mains",
    description: "A5 Miyazaki Wagyu beef patty, black truffle aioli, melted aged Gruyère, caramelized shallot jam, toasted artisan brioche bun.",
    price: 48,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600"
  },
  {
    id: "club",
    name: "Classic In-Room Club Imperial",
    category: "mains",
    description: "Slow-roasted organic turkey breast, cured Culatello ham, heirloom beefsteak tomatoes, ripe avocado, farm egg yolk emulsion, toasted sourdough.",
    price: 32,
    image: "https://images.unsplash.com/photo-1567234669003-dce7a7a88821?q=80&w=600"
  },
  {
    id: "steak",
    name: "Dry-Aged Ribeye Steak",
    category: "mains",
    description: "45-day dry-aged USDA Prime ribeye, roasted bone marrow reduction, charred heirloom broccolini, confit garlic head.",
    price: 58,
    dietary: ["Gluten-Free"],
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600"
  },
  {
    id: "salmon",
    name: "Atlantic Salmon & Sorrel",
    category: "mains",
    description: "Pan-roasted wild salmon, organic wild rice blend, French sorrel emulsion, salted sea kelp crisp, micro-greens.",
    price: 45,
    dietary: ["Gluten-Free"],
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=600"
  },
  // Desserts
  {
    id: "souffle",
    name: "Obsidian Noir Dark Chocolate Soufflé",
    category: "desserts",
    description: "72% Single-origin Madagascar chocolate, warm liquid center, Madagascar vanilla bean gelato, premium gold dusting.",
    price: 24,
    dietary: ["Vegetarian"],
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=600"
  },
  {
    id: "gelato",
    name: "Madagascar Vanilla Bean Gelato Trio",
    category: "desserts",
    description: "Slow-churned luxury organic vanilla bean gelato served with a basket of warm lavender-infused almond tuiles.",
    price: 18,
    dietary: ["Vegetarian"],
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?q=80&w=600"
  },
  // Elixirs
  {
    id: "domperignon",
    name: "Dom Pérignon Vintage Champagne (Glass)",
    category: "elixirs",
    description: "The ultimate prestige cuvée. Pristine notes of brioche, stone fruit, and mineral chalk. Served chilled in Saint-Louis crystal.",
    price: 55,
    dietary: ["Vegan"],
    image: "https://images.unsplash.com/photo-1594487767123-d67fed87dd95?q=80&w=600"
  },
  {
    id: "oldfashioned",
    name: "The Elite Smoked Old Fashioned",
    category: "elixirs",
    description: "20-year aged single barrel bourbon, organic sugar cane, custom bitters blend, smoked tableside with dry cherry wood chips.",
    price: 24,
    dietary: ["Vegan"],
    image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=600"
  }
];

export default function DiningMenu({
  isOpen,
  onClose,
  isLightTheme = false,
}: DiningMenuProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | "starters" | "mains" | "desserts" | "elixirs">("all");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [roomNumber, setRoomNumber] = useState("");
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  const filteredItems = activeCategory === "all"
    ? MENU_ITEMS
    : MENU_ITEMS.filter((item) => item.category === activeCategory);

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNumber.trim()) {
      setOrderError("Please specify your suite or room number.");
      return;
    }
    if (!selectedItem) return;

    setIsOrdering(true);
    setOrderError(null);

    // Luxury culinary dispatch simulation
    setTimeout(() => {
      setIsOrdering(false);
      setOrderSuccess(true);
    }, 1500);
  };

  const handleResetOrder = () => {
    setOrderSuccess(false);
    setSelectedItem(null);
    setRoomNumber("");
    setOrderError(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-150"
          />

          {/* Luxury Culinary Panel Container */}
          <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 overflow-y-auto font-sans select-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={`relative w-full max-w-2xl border p-6 md:p-8 shadow-2xl overflow-hidden ${
                isLightTheme 
                  ? "bg-[#fbf9f6] border-[#786c5f]/25 text-[#2c2925] shadow-[#786c5f]/15" 
                  : "bg-[#0d0d0d] border-[#99907c]/20 text-[#e5e2e1] shadow-black/80"
              }`}
            >
              {/* Golden accent line decoration */}
              <div className={`absolute top-0 left-0 right-0 h-[2px] ${
                isLightTheme ? "bg-gradient-to-r from-transparent via-[#8e6f20] to-transparent" : "bg-gradient-to-r from-transparent via-[#f2ca50] to-transparent"
              }`} />

              {/* Close Button */}
              <button
                onClick={onClose}
                className={`absolute top-5 right-5 p-1.5 border transition-all hover:scale-105 ${
                  isLightTheme 
                    ? "border-[#786c5f]/20 hover:border-[#8e6f20] text-[#786c5f] hover:text-[#8e6f20]" 
                    : "border-[#99907c]/20 hover:border-[#f2ca50] text-[#99907c] hover:text-[#f2ca50]"
                }`}
                title="Dismiss Menu"
              >
                <X size={15} />
              </button>

              {/* Icon & Title */}
              <div className="text-center space-y-2 mb-6">
                <div className="flex justify-center">
                  <div className={`p-3 border rounded-full ${
                    isLightTheme 
                      ? "border-[#8e6f20]/30 text-[#8e6f20] bg-[#f4efe9]" 
                      : "border-[#f2ca50]/30 text-[#f2ca50] bg-white/5"
                  }`}>
                    <Utensils size={22} className="animate-pulse" />
                  </div>
                </div>
                <div>
                  <span className={`text-[9px] font-mono tracking-[0.25em] uppercase ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                  }`}>
                    THE ELITE GASTRONOMY
                  </span>
                  <h2 className={`font-serif text-2xl tracking-wide font-light ${
                    isLightTheme ? "text-[#1f1a17]" : "text-white"
                  }`}>
                    L'AURA IN-ROOM DINING MENU
                  </h2>
                </div>
              </div>

              {/* Tab Categories */}
              <div className="flex flex-wrap gap-2 justify-center border-b pb-4 mb-6 text-[10px] font-mono uppercase tracking-widest border-white/5">
                {(["all", "starters", "mains", "desserts", "elixirs"] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setActiveCategory(cat); setSelectedItem(null); }}
                    className={`px-3 py-1.5 border transition-all ${
                      activeCategory === cat
                        ? isLightTheme
                          ? "bg-[#8e6f20] border-[#8e6f20] text-white"
                          : "bg-[#f2ca50] border-[#f2ca50] text-black font-bold"
                        : isLightTheme
                          ? "border-[#786c5f]/20 text-[#5c544d] hover:border-[#8e6f20]"
                          : "border-[#99907c]/20 text-[#99907c] hover:border-[#f2ca50]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Content area */}
              <div className="max-h-[380px] overflow-y-auto pr-1 space-y-4">
                <AnimatePresence mode="wait">
                  {!selectedItem ? (
                    <motion.div
                      key="menu-list"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4"
                    >
                      {filteredItems.map((item) => (
                        <div
                          key={item.id}
                          className={`p-4 border transition-all flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between ${
                            isLightTheme 
                              ? "bg-[#f4efe9]/40 border-[#786c5f]/15 hover:border-[#8e6f20]/40" 
                              : "bg-[#131313]/50 border border-[#99907c]/10 hover:border-[#f2ca50]/20"
                          }`}
                        >
                          <div className="flex gap-4 items-start sm:items-center">
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 object-cover border border-[#99907c]/20"
                            />
                            <div className="space-y-1 text-left">
                              <div className="flex items-center space-x-2">
                                <h4 className={`text-sm font-semibold ${isLightTheme ? "text-black" : "text-white"}`}>{item.name}</h4>
                                {item.dietary?.map((diet) => (
                                  <span
                                    key={diet}
                                    className="text-[8px] font-mono px-1 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold uppercase"
                                  >
                                    {diet}
                                  </span>
                                ))}
                              </div>
                              <p className={`text-[11px] leading-relaxed max-w-sm ${isLightTheme ? "text-[#5c544d]" : "text-[#99907c]"}`}>
                                {item.description}
                              </p>
                            </div>
                          </div>
                          <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-dashed border-white/5">
                            <span className={`font-serif text-lg font-bold tracking-wide ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>
                              ${item.price}
                            </span>
                            <button
                              onClick={() => setSelectedItem(item)}
                              className={`mt-2 py-1.5 px-3 text-[9px] font-mono tracking-widest uppercase transition-all ${
                                isLightTheme
                                  ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                                  : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                              }`}
                            >
                              Order to Suite
                            </button>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="order-form"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className={`p-6 border ${
                        isLightTheme ? "bg-[#f4efe9] border-[#8e6f20]/20" : "bg-[#131313] border border-white/5"
                      }`}
                    >
                      {!orderSuccess ? (
                        <form onSubmit={handleOrderSubmit} className="space-y-4 text-left">
                          <div className="flex items-center space-x-4 border-b pb-4 border-dashed border-white/10">
                            <img
                              src={selectedItem.image}
                              alt={selectedItem.name}
                              referrerPolicy="no-referrer"
                              className="w-20 h-20 object-cover border border-[#99907c]/20"
                            />
                            <div className="space-y-1">
                              <span className="text-[9px] font-mono tracking-widest text-[#99907c] uppercase">Selected Sanctuary Dish</span>
                              <h3 className={`font-serif text-xl ${isLightTheme ? "text-black" : "text-white"}`}>{selectedItem.name}</h3>
                              <span className={`font-serif font-bold text-lg ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>${selectedItem.price}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className={`block text-[10px] font-mono uppercase tracking-wider ${isLightTheme ? "text-[#5c544d]" : "text-[#99907c]"}`}>
                              Suite / Room Number
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g., 101, 202, 303"
                              value={roomNumber}
                              onChange={(e) => setRoomNumber(e.target.value)}
                              disabled={isOrdering}
                              className={`w-full bg-transparent border-b text-sm py-1.5 outline-none transition-all ${
                                isLightTheme 
                                  ? "border-[#786c5f]/30 focus:border-[#8e6f20] text-black" 
                                  : "border-[#99907c]/30 focus:border-[#f2ca50] text-white"
                              }`}
                            />
                          </div>

                          {orderError && (
                            <div className="flex items-center space-x-2 text-rose-500 text-[10px] font-mono">
                              <AlertCircle size={12} />
                              <span>{orderError}</span>
                            </div>
                          )}

                          <div className="pt-4 flex space-x-3">
                            <button
                              type="button"
                              onClick={() => setSelectedItem(null)}
                              disabled={isOrdering}
                              className={`flex-1 py-2.5 border text-[10px] font-mono tracking-widest uppercase transition-all ${
                                isLightTheme
                                  ? "border-[#786c5f]/30 hover:border-[#8e6f20] text-[#786c5f]"
                                  : "border-[#99907c]/30 hover:border-white text-[#99907c]"
                              }`}
                            >
                              Back to Menu
                            </button>
                            <button
                              type="submit"
                              disabled={isOrdering}
                              className={`flex-1 py-2.5 text-[10px] font-mono tracking-widest uppercase transition-all flex items-center justify-center space-x-2 ${
                                isOrdering
                                  ? "bg-white/5 text-[#99907c] cursor-not-allowed border border-white/10"
                                  : isLightTheme
                                    ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                                    : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                              }`}
                            >
                              {isOrdering ? (
                                <>
                                  <Loader2 size={13} className="animate-spin" />
                                  <span>TRANSMITTING ORDER...</span>
                                </>
                              ) : (
                                <span>CONFIRM SUITE DISPATCH</span>
                              )}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="text-center space-y-4 py-4">
                          <div className="flex justify-center">
                            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-400">
                              <Check size={24} className="animate-bounce" />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] font-mono tracking-widest uppercase text-emerald-400 font-bold block">
                              Order Received & Dispatched
                            </span>
                            <h3 className="font-serif text-xl text-white tracking-wide">
                              CHEF PREPARING DISH
                            </h3>
                            <p className="text-xs text-[#99907c] max-w-md mx-auto pt-2">
                              Your order of <span className="text-[#f2ca50] font-semibold">{selectedItem.name}</span> has been routed to the L'Aura Culinary Station. Delivery to Suite {roomNumber} is estimated in 20-25 minutes.
                            </p>
                          </div>
                          <div className="pt-4">
                            <button
                              onClick={handleResetOrder}
                              className={`py-2.5 px-6 border text-[10px] font-mono tracking-widest uppercase transition-all ${
                                isLightTheme
                                  ? "border-[#8e6f20] text-[#8e6f20] hover:bg-[#8e6f20]/5"
                                  : "border-[#f2ca50] text-[#f2ca50] hover:bg-[#f2ca50]/5"
                              }`}
                            >
                              Back to Menu
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Luxury Footer watermark */}
              <div className={`mt-6 pt-4 border-t text-center text-[8px] font-mono tracking-widest uppercase ${
                isLightTheme ? "border-[#786c5f]/15 text-[#786c5f]" : "border-[#99907c]/10 text-[#99907c]"
              }`}>
                THE ELITE GASTRONOMY STATION SECURE DIRECTIVE
              </div>

            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
