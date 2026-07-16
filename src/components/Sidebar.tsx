import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Crown, Calendar, Key, Sparkles, Settings, 
  ChevronLeft, ChevronRight, User, LogOut
} from "lucide-react";
import { Suite } from "../types";

interface SidebarProps {
  suites: Suite[];
  activeSuiteId: string | undefined;
  onSelectSuite: (suiteId: string) => void;
  onOpenConcierge: () => void;
  onOpenBooking: (suiteId?: string) => void;
  onNavigateToSection: (sectionId: string) => void;
  isLightTheme: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  userName: string;
  profileImage: string;
  onOpenSettings: () => void;
  onOpenRoomAccess: () => void;
  accessedRoom: { 
    roomNumber: string; 
    suiteName: string; 
    guestName: string; 
    checkIn?: string; 
    checkOut?: string; 
  } | null;
  onOpenAIAgent: () => void;
  onOpenSpa: () => void;
  onLogout?: () => void;
}

export default function Sidebar({
  suites,
  activeSuiteId,
  onSelectSuite,
  onOpenConcierge,
  onOpenBooking,
  onNavigateToSection,
  isLightTheme,
  isOpen,
  onToggleOpen,
  userName,
  profileImage,
  onOpenSettings,
  onOpenRoomAccess,
  accessedRoom,
  onOpenAIAgent,
  onOpenSpa,
  onLogout,
}: SidebarProps) {

  const [hasGoldPass, setHasGoldPass] = React.useState(false);
  const [hasElitePass, setHasElitePass] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);

  const retractTimerRef = React.useRef<any>(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (retractTimerRef.current) {
      clearTimeout(retractTimerRef.current);
      retractTimerRef.current = null;
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (isOpen) {
      if (retractTimerRef.current) {
        clearTimeout(retractTimerRef.current);
      }
      retractTimerRef.current = setTimeout(() => {
        onToggleOpen();
      }, 3500); // Retract after 3.5 seconds of no use (unhovered)
    }
  };

  React.useEffect(() => {
    const handleScroll = () => {
      // Retract/close sidebar if page is scrolled down and navbar is not currently hovered/in use
      if (window.scrollY > 50 && isOpen && !isHovered) {
        onToggleOpen();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isOpen, isHovered, onToggleOpen]);

  React.useEffect(() => {
    return () => {
      if (retractTimerRef.current) {
        clearTimeout(retractTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    const checkPasses = () => {
      const goldKey = userName ? `has_gold_pass_${userName.trim().toLowerCase()}` : "has_gold_pass";
      const eliteKey = userName ? `has_elite_pass_${userName.trim().toLowerCase()}` : "has_elite_pass";
      setHasGoldPass(localStorage.getItem(goldKey) === "true");
      setHasElitePass(localStorage.getItem(eliteKey) === "true");
    };
    checkPasses();
    const interval = setInterval(checkPasses, 1000);
    return () => clearInterval(interval);
  }, [userName]);

  const sidebarBg = isLightTheme
    ? "bg-[#faf8f5] border-[#786c5f]/15 text-[#2c2925]"
    : "bg-[#0a0a0a] border-[#99907c]/10 text-[#e5e2e1]";

  const hoverClass = isLightTheme
    ? "hover:bg-[#8e6f20]/5 hover:text-[#8e6f20]"
    : "hover:bg-[#f2ca50]/5 hover:text-[#f2ca50]";

  const textGold = isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]";
  const borderGold = isLightTheme ? "border-[#8e6f20]/30" : "border-[#f2ca50]/30";
  const bgGold = isLightTheme ? "bg-[#8e6f20]" : "bg-[#f2ca50]";

  return (
    <>
      {/* Mobile Menu Toggle Button (Sticky on Mobile screens when sidebar is closed) */}
      <button
        onClick={onToggleOpen}
        className={`md:hidden fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-2xl transition-all duration-300 border ${
          isLightTheme 
            ? "bg-[#faf8f5] border-[#786c5f]/30 text-[#8e6f20]" 
            : "bg-[#0d0d0d] border-[#99907c]/30 text-[#f2ca50]"
        }`}
        aria-label="Toggle Sidebar"
      >
        {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
      </button>

      {/* Desktop Toggle Button (Left Rail Edge - Positioned lower than vertical center) */}
      <button
        onClick={onToggleOpen}
        className={`hidden md:flex fixed top-[91%] -translate-y-1/2 z-50 p-1.5 rounded-r-lg border-y border-r transition-all duration-300 ${
          isLightTheme 
            ? "bg-[#faf8f5] border-[#786c5f]/20 text-[#8e6f20]" 
            : "bg-[#0d0d0d] border-[#99907c]/20 text-[#f2ca50]"
        }`}
        style={{ left: isOpen ? "280px" : "0px" }}
        aria-label="Toggle Navigation"
      >
        {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </button>

      {/* Backdrop for Mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onToggleOpen}
            className="md:hidden fixed inset-0 bg-black z-40"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <motion.aside
        initial={false}
        animate={{
          x: isOpen ? 0 : -280,
          width: isOpen ? 280 : 0,
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        transition={{ type: "spring", stiffness: 350, damping: 35 }}
        className={`fixed top-0 bottom-0 left-0 z-45 flex flex-col border-r h-screen overflow-y-auto scrollbar-thin transition-colors duration-500 select-none ${sidebarBg} ${
          !isOpen && "md:border-r-0 md:w-0"
        }`}
        style={{ width: 280 }}
      >
        {/* Brand / Logo Header */}
        <div className={`p-6 border-b flex items-center justify-between ${
          isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/10"
        }`}>
          <div className="flex flex-col">
            <span className={`font-serif text-xl tracking-[0.15em] font-bold ${textGold}`}>
              THE ELITE
            </span>
            <span className={`text-[8px] font-mono tracking-[0.2em] uppercase mt-0.5 ${
              isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
            }`}>
              Bespoke Sanctuary
            </span>
          </div>
        </div>

        {/* Guest Session Card */}
        <div className={`p-6 border-b flex items-center space-x-3.5 ${
          isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/10"
        }`}>
          {profileImage ? (
            <img 
              src={profileImage} 
              alt={userName} 
              className={`w-10 h-10 rounded-full object-cover border ${
                isLightTheme ? "border-[#8e6f20]/40" : "border-[#f2ca50]/40"
              }`}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className={`w-10 h-10 rounded-full flex items-center justify-center border text-xs font-serif font-semibold uppercase ${
              isLightTheme 
                ? "bg-[#8e6f20]/10 border-[#8e6f20]/30 text-[#8e6f20]" 
                : "bg-[#f2ca50]/10 border-[#f2ca50]/30 text-[#f2ca50]"
            }`}>
              {userName ? userName.trim().charAt(0) : <User size={14} />}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-serif text-xs tracking-wide truncate font-semibold">
              {userName}
            </h4>
            <span className={`text-[9px] font-mono uppercase tracking-wider block mt-0.5 ${
              isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
            }`}>
              {hasElitePass 
                ? "Obsidian Sovereign Resident" 
                : hasGoldPass 
                ? "Gilded Sovereign Resident" 
                : "Distinguished Resident"}
            </span>
          </div>
          <div className="flex items-center space-x-1 shrink-0">
            <button 
              onClick={onOpenSettings}
              className={`p-1.5 rounded-full transition-all ${
                isLightTheme ? "hover:bg-[#8e6f20]/5 text-[#786c5f] hover:text-[#8e6f20]" : "hover:bg-[#f2ca50]/5 text-[#99907c] hover:text-[#f2ca50]"
              }`}
              title="Account Preferences"
            >
              <Settings size={13} />
            </button>
            {onLogout && (
              <button 
                onClick={onLogout}
                className={`p-1.5 rounded-full transition-all ${
                  isLightTheme ? "hover:bg-red-500/5 text-[#786c5f] hover:text-red-600" : "hover:bg-red-500/10 text-[#99907c] hover:text-red-400"
                }`}
                title="Log Out Protocol"
              >
                <LogOut size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Section */}
        <div className="p-6 flex-1 space-y-7">
          {/* Luxury Services */}
          <div className="space-y-2">
            <span className={`text-[9px] font-mono tracking-widest uppercase block ${
              isLightTheme ? "text-[#786c5f]/65" : "text-[#99907c]/65"
            }`}>
              Orchestrations
            </span>
            <div className="space-y-1">
              {/* Reception Desk */}
              <button
                onClick={() => {
                  onOpenConcierge();
                  if (window.innerWidth < 768) onToggleOpen();
                }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-[11px] font-mono tracking-widest uppercase transition-all duration-300 ${hoverClass} hover:translate-x-1 hover:pl-4`}
              >
                <Crown size={14} className="shrink-0" />
                <span>Concierge Chat</span>
              </button>

              {/* Bookings */}
              <button
                onClick={() => {
                  onOpenBooking();
                  if (window.innerWidth < 768) onToggleOpen();
                }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-[11px] font-mono tracking-widest uppercase transition-all duration-300 ${hoverClass} hover:translate-x-1 hover:pl-4`}
              >
                <Calendar size={14} className="shrink-0" />
                <span>Reserve Suite</span>
              </button>
            </div>
          </div>

          {/* Enclave Access (If checked-in/accessed room) */}
          {accessedRoom ? (
            <div className="space-y-2 pt-2">
              <span className={`text-[9px] font-mono tracking-widest uppercase block ${
                isLightTheme ? "text-[#786c5f]/65" : "text-[#99907c]/65"
              }`}>
                Active Enclave
              </span>
              <div className={`p-4 rounded-lg border flex flex-col space-y-3.5 transition-all duration-500 ${
                isLightTheme 
                  ? "bg-[#8e6f20]/5 border-[#8e6f20]/25" 
                  : "bg-[#f2ca50]/5 border-[#f2ca50]/20"
              }`}>
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <span className={`text-[8px] font-mono tracking-wider uppercase block ${textGold}`}>
                      {accessedRoom.suiteName}
                    </span>
                    <h5 className="font-serif text-sm font-semibold truncate mt-0.5">
                      Room {accessedRoom.roomNumber}
                    </h5>
                  </div>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                    isLightTheme ? "bg-[#8e6f20]/10 text-[#8e6f20]" : "bg-[#f2ca50]/10 text-[#f2ca50]"
                  }`}>
                    <Key size={12} className="animate-pulse" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      onOpenRoomAccess();
                      if (window.innerWidth < 768) onToggleOpen();
                    }}
                    className={`py-2 px-2.5 rounded border text-[9px] font-mono uppercase tracking-widest text-center transition-all ${
                      isLightTheme 
                        ? "border-[#8e6f20]/40 text-[#8e6f20] hover:bg-[#8e6f20] hover:text-white" 
                        : "border-[#f2ca50]/40 text-[#f2ca50] hover:bg-[#f2ca50] hover:text-black"
                    }`}
                  >
                    Room Key
                  </button>
                  <button
                    onClick={() => {
                      onOpenAIAgent();
                      if (window.innerWidth < 768) onToggleOpen();
                    }}
                    className={`py-2 px-2.5 rounded text-[9px] font-mono uppercase tracking-widest text-center transition-all text-white flex items-center justify-center space-x-1 ${bgGold} hover:opacity-90`}
                  >
                    <Sparkles size={8} />
                    <span>AI Suite</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2 pt-2">
              <span className={`text-[9px] font-mono tracking-widest uppercase block ${
                isLightTheme ? "text-[#786c5f]/65" : "text-[#99907c]/65"
              }`}>
                Active Enclave
              </span>
              <button
                onClick={() => {
                  onOpenRoomAccess();
                  if (window.innerWidth < 768) onToggleOpen();
                }}
                className={`w-full p-4 rounded-lg border border-dashed text-left flex flex-col items-center justify-center space-y-1.5 transition-all ${
                  isLightTheme 
                    ? "border-[#786c5f]/30 hover:border-[#8e6f20]/70 text-[#786c5f]/80 hover:text-[#8e6f20]/90 bg-black/[0.01]" 
                    : "border-[#99907c]/20 hover:border-[#f2ca50]/40 text-[#99907c]/80 hover:text-[#f2ca50]/90 bg-white/[0.01]"
                }`}
              >
                <Key size={14} className="opacity-80" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-center">
                  Access Your Enclave
                </span>
              </button>
            </div>
          )}

          {/* Quick Enclave Enclaves Scroller (suites) */}
          <div className="space-y-2 pt-1">
            <span className={`text-[9px] font-mono tracking-widest uppercase block ${
              isLightTheme ? "text-[#786c5f]/65" : "text-[#99907c]/65"
            }`}>
              Our Enclaves
            </span>
            <div className="space-y-1">
              {suites.map((suite) => {
                const isActive = activeSuiteId === suite.id;
                return (
                  <button
                    key={suite.id}
                    onClick={() => {
                      onSelectSuite(suite.id);
                      if (window.innerWidth < 768) onToggleOpen();
                    }}
                    className={`w-full text-left px-3 py-2 rounded text-[11px] font-sans transition-all duration-300 flex items-center justify-between hover:translate-x-1 hover:pl-4 ${
                      isActive 
                        ? isLightTheme
                          ? "bg-[#8e6f20]/10 text-[#8e6f20] font-medium"
                          : "bg-[#f2ca50]/10 text-[#f2ca50] font-medium"
                        : hoverClass
                    }`}
                  >
                    <span className="truncate pr-1">{suite.name}</span>
                    <span className={`text-[8px] font-mono opacity-80 shrink-0 ${isActive ? textGold : ""}`}>
                      ${suite.price}/n
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className={`p-4 border-t text-center ${
          isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/10"
        }`}>
          <span className={`text-[8px] font-mono tracking-widest uppercase block opacity-60 ${
            isLightTheme ? "text-[#2c2925]" : "text-[#e5e2e1]"
          }`}>
            The Elite Enclave © 2026
          </span>
        </div>
      </motion.aside>
    </>
  );
}
