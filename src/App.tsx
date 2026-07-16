import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Crown, Calendar, Compass, ArrowDown, Play, 
  MapPin, Clock, Volume2, Moon, Sun, HelpCircle, X
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Slideshow from "./components/Slideshow";
import SuiteGrid from "./components/SuiteGrid";
import Receptionist from "./components/Receptionist";
import AIAgent from "./components/AIAgent";
import BookingModal from "./components/BookingModal";
import LoginScreen from "./components/LoginScreen";
import SettingsModal from "./components/SettingsModal";
import RoomAccessModal from "./components/RoomAccessModal";
import DiningMenu from "./components/DiningMenu";
import SuiteDetailModal from "./components/SuiteDetailModal";
import ReceptionistActions from "./components/ReceptionistActions";
import SpaBookingModal from "./components/SpaBookingModal";

import { suites, slides } from "./data";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("Butki");
  const [profileImage, setProfileImage] = useState<string>("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeSuiteId, setActiveSuiteId] = useState<string | undefined>(undefined);
  const [selectedSuiteDetailId, setSelectedSuiteDetailId] = useState<string | undefined>(undefined);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [startWithVoice, setStartWithVoice] = useState(false);
  
  const handleOpenConcierge = (withVoice = false) => {
    setStartWithVoice(withVoice);
    setIsConciergeOpen(true);
  };

  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingPreSelectedId, setBookingPreSelectedId] = useState<string | undefined>(undefined);
  const [bookingPreCheckIn, setBookingPreCheckIn] = useState<string | undefined>(undefined);
  const [bookingPreCheckOut, setBookingPreCheckOut] = useState<string | undefined>(undefined);
  const [bookingPrePhone, setBookingPrePhone] = useState<string | undefined>(undefined);
  const [bookingPreAge, setBookingPreAge] = useState<string | undefined>(undefined);
  const [bookingPreAlternateIdType, setBookingPreAlternateIdType] = useState<string | undefined>(undefined);
  const [bookingPreAlternateIdNumber, setBookingPreAlternateIdNumber] = useState<string | undefined>(undefined);
  const [isVirtualTourOpen, setIsVirtualTourOpen] = useState(false);
  const [ambientSound, setAmbientSound] = useState(false);
  const [isLightTheme, setIsLightTheme] = useState(() => localStorage.getItem("isLightTheme") === "true"); // Luxurious theme mode support

  useEffect(() => {
    localStorage.setItem("isLightTheme", isLightTheme ? "true" : "false");
  }, [isLightTheme]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Control sidebar collapse & main content padding
  const [isRoomAccessOpen, setIsRoomAccessOpen] = useState(false);
  const [isDiningMenuOpen, setIsDiningMenuOpen] = useState(false);
  const [isSpaBookingOpen, setIsSpaBookingOpen] = useState(false);
  const [footerModalType, setFooterModalType] = useState<"terms" | "privacy" | "press" | "contact" | undefined>(undefined);
  
  const [accessedRoom, setAccessedRoom] = useState<{ roomNumber: string; suiteName: string; guestName: string; checkIn?: string; checkOut?: string } | null>(null);
  const [isAIAgentOpen, setIsAIAgentOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  // Time for local status bar calculated dynamically in IST (Indian Standard Time)
  const [currentTimeString, setCurrentTimeString] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const timeStr = new Date().toLocaleTimeString("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
      setCurrentTimeString(timeStr);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync accessed room according to logged in user identity to prevent data bleed
  useEffect(() => {
    const key = userName ? `accessed_room_${userName.trim().toLowerCase()}` : "accessed_room_guest";
    const stored = localStorage.getItem(key);
    try {
      if (stored) {
        const parsed = JSON.parse(stored);
        const todayStr = new Date().toISOString().split("T")[0];
        const checkOutStr = parsed.checkOut || "";
        
        // Also check if marked as checkedOut in database
        let isDbCheckedOut = false;
        try {
          const dbJson = localStorage.getItem("elite_room_db");
          if (dbJson) {
            const db = JSON.parse(dbJson);
            const dbRecord = db.find((r: any) => r.roomNumber === parsed.roomNumber);
            if (dbRecord && dbRecord.checkedOut) {
              isDbCheckedOut = true;
            }
          }
        } catch (e) {
          console.error(e);
        }

        if (parsed.checkedOut || isDbCheckedOut || (checkOutStr && todayStr > checkOutStr)) {
          localStorage.removeItem(key);
          setAccessedRoom(null);
        } else {
          setAccessedRoom(parsed);
        }
      } else {
        setAccessedRoom(null);
      }
    } catch {
      setAccessedRoom(null);
    }
  }, [userName, isLoggedIn]);

  const handleLogout = () => {
    setIsLogoutConfirmOpen(true);
  };

  const executeLogout = () => {
    setIsLoggedIn(false);
    setUserName("");
    setProfileImage("");
    setAccessedRoom(null);
    setIsAIAgentOpen(false);
    setIsLogoutConfirmOpen(false);
  };

  const handleSelectSuite = (suiteId: string) => {
    setActiveSuiteId(suiteId);
    setSelectedSuiteDetailId(suiteId);
  };

  const handleOpenBooking = (
    suiteId?: string,
    checkIn?: string,
    checkOut?: string,
    phone?: string,
    age?: string,
    alternateIdType?: string,
    alternateIdNumber?: string
  ) => {
    setBookingPreSelectedId(suiteId);
    setBookingPreCheckIn(checkIn);
    setBookingPreCheckOut(checkOut);
    setBookingPrePhone(phone);
    setBookingPreAge(age);
    setBookingPreAlternateIdType(alternateIdType);
    setBookingPreAlternateIdNumber(alternateIdNumber);
    setIsBookingOpen(true);
  };

  const handleNavigateToSection = (sectionId: string) => {
    if (sectionId === "suites") return;
    
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    } else if (sectionId === "concierge") {
      setIsConciergeOpen(true);
    } else if (sectionId === "reservations") {
      handleOpenBooking();
    }
  };

  return (
    <div className={`min-h-screen flex overflow-x-hidden relative font-sans antialiased selection:bg-[#dfba4a]/30 selection:text-[#dfba4a] transition-colors duration-500 ${
      isLightTheme ? "bg-[#fbf9f6] text-[#2c2925]" : "bg-[#0d0d0d] text-[#e5e2e1]"
    }`}>
      
      {/* 1. Left Responsive & Retrievable Navigation Sidebar */}
      <Sidebar 
        suites={suites}
        activeSuiteId={activeSuiteId}
        onSelectSuite={handleSelectSuite}
        onOpenConcierge={() => setIsConciergeOpen(true)}
        onOpenBooking={handleOpenBooking}
        onNavigateToSection={handleNavigateToSection}
        isLightTheme={isLightTheme}
        isOpen={isSidebarOpen}
        onToggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
        userName={userName}
        profileImage={profileImage}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenRoomAccess={() => setIsRoomAccessOpen(true)}
        accessedRoom={accessedRoom}
        onOpenAIAgent={() => setIsAIAgentOpen(true)}
        onOpenSpa={() => setIsSpaBookingOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Area - dynamically padded on desktop depending on sidebar width */}
      <main className={`flex-1 min-w-0 transition-all duration-300 ${isSidebarOpen ? "md:pl-[280px]" : "md:pl-0"}`}>
        
        {/* Sticky Translucent Header Bar */}
        <header className={`sticky top-0 z-45 border-b backdrop-blur-md px-6 py-4 flex items-center justify-between transition-all duration-500 ${
          isLightTheme 
            ? "bg-[#fbf9f6]/80 border-[#786c5f]/15" 
            : "bg-[#0d0d0d]/80 border-[#99907c]/10"
        }`}>
          <div className="flex items-center space-x-6">
            {/* Logo */}
            <span 
              className={`font-serif text-lg tracking-[0.2em] font-bold ${
                isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
              }`}
            >
              THE ELITE
            </span>
            
            {/* Quick Links */}
            <nav className={`hidden lg:flex items-center space-x-6 text-[10px] font-mono tracking-widest uppercase transition-colors ${
              isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
            }`}>
              <button onClick={() => setIsVirtualTourOpen(true)} className={`transition-colors ${isLightTheme ? "hover:text-[#8e6f20]" : "hover:text-white"}`}>The Estate</button>
              <button onClick={() => setIsBookingOpen(true)} className={`transition-colors ${isLightTheme ? "hover:text-[#8e6f20]" : "hover:text-white"}`}>Enclaves</button>
              <button onClick={() => setIsDiningMenuOpen(true)} className={`transition-colors ${isLightTheme ? "hover:text-[#8e6f20]" : "hover:text-white"}`}>Menu</button>
            </nav>
          </div>

          <div className="flex items-center space-x-4">
            {/* Receptionist Header Pill */}
            <button 
              onClick={() => setIsConciergeOpen(true)}
              className={`relative px-4 py-1.5 rounded-full border transition-all text-[10px] font-mono tracking-widest uppercase flex items-center space-x-2 ${
                isLightTheme 
                  ? "bg-[#8e6f20]/5 border-[#8e6f20]/30 hover:border-[#8e6f20] text-[#8e6f20] hover:bg-[#8e6f20]/10" 
                  : "bg-[#f2ca50]/5 border-[#f2ca50]/30 hover:border-[#f2ca50] text-[#f2ca50] hover:bg-[#f2ca50]/10"
              }`}
            >
              <Crown size={11} className="shrink-0" />
              <span>Reception Desk</span>
            </button>

            {/* Luxurious Theme Toggle */}
            <button 
              onClick={() => setIsLightTheme(!isLightTheme)}
              className={`relative h-6 w-12 rounded-full p-0.5 transition-colors duration-300 border ${
                isLightTheme 
                  ? "bg-[#f4efe9] border-[#786c5f]/30" 
                  : "bg-white/5 border-[#99907c]/30"
              }`}
              title={isLightTheme ? "Switch to Obsidian Noir" : "Switch to Alabaster Blanc"}
              aria-label="Toggle theme"
            >
              <motion.div 
                layout 
                className={`w-4 h-4 rounded-full flex items-center justify-center ${
                  isLightTheme ? "bg-[#8e6f20]" : "bg-[#f2ca50]"
                }`}
                animate={{ x: isLightTheme ? 20 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                {isLightTheme ? <Moon size={8} className="text-white" /> : <Sun size={8} className="text-black" />}
              </motion.div>
            </button>

            {/* Micro details: UTC / Ambiance toggles */}
            <div className={`hidden sm:flex items-center space-x-3 text-[10px] font-mono border-l pl-4 transition-colors ${
              isLightTheme ? "text-[#786c5f] border-[#786c5f]/20" : "text-[#99907c] border-[#99907c]/20"
            }`}>
              <span className="flex items-center space-x-1">
                <Clock size={10} />
                <span>{currentTimeString} IST</span>
              </span>
              <button 
                onClick={() => setAmbientSound(!ambientSound)}
                className={`p-1 transition-colors ${ambientSound ? isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]" : "text-[#99907c] hover:text-white"}`}
                title="Toggle ambient forest/rain loop"
              >
                <Volume2 size={12} className={ambientSound ? "animate-pulse" : ""} />
              </button>
              <div className={`w-2 h-2 rounded-full ${isLightTheme ? "bg-[#8e6f20]" : "bg-[#f2ca50]"}`} />
            </div>
          </div>
        </header>

        {/* Cinematic FULL SCREEN Viewport Landing Page Hero Section */}
        <section id="estate" className="relative w-full h-[calc(100vh-65px)] min-h-[550px] overflow-hidden flex flex-col justify-between">
          
          {/* Full Screen Cinematic Background Slideshow */}
          <div className="absolute inset-0 z-0">
            <Slideshow 
              slides={slides} 
              onOpenBooking={() => handleOpenBooking()} 
              isLightTheme={isLightTheme}
            />
          </div>

          {/* Overlaid Hero Copy: elegant editorial placement */}
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 pt-16 md:pt-24 flex flex-col justify-between h-full pointer-events-none">
            
            {/* Top Row - Title and Pitch (Left-aligned) */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl space-y-6 pointer-events-auto"
            >
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className={`inline-block border-b pb-1.5 ${
                  isLightTheme ? "border-[#8e6f20]/50" : "border-[#f2ca50]/50"
                }`}
              >
                <span className={`text-[10px] font-mono tracking-[0.2em] uppercase ${
                  isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                }`}>
                  Experience The Future of Sanctuary
                </span>
              </motion.div>
              
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-white leading-[1.1] tracking-tight drop-shadow-md">
                Your <span className={`font-serif italic font-light ${
                  isLightTheme ? "text-[#dfba4a]" : "text-[#f2ca50]"
                }`}>AI-Enhanced</span> Sanctuary Awaits.
              </h1>
              
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-md drop-shadow-sm font-light">
                Merging the timeless art of hospitality with the precision of sentient technology. Every detail anticipated, every desire curated by The Elite's digital heartbeat.
              </p>
              
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={() => handleNavigateToSection("private-enclaves")}
                  className={`py-3.5 px-6 font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono shadow-xl hover:scale-[1.02] active:scale-[0.98] ${
                    isLightTheme
                      ? "bg-[#8e6f20] text-white hover:bg-[#725818] shadow-[#8e6f20]/20"
                      : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37] shadow-[#f2ca50]/5"
                  }`}
                >
                  Explore Enclaves
                </button>
                <button
                  onClick={() => setIsVirtualTourOpen(true)}
                  className={`py-3.5 px-6 bg-black/40 backdrop-blur-md border hover:border-[#dfba4a] hover:text-[#dfba4a] text-white font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono flex items-center space-x-2 hover:scale-[1.02] active:scale-[0.98] ${
                    isLightTheme ? "border-white/30" : "border-[#99907c]/40"
                  }`}
                >
                  <Play size={10} className="fill-current" />
                  <span>Take Virtual Tour</span>
                </button>
              </div>
            </motion.div>

            {/* Bottom Row - Micro hints and Scroll down action */}
            <div className="pb-8 flex justify-between items-end w-full">
              {/* Scroll Trigger Indicator */}
              <button 
                onClick={() => handleNavigateToSection("philosophy")}
                className={`pointer-events-auto font-mono text-[9px] tracking-widest uppercase flex items-center space-x-2.5 transition-colors group ${
                  isLightTheme ? "text-[#786c5f] hover:text-[#8e6f20]" : "text-[#99907c] hover:text-[#f2ca50]"
                }`}
              >
                <ArrowDown size={11} className="animate-bounce" />
                <span>Scroll to discover estate</span>
              </button>
              
              <span className="hidden sm:inline-block font-mono text-[9px] text-[#99907c] tracking-widest uppercase">
                LAT: 47.3769° N • LON: 8.5417° E
              </span>
            </div>

          </div>
        </section>

        {/* Scroll Content on its own */}
        <div id="scroll-content" className="relative z-10 transition-colors duration-500">
          
          {/* Luxury Brand Philosophy Block ("A Legacy Reimagined") */}
          <section id="philosophy" className="max-w-4xl mx-auto text-center py-24 px-6 border-b border-[#99907c]/10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-8"
            >
              <span className={`text-[10px] font-mono tracking-[0.3em] uppercase block ${
                isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
              }`}>
                A Legacy Reimagined
              </span>
              
              <blockquote className={`font-serif text-xl md:text-2xl italic leading-relaxed font-light ${
                isLightTheme ? "text-[#1f1a17]" : "text-[#d0c5af]"
              }`}>
                "The Elite stands at the intersection of heritage and tomorrow. Within these walls, the grandeur of a century-old estate meets an invisible symphony of artificial intelligence—a silent concierge that learns your pulse, your palate, and your preference for the perfect morning light."
              </blockquote>
              
              <div className={`w-12 h-[1px] mx-auto ${
                isLightTheme ? "bg-[#8e6f20]/50" : "bg-[#f2ca50]/50"
              }`} />
              
              <p className={`text-xs max-w-xl mx-auto leading-relaxed ${
                isLightTheme ? "text-[#5c544d]" : "text-[#99907c]"
              }`}>
                Founded in 1924 and reborn in 2026, our mission remains unchanged: to provide a sanctuary that is as intelligent as it is indulgent.
              </p>
            </motion.div>
          </section>

          {/* Enclaves Grid Section */}
          <section id="private-enclaves" className="max-w-7xl mx-auto px-6 md:px-12 py-20">
            <SuiteGrid
              suites={suites}
              onBookSuite={handleOpenBooking}
              activeSuiteId={activeSuiteId}
              onSelectSuite={handleSelectSuite}
              isLightTheme={isLightTheme}
            />
          </section>

          {/* Custom Auxiliary Experiences: Culinary and Wellness Details */}
          <section className="max-w-7xl mx-auto px-6 md:px-12 pb-24">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 overflow-hidden">
              
              {/* Culinary Spot block */}
              <motion.div 
                id="culinary" 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className={`border p-8 flex flex-col justify-between space-y-6 group transition-all duration-300 ${
                  isLightTheme 
                    ? "bg-[#f4efe9] border-[#786c5f]/15 hover:border-[#8e6f20]/40" 
                    : "bg-[#131313] border border-[#99907c]/15 hover:border-[#f2ca50]/40"
                }`}
              >
                <div className="space-y-4">
                  <span className={`text-[9px] font-mono tracking-widest uppercase ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#99907c]"
                  }`}>Cognitive Dining</span>
                  <h3 className={`font-serif text-2xl ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>L'AURA RESTAURANT</h3>
                  <p className={`text-xs leading-relaxed ${
                    isLightTheme ? "text-[#5c544d]" : "text-[#c9c6bf]"
                  }`}>
                    A three-Michelin-starred spatial dining pavilion. Prior to dining, a sub-sensory biometric profile maps your systemic needs, enabling our chefs to curate a bespoke tasting sequence perfectly aligned with your molecular palate.
                  </p>
                </div>
                <div className={`pt-4 border-t flex items-center justify-between text-xs font-mono ${
                  isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/10"
                }`}>
                  <button 
                    onClick={() => setIsDiningMenuOpen(true)}
                    className={`hover:underline tracking-widest uppercase text-[10px] font-bold ${
                      isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                    }`}
                  >
                    Browse Gourmet Menu 🍽️
                  </button>
                  <button 
                    onClick={() => setIsConciergeOpen(true)}
                    className={`hover:underline tracking-widest uppercase text-[10px] ${
                      isLightTheme ? "text-[#5c544d]" : "text-[#99907c]"
                    }`}
                  >
                    Consult AI Butler →
                  </button>
                </div>
              </motion.div>

              {/* Wellness Spot block */}
              <motion.div 
                id="wellness" 
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className={`border p-8 flex flex-col justify-between space-y-6 group transition-all duration-300 ${
                  isLightTheme 
                    ? "bg-[#f4efe9] border-[#786c5f]/15 hover:border-[#8e6f20]/40" 
                    : "bg-[#131313] border border-[#99907c]/15 hover:border-[#f2ca50]/40"
                }`}
              >
                <div className="space-y-4">
                  <span className={`text-[9px] font-mono tracking-widest uppercase ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#99907c]"
                  }`}>Therapeutic Grounding</span>
                  <h3 className={`font-serif text-2xl ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>THE VOLCANIC SPA</h3>
                  <p className={`text-xs leading-relaxed ${
                    isLightTheme ? "text-[#5c544d]" : "text-[#c9c6bf]"
                  }`}>
                    Carved from light-absorbing dark silica and raw obsidian basalt. Features zero-gravity sensory deprivation pods, dynamic hot mud springs, and diaphragmatic sound-vibration chambers tuned to therapeutic frequencies.
                  </p>
                </div>
                <div className={`pt-4 border-t flex items-center justify-between text-xs font-mono ${
                  isLightTheme ? "border-[#786c5f]/15 text-[#8e6f20]" : "border-[#99907c]/10 text-[#f2ca50]"
                }`}>
                  <span>Book premium spa block</span>
                  <button 
                    onClick={() => handleOpenBooking()}
                    className="hover:underline tracking-widest uppercase text-[10px]"
                  >
                    Reserve Suite Add-on →
                  </button>
                </div>
              </motion.div>

            </div>
          </section>

          {/* Footer */}
          <footer className={`border-t py-16 px-6 md:px-12 transition-colors duration-500 ${
            isLightTheme ? "border-[#786c5f]/20 bg-[#f4efe9]" : "border-[#99907c]/20 bg-[#0a0a0a]"
          }`}>
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
              <div className="space-y-3">
                <h2 className={`font-serif text-3xl tracking-[0.15em] font-bold ${
                  isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                }`}>THE ELITE</h2>
                <p className={`text-xs max-w-sm ${
                  isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                }`}>
                  Where heritage meets the precision of tomorrow. An ultra-premium sanctuary for the cognitive elite.
                </p>
              </div>
              
              <div className={`flex flex-wrap gap-x-10 gap-y-4 text-xs font-mono uppercase tracking-wider ${
                isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
              }`}>
                <button onClick={() => setFooterModalType("terms")} className={`transition-colors ${isLightTheme ? "hover:text-[#8e6f20]" : "hover:text-white"}`}>Terms of Service</button>
                <button onClick={() => setFooterModalType("privacy")} className={`transition-colors ${isLightTheme ? "hover:text-[#8e6f20]" : "hover:text-white"}`}>Privacy Policy</button>
                <button onClick={() => setFooterModalType("press")} className={`transition-colors ${isLightTheme ? "hover:text-[#8e6f20]" : "hover:text-white"}`}>Press Kit</button>
                <button onClick={() => setFooterModalType("contact")} className={`transition-colors ${isLightTheme ? "hover:text-[#8e6f20]" : "hover:text-white"}`}>Contact</button>
              </div>
            </div>
            <div className={`max-w-7xl mx-auto border-t mt-10 pt-6 flex flex-col sm:flex-row justify-between text-[10px] font-mono ${
              isLightTheme ? "border-[#786c5f]/15 text-[#786c5f]" : "border-[#99907c]/10 text-[#99907c]"
            }`}>
              <span>© 2026 THE ELITE LUXURY GROUP. ALL RIGHTS RESERVED.</span>
              <span className="mt-2 sm:mt-0">Sovereign Encryption Level 5 Certified</span>
            </div>
          </footer>

        </div>

      </main>

      {/* Floating Action Button (Receptionist Actions with Hover rollout) */}
      <ReceptionistActions
        isLightTheme={isLightTheme}
        userName={userName}
        isLoggedIn={isLoggedIn}
        onOpenConcierge={(withVoice) => handleOpenConcierge(withVoice)}
      />

      {/* 2. Interactive Receptionist Slider Panel */}
      <Receptionist 
        isOpen={isConciergeOpen}
        onClose={() => setIsConciergeOpen(false)}
        userName={userName}
        startWithVoice={startWithVoice}
        onOpenBooking={handleOpenBooking}
      />

      {/* 2b. Interactive In-Room AI Agent Slider Panel */}
      {accessedRoom && (
        <AIAgent 
          isOpen={isAIAgentOpen}
          onClose={() => setIsAIAgentOpen(false)}
          userName={userName}
          roomNumber={accessedRoom.roomNumber}
          suiteName={accessedRoom.suiteName}
          onCheckoutSuccess={() => {
            const currentRoomNo = accessedRoom?.roomNumber;
            setAccessedRoom(null);
            if (userName) {
              localStorage.removeItem(`accessed_room_${userName.trim().toLowerCase()}`);
              
              // Also remove from my_booked_rooms so they can't access it
              try {
                const storedRooms = localStorage.getItem("my_booked_rooms");
                if (storedRooms) {
                  const rooms = JSON.parse(storedRooms);
                  const filtered = rooms.filter((r: string) => r !== currentRoomNo);
                  localStorage.setItem("my_booked_rooms", JSON.stringify(filtered));
                }
              } catch (e) {
                console.error(e);
              }

              // Set checked out flag in elite_room_db
              try {
                const dbJson = localStorage.getItem("elite_room_db");
                if (dbJson && currentRoomNo) {
                  const db = JSON.parse(dbJson);
                  const updated = db.map((b: any) => {
                    if (b.roomNumber === currentRoomNo) {
                      return { ...b, checkedOut: true };
                    }
                    return b;
                  });
                  localStorage.setItem("elite_room_db", JSON.stringify(updated));
                }
              } catch (e) {
                console.error(e);
              }
            }
          }}
        />
      )}

      {/* Sovereign Disconnection Confirmation Dialog */}
      <AnimatePresence>
        {isLogoutConfirmOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLogoutConfirmOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[210]"
            />

            {/* Modal Box */}
            <div className="fixed inset-0 z-[220] flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className={`w-full max-w-md border p-8 shadow-2xl relative text-center space-y-6 ${
                  isLightTheme 
                    ? "bg-[#fbf9f6] border-[#786c5f]/30 text-[#2c2925] shadow-[#786c5f]/15" 
                    : "bg-[#131313] border border-[#99907c]/25 text-[#e5e2e1] shadow-[#000]/70"
                }`}
              >
                {/* Header Icon */}
                <div className="flex justify-center">
                  <div className={`p-4 border rounded-full ${
                    isLightTheme ? "border-[#8e6f20]/25 bg-[#8e6f20]/5 text-[#8e6f20]" : "border-[#f2ca50]/25 bg-[#f2ca50]/5 text-[#f2ca50]"
                  }`}>
                    <Crown size={28} className="animate-pulse" />
                  </div>
                </div>

                {/* Text Content */}
                <div className="space-y-2">
                  <span className={`text-[9px] font-mono tracking-[0.25em] uppercase block ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                  }`}>
                    Security Protocol
                  </span>
                  <h3 className="font-serif text-2xl tracking-wide font-light">
                    TERMINATE SESSION?
                  </h3>
                  <p className={`text-xs leading-relaxed max-w-sm mx-auto font-sans ${
                    isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                  }`}>
                    Are you certain you wish to sign out of your luxury sanctuary ledger? This will temporarily lock all security gateways and revoke your active guest authorizations.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={() => setIsLogoutConfirmOpen(false)}
                    className={`flex-1 py-3 px-4 font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono text-center border ${
                      isLightTheme 
                        ? "bg-[#8e6f20] text-white hover:bg-[#725818] border-transparent" 
                        : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37] border-transparent"
                    }`}
                  >
                    Remain Authorized
                  </button>
                  <button
                    onClick={executeLogout}
                    className={`flex-1 py-3 px-4 font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono text-center border ${
                      isLightTheme 
                        ? "border-[#786c5f]/30 text-[#786c5f] hover:bg-[#786c5f]/5" 
                        : "border-[#99907c]/25 text-[#e5e2e1] hover:bg-white/5"
                    }`}
                  >
                    Log Out Protocol
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* Settings Panel Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isLightTheme={isLightTheme}
        userName={userName}
        profileImage={profileImage}
        onSave={(name, img) => {
          setUserName(name);
          if (img !== undefined) setProfileImage(img);
        }}
      />

      {/* 3. Interactive Luxury Booking Form Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        suites={suites}
        preSelectedSuiteId={bookingPreSelectedId}
        preCheckIn={bookingPreCheckIn}
        preCheckOut={bookingPreCheckOut}
        prePhone={bookingPrePhone}
        preAge={bookingPreAge}
        preAlternateIdType={bookingPreAlternateIdType as any}
        preAlternateIdNumber={bookingPreAlternateIdNumber}
        userName={userName}
        onOpenRoomAccess={() => setIsRoomAccessOpen(true)}
      />

      {/* Room Access Control Modal */}
      <RoomAccessModal
        isOpen={isRoomAccessOpen}
        onClose={() => setIsRoomAccessOpen(false)}
        isLightTheme={isLightTheme}
        userName={userName}
        accessedRoom={accessedRoom}
        onReleaseAccess={() => {
          setAccessedRoom(null);
          const key = userName ? `accessed_room_${userName.trim().toLowerCase()}` : "accessed_room_guest";
          localStorage.removeItem(key);
        }}
        onOpenAIAgent={() => {
          setIsRoomAccessOpen(false);
          setIsAIAgentOpen(true);
        }}
        onAccessSuccess={(record) => {
          setAccessedRoom(record);
          const key = userName ? `accessed_room_${userName.trim().toLowerCase()}` : "accessed_room_guest";
          localStorage.setItem(key, JSON.stringify(record));
          // Auto-open the AI Agent panel as a welcoming gesture
          setTimeout(() => {
            setIsAIAgentOpen(true);
          }, 500);
        }}
      />

      {/* Culinary Dining Menu Modal */}
      <DiningMenu
        isOpen={isDiningMenuOpen}
        onClose={() => setIsDiningMenuOpen(false)}
        isLightTheme={isLightTheme}
      />

      {/* Spa Sanctuary Booking Modal */}
      <SpaBookingModal
        isOpen={isSpaBookingOpen}
        onClose={() => setIsSpaBookingOpen(false)}
        isLightTheme={isLightTheme}
        userName={userName}
      />

      {/* Immersive Full Screen Suite Details View */}
      <AnimatePresence>
        {selectedSuiteDetailId && (
          <SuiteDetailModal
            isOpen={!!selectedSuiteDetailId}
            onClose={() => setSelectedSuiteDetailId(undefined)}
            suite={suites.find((s) => s.id === selectedSuiteDetailId)}
            onBookNow={(suiteId) => {
              setSelectedSuiteDetailId(undefined);
              handleOpenBooking(suiteId);
            }}
            isLightTheme={isLightTheme}
          />
        )}
      </AnimatePresence>

      {/* Fullscreen Security Gateway (Requires Login & CAPTCHA) */}
      <AnimatePresence>
        {!isLoggedIn && (
          <motion.div
            key="login-screen-wrapper"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[200]"
          >
            <LoginScreen 
              onLoginSuccess={(name, img) => {
                setUserName(name);
                setProfileImage(img || "");
                setIsLoggedIn(true);
              }}
              isLightTheme={isLightTheme}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Interactive Virtual Tour Video Modal */}
      <AnimatePresence>
        {isVirtualTourOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsVirtualTourOpen(false)}
              className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-4xl bg-black border border-[#99907c]/30 aspect-video flex flex-col justify-between p-6 shadow-2xl"
              >
                {/* Close Button */}
                <button
                  onClick={() => setIsVirtualTourOpen(false)}
                  className="absolute top-4 right-4 p-2 bg-black/60 border border-[#99907c]/30 text-white hover:text-[#f2ca50] transition-colors z-10"
                >
                  <X size={16} />
                </button>

                {/* Simulated high-end video background or luxury drone visual loops */}
                <div className="absolute inset-0 z-0">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 z-10" />
                  <iframe 
                    className="w-full h-full object-cover pointer-events-none"
                    src="https://www.youtube.com/embed/5m3Oit8IscU?autoplay=1&mute=1&controls=0&loop=1&playlist=5m3Oit8IscU" 
                    title="L'Obsidienne Virtual Tour"
                    allow="autoplay; encrypted-media"
                  />
                </div>

                <div className="relative z-10 text-left space-y-1">
                  <span className="text-[9px] font-mono tracking-widest text-[#f2ca50] uppercase">Pre-Arrival Cinematic</span>
                  <h4 className="font-serif text-2xl text-white tracking-wide">ESTATE VIRTUAL TOUR</h4>
                </div>

                <div className="relative z-10 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-[#c9c6bf] max-w-md">
                    Experiencing the central courtyard and premium obsidian-carved volcanic enclaves. Fully operational cinematic drone sequences.
                  </p>
                  <button
                    onClick={() => {
                      setIsVirtualTourOpen(false);
                      handleOpenBooking();
                    }}
                    className="py-2.5 px-6 bg-[#f2ca50] hover:bg-[#d4af37] text-[#3c2f00] text-xs font-semibold tracking-widest uppercase transition-all font-mono shrink-0"
                  >
                    Lock Reservations
                  </button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 5. Interactive Footer Links Modal */}
      <AnimatePresence>
        {footerModalType && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFooterModalType(undefined)}
            className="fixed inset-0 bg-black/85 backdrop-blur-md z-[200] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative w-full max-w-2xl border p-8 shadow-2xl overflow-y-auto max-h-[85vh] ${
                isLightTheme 
                  ? "bg-[#fbf9f6] border-[#786c5f]/30 text-[#2c2925]" 
                  : "bg-[#0d0d0d] border-[#99907c]/30 text-[#e5e2e1]"
              }`}
            >
              {/* Close Button */}
              <button
                onClick={() => setFooterModalType(undefined)}
                className={`absolute top-4 right-4 p-2 transition-colors border ${
                  isLightTheme 
                    ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#786c5f] hover:text-[#8e6f20] hover:border-[#8e6f20]" 
                    : "bg-black/40 border-white/10 text-[#99907c] hover:text-[#f2ca50] hover:border-[#f2ca50]"
                }`}
              >
                <X size={16} />
              </button>

              {/* Modal Content depending on type */}
              {footerModalType === "terms" && (
                <div className="space-y-6 text-left">
                  <div className={`space-y-2 border-b pb-4 ${isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/15"}`}>
                    <span className={`text-[10px] font-mono tracking-widest uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>Sovereign Guidelines</span>
                    <h2 className={`font-serif text-3xl tracking-wide uppercase ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>Terms of Service</h2>
                  </div>
                  <div className={`space-y-4 text-xs leading-relaxed font-sans ${isLightTheme ? "text-[#5c544d]" : "text-[#c9c6bf]"}`}>
                    <p>
                      Welcome to <strong className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}>The Elite</strong>, an ultra-exclusive architectural sanctuary. By selecting a reservation or utilizing our premises, you agree to comply with the highest tenets of tranquility, security, and discretion.
                    </p>
                    <div className="space-y-4 mt-6">
                      <div className="space-y-1">
                        <h4 className={`font-mono text-[11px] font-bold uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>1. Identity & Sovereignty</h4>
                        <p>The Elite operates as a private retreat under strict access guidelines. Guests are guaranteed comprehensive cognitive sovereignty and complete physical and technological seclusion during their stay.</p>
                      </div>
                      <div className="space-y-1">
                        <h4 className={`font-mono text-[11px] font-bold uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>2. Absolute Discretion</h4>
                        <p>All details of residency, customized culinary menus, and automated settings are treated with grade-5 sovereign military encryption. No details of any guest&apos;s stay may be shared with external third parties or press outlets without written charter.</p>
                      </div>
                      <div className="space-y-1">
                        <h4 className={`font-mono text-[11px] font-bold uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>3. Tech Protocol</h4>
                        <p>Our integrated in-suite AI agent and spatial sound networks are running on local sandboxed nodes. Reverse-engineering, local packet inspection, or disabling safety triggers is strictly forbidden.</p>
                      </div>
                      <div className="space-y-1">
                        <h4 className={`font-mono text-[11px] font-bold uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>4. Quietude Standard</h4>
                        <p>Acoustic and vibrational serenity is paramount. Excessive disturbance or unauthorized external visitors is grounds for immediate termination of access keys and confidential helicopter extraction.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {footerModalType === "privacy" && (
                <div className="space-y-6 text-left">
                  <div className={`space-y-2 border-b pb-4 ${isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/15"}`}>
                    <span className={`text-[10px] font-mono tracking-widest uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>Information Integrity</span>
                    <h2 className={`font-serif text-3xl tracking-wide uppercase ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>Privacy Policy</h2>
                  </div>
                  <div className={`space-y-4 text-xs leading-relaxed font-sans ${isLightTheme ? "text-[#5c544d]" : "text-[#c9c6bf]"}`}>
                    <p>
                      At <strong className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}>The Elite</strong>, your privacy is not merely protected — it is hardwired into the architecture. We adhere to a strict Zero-Telemetry Standard across all systems.
                    </p>
                    <div className="space-y-4 mt-6">
                      <div className="space-y-1">
                        <h4 className={`font-mono text-[11px] font-bold uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>1. Zero-Log Infrastructure</h4>
                        <p>We do not store biometric records, in-room AI conversations, or customized sound profile queries. The in-room agent initializes freshly with each guest key, and is securely wiped upon checkout.</p>
                      </div>
                      <div className="space-y-1">
                        <h4 className={`font-mono text-[11px] font-bold uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>2. Basalt Vaulting</h4>
                        <p>Any registered identities, preferences, and payment receipts are saved in decentralized hardware ledger vaults buried deep in the volcanic basalt layers beneath our vineyard estate. This data remains entirely offline.</p>
                      </div>
                      <div className="space-y-1">
                        <h4 className={`font-mono text-[11px] font-bold uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>3. Smart-Device Isolation</h4>
                        <p>All microphone grids, camera systems, and spatial gesture nodes are governed by dedicated analog hardware switches. Turning off these hardware toggle switches guarantees an absolute physical disconnect from all local systems.</p>
                      </div>
                      <div className="space-y-1">
                        <h4 className={`font-mono text-[11px] font-bold uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>4. Immunity to Outside Audits</h4>
                        <p>The Elite Luxury Group operates in sovereign special economic enclaves, completely isolating guest details from cross-border commercial databases or digital profiling systems.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {footerModalType === "press" && (
                <div className="space-y-6 text-left">
                  <div className={`space-y-2 border-b pb-4 ${isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/15"}`}>
                    <span className={`text-[10px] font-mono tracking-widest uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>Media Resources</span>
                    <h2 className={`font-serif text-3xl tracking-wide uppercase ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>Press Kit</h2>
                  </div>
                  <div className={`space-y-4 text-xs leading-relaxed font-sans ${isLightTheme ? "text-[#5c544d]" : "text-[#c9c6bf]"}`}>
                    <p>
                      The Elite represents a new standard of architecture: a sanctuary built of monolithic basalt, hand-selected cedar, and raw volcanic sand, fully synchronized with neural-balancing audio networks.
                    </p>
                    <div className={`border p-4 space-y-3 rounded-lg mt-4 ${isLightTheme ? "border-[#786c5f]/15 bg-[#786c5f]/5" : "border-white/10 bg-white/5"}`}>
                      <span className={`text-[10px] font-mono uppercase font-bold ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>Approved Public Materials</span>
                      <ul className="list-disc pl-4 space-y-2 text-[11px]">
                        <li><strong>High-Res Visual Portfolio:</strong> 1.2 GB of fully authorized interior photographs showing the Alabaster and Obsidian design details.</li>
                        <li><strong>Architectural Masterplan:</strong> PDF detailing the acoustic and electromagnetic isolation structure.</li>
                        <li><strong>Spatial Sound Synthesis:</strong> Engineering whitepaper regarding the localized therapeutic sound-vibrational chambers.</li>
                      </ul>
                    </div>
                    <p className="mt-4">
                      All journalistic inquiries, custom photo shoots, and interview scheduling with the design architect must be submitted via sovereign encrypted electronic mail to <span className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}>media@the-elite.luxury</span>.
                    </p>
                  </div>
                </div>
              )}

              {footerModalType === "contact" && (
                <div className="space-y-6 text-left">
                  <div className={`space-y-2 border-b pb-4 ${isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/15"}`}>
                    <span className={`text-[10px] font-mono tracking-widest uppercase ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>Sovereign Lines</span>
                    <h2 className={`font-serif text-3xl tracking-wide uppercase ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>Contact Concierge</h2>
                  </div>
                  <div className={`space-y-4 text-xs leading-relaxed font-sans ${isLightTheme ? "text-[#5c544d]" : "text-[#c9c6bf]"}`}>
                    <p>
                      Our centralized dispatch desks are active 24 hours a day, 365 days a year. Connect securely using the authorized channels below:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                      <div className={`p-4 border rounded-lg ${isLightTheme ? "border-[#786c5f]/15 bg-[#786c5f]/5" : "border-white/10 bg-white/5"}`}>
                        <span className={`text-[9px] font-mono uppercase tracking-wider block ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>Secure Voice Dispatch</span>
                        <span className={`text-sm font-serif block mt-1 ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>+1 (800) ELITE-01</span>
                      </div>
                      <div className={`p-4 border rounded-lg ${isLightTheme ? "border-[#786c5f]/15 bg-[#786c5f]/5" : "border-white/10 bg-white/5"}`}>
                        <span className={`text-[9px] font-mono uppercase tracking-wider block ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>Sovereign Electronic Mail</span>
                        <span className={`text-sm font-serif block mt-1 ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>curator@the-elite.luxury</span>
                      </div>
                      <div className={`p-4 border rounded-lg col-span-1 md:col-span-2 ${isLightTheme ? "border-[#786c5f]/15 bg-[#786c5f]/5" : "border-white/10 bg-white/5"}`}>
                        <span className={`text-[9px] font-mono uppercase tracking-wider block ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>Primary Coordinates & Helipad</span>
                        <span className={`text-sm font-mono block mt-1 ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>37°46&apos;30&quot; N, 122°25&apos;15&quot; W (Private Estate Helipad 4)</span>
                      </div>
                    </div>
                    <div className={`mt-6 p-4 border rounded-lg text-center ${isLightTheme ? "border-[#786c5f]/15 bg-[#786c5f]/5" : "border-white/10 bg-white/5"}`}>
                      <p className="text-[11px]">
                        Looking for instant service? Select the interactive <strong className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}>Reception Desk</strong> crown button on the bottom right of your portal interface to connect to our real-time host.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden ambient player if toggled */}
      {ambientSound && (
        <iframe 
          className="hidden"
          src="https://www.youtube.com/embed/n_L9HIsI6u4?autoplay=1&mute=0&loop=1&playlist=n_L9HIsI6u4" 
          allow="autoplay"
        />
      )}

    </div>
  );
}
