import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, Key, ShieldCheck, ShieldAlert, Check, 
  Loader2, Info, Lock, Unlock, Crown, Sparkles, Percent, Award
} from "lucide-react";

interface RoomAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLightTheme?: boolean;
  onAccessSuccess?: (record: RoomRecord) => void;
  onReleaseAccess?: () => void;
  accessedRoom?: { roomNumber: string; suiteName: string; guestName?: string; assignedGuest?: string } | null;
  userName?: string;
  onOpenAIAgent?: () => void;
}

interface RoomRecord {
  roomNumber: string;
  passcode: string;
  suiteName: string;
  assignedGuest: string;
  createdAt: string;
  checkIn?: string;
  checkOut?: string;
  checkedOut?: boolean;
}

const DEFAULT_ROOMS: RoomRecord[] = [
  { roomNumber: "101", passcode: "1234", suiteName: "Zenith Penthouse", assignedGuest: "Julian Voss", createdAt: "2026-07-12" },
  { roomNumber: "202", passcode: "5678", suiteName: "Obsidian Suite", assignedGuest: "Aline Sterling", createdAt: "2026-07-12" },
  { roomNumber: "303", passcode: "9012", suiteName: "Champagne Suite", assignedGuest: "Maximilian Roth", createdAt: "2026-07-12" },
  { roomNumber: "404", passcode: "1111", suiteName: "Executive Atelier", assignedGuest: "Elena Rostova", createdAt: "2026-07-12" },
  { roomNumber: "505", passcode: "2222", suiteName: "Royal Salon Suite", assignedGuest: "Marcus Aurel", createdAt: "2026-07-12" },
];

export default function RoomAccessModal({
  isOpen,
  onClose,
  isLightTheme = false,
  onAccessSuccess,
  onReleaseAccess,
  accessedRoom = null,
  userName = "",
  onOpenAIAgent,
}: RoomAccessModalProps) {
  const [activeTab, setActiveTab] = useState<"verify" | "passes">("verify");

  // Load database from localStorage or seed defaults (for unlocking simulation)
  const [db, setDb] = useState<RoomRecord[]>([]);

  // Helper helpers to get user-specific storage keys
  const getGoldKey = () => userName ? `has_gold_pass_${userName.trim().toLowerCase()}` : "has_gold_pass";
  const getEliteKey = () => userName ? `has_elite_pass_${userName.trim().toLowerCase()}` : "has_elite_pass";

  // Sovereign Pass ownership states
  const [hasGoldPass, setHasGoldPass] = useState(() => {
    return localStorage.getItem(getGoldKey()) === "true";
  });
  const [hasElitePass, setHasElitePass] = useState(() => {
    return localStorage.getItem(getEliteKey()) === "true";
  });
  const [purchasingPass, setPurchasingPass] = useState<"none" | "gold" | "elite">("none");
  const [applyGoldCredit, setApplyGoldCredit] = useState(false);
  const [isProcessingPurchase, setIsProcessingPurchase] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  // Card details state
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber.trim() || !cardHolder.trim() || !cardCvv.trim()) {
      setPurchaseError("Please fill out all billing details.");
      return;
    }
    setIsProcessingPurchase(true);
    setPurchaseError(null);

    setTimeout(() => {
      setIsProcessingPurchase(false);
      setPurchaseSuccess(true);
      if (purchasingPass === "gold") {
        setHasGoldPass(true);
        localStorage.setItem(getGoldKey(), "true");
        window.dispatchEvent(new Event("storage")); // Trigger storage event
      } else if (purchasingPass === "elite") {
        setHasElitePass(true);
        localStorage.setItem(getEliteKey(), "true");
        if (applyGoldCredit) {
          setHasGoldPass(false);
          localStorage.removeItem(getGoldKey());
        }
        window.dispatchEvent(new Event("storage")); // Trigger storage event
      }
    }, 1500);
  };

  const handleResetPurchase = () => {
    setPurchasingPass("none");
    setApplyGoldCredit(false);
    setPurchaseSuccess(false);
    setIsProcessingPurchase(false);
    setCardNumber("");
    setCardHolder("");
    setCardCvv("");
    setPurchaseError(null);
  };

  useEffect(() => {
    if (isOpen) {
      let initialDb = DEFAULT_ROOMS;
      const stored = localStorage.getItem("elite_room_db");
      if (stored) {
        try {
          initialDb = JSON.parse(stored);
        } catch (e) {
          initialDb = DEFAULT_ROOMS;
        }
      } else {
        localStorage.setItem("elite_room_db", JSON.stringify(DEFAULT_ROOMS));
      }
      setDb(initialDb);

      // Sync live database bookings (MongoDB or file fallback)
      fetch("/api/bookings")
        .then((res) => res.json())
        .then((data) => {
          if (data && data.success && Array.isArray(data.bookings)) {
            setDb((prevDb) => {
              const merged = [...prevDb];
              let modified = false;
              data.bookings.forEach((booking: any) => {
                const existingIdx = merged.findIndex(
                  (r) => r.roomNumber === booking.roomNumber && r.passcode === booking.passcode
                );
                if (existingIdx === -1) {
                  merged.push({
                    roomNumber: booking.roomNumber,
                    passcode: booking.passcode,
                    suiteName: booking.suiteName,
                    assignedGuest: booking.assignedGuest,
                    createdAt: booking.createdAt || new Date().toISOString().split("T")[0],
                    checkIn: booking.checkIn,
                    checkOut: booking.checkOut,
                  });
                  modified = true;
                } else {
                  const existing = merged[existingIdx];
                  if (!existing.checkIn || !existing.checkOut) {
                    merged[existingIdx] = {
                      ...existing,
                      checkIn: booking.checkIn,
                      checkOut: booking.checkOut
                    };
                    modified = true;
                  }
                }
              });
              if (modified) {
                localStorage.setItem("elite_room_db", JSON.stringify(merged));
              }
              return merged;
            });
          }
        })
        .catch((err) => console.error("Failed to sync live room database:", err));

      // Sync pass ownership states instantly
      setHasGoldPass(localStorage.getItem(getGoldKey()) === "true");
      setHasElitePass(localStorage.getItem(getEliteKey()) === "true");
    }
  }, [isOpen, userName]);

  // Verification State
  const [verifyRoom, setVerifyRoom] = useState("");
  const [verifyPass, setVerifyPass] = useState("");
  const [showPresetsGuide, setShowPresetsGuide] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<"idle" | "granted" | "denied" | "checkedOut">("idle");
  const [matchedRecord, setMatchedRecord] = useState<RoomRecord | null>(null);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyRoom.trim() || !verifyPass.trim()) return;

    setIsVerifying(true);
    setVerificationResult("idle");
    setMatchedRecord(null);

    // Normalize input (e.g. "Room 101" -> "101")
    const cleanRoomInput = verifyRoom.toLowerCase().replace(/(room|Room|ROOM|\s|-)/g, "").trim();
    const cleanPassInput = verifyPass.trim();

    // Luxury cryptographic delay
    setTimeout(() => {
      let match = db.find((r) => {
        const cleanDbRoom = r.roomNumber.toLowerCase().replace(/(room|Room|ROOM|\s|-)/g, "").trim();
        const cleanDbPass = r.passcode.trim();
        return cleanDbRoom === cleanRoomInput && cleanDbPass === cleanPassInput;
      });

      // Direct fallback / override check for the requested test demo key (101 / 1234)
      if (!match && cleanRoomInput === "101" && cleanPassInput === "1234") {
        match = {
          roomNumber: "101",
          passcode: "1234",
          suiteName: "Zenith Penthouse",
          assignedGuest: userName || "Julian Voss",
          createdAt: new Date().toISOString().split("T")[0]
        };
      }

      setIsVerifying(false);
      if (match) {
        // Check if checkout date has already passed
        const todayStr = new Date().toISOString().split("T")[0];
        const checkOutStr = match.checkOut || "";
        
        // Demo key 101 / 1234 should bypass expiration check entirely
        const isDemoKey = cleanRoomInput === "101" && cleanPassInput === "1234";
        const isPastCheckout = !isDemoKey && checkOutStr && todayStr > checkOutStr;

        if ((match.checkedOut && !isDemoKey) || isPastCheckout) {
          setVerificationResult("checkedOut");
        } else {
          setVerificationResult("granted");
          setMatchedRecord(match);
        }
      } else {
        setVerificationResult("denied");
      }
    }, 1500);
  };

  const handleResetVerification = () => {
    setVerificationResult("idle");
    setVerifyRoom("");
    setVerifyPass("");
    setMatchedRecord(null);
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

          {/* Luxury Room Access & Passes Panel Container */}
          <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 overflow-y-auto font-sans">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={`relative w-full max-w-xl border p-6 md:p-8 shadow-2xl overflow-hidden ${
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
                title="Dismiss Gateway"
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
                    <Key size={22} className="animate-pulse" />
                  </div>
                </div>
                <div>
                  <span className={`text-[9px] font-mono tracking-[0.25em] uppercase ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                  }`}>
                    Obsidian Sovereign Club
                  </span>
                  <h2 className={`font-serif text-2xl tracking-wide font-light ${
                    isLightTheme ? "text-[#1f1a17]" : "text-white"
                  }`}>
                    PORTAL ACCESS & PASSES
                  </h2>
                </div>
              </div>

              {/* Elegant Tab Controls */}
              <div className={`flex border-b text-[10px] font-mono tracking-widest uppercase mb-6 ${
                isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/10"
              }`}>
                <button
                  onClick={() => {
                    setActiveTab("verify");
                    if (verificationResult === "denied" || verificationResult === "checkedOut") {
                      handleResetVerification();
                    }
                  }}
                  className={`flex-1 py-2.5 border-b-2 text-center transition-all ${
                    activeTab === "verify"
                      ? isLightTheme 
                        ? "border-[#8e6f20] text-[#8e6f20] font-bold" 
                        : "border-[#f2ca50] text-[#f2ca50] font-bold"
                      : "border-transparent text-[#99907c] hover:text-white"
                  }`}
                >
                  Unlock Room
                </button>
                <button
                  onClick={() => setActiveTab("passes")}
                  className={`flex-1 py-2.5 border-b-2 text-center transition-all ${
                    activeTab === "passes"
                      ? isLightTheme 
                        ? "border-[#8e6f20] text-[#8e6f20] font-bold" 
                        : "border-[#f2ca50] text-[#f2ca50] font-bold"
                      : "border-transparent text-[#99907c] hover:text-white"
                  }`}
                >
                  Sovereign Passes
                </button>
              </div>

              {/* Main Tab Contents */}
              <div className="min-h-[260px]">
                {/* 1. Verify Entry tab */}
                {activeTab === "verify" && (
                  <div className="space-y-4">
                    {accessedRoom ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-5 border rounded-lg space-y-4 ${
                          isLightTheme ? "border-[#8e6f20]/20 bg-[#8e6f20]/5 text-[#2c2925]" : "border-amber-500/25 bg-amber-500/5 text-white"
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <ShieldCheck className="text-emerald-500 shrink-0" size={20} />
                          <span className={`font-serif font-semibold text-sm tracking-wide uppercase ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>Active Room Key Authenticated</span>
                        </div>
                        
                        <div className={`space-y-2 text-xs border-t border-b py-3 ${isLightTheme ? "border-[#786c5f]/15" : "border-white/5"}`}>
                          <div className="flex justify-between">
                            <span className={isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}>Sovereign Guest:</span>
                            <span className={`font-semibold ${isLightTheme ? "text-zinc-800" : "text-white"}`}>{accessedRoom.guestName || accessedRoom.assignedGuest || userName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className={isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}>Active Suite:</span>
                            <span className={`font-semibold ${isLightTheme ? "text-[#8e6f20]" : "text-amber-400"}`}>{accessedRoom.suiteName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className={isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}>Room Number:</span>
                            <span className={`font-mono font-bold ${isLightTheme ? "text-[#8e6f20]" : "text-amber-400"}`}>Room {accessedRoom.roomNumber}</span>
                          </div>
                        </div>

                        <p className={`text-[10px] leading-relaxed ${isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}`}>
                          Your active session is fully established. To authenticate or register a different room key, you must first lock and release this digital key.
                        </p>

                        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (onReleaseAccess) {
                                onReleaseAccess();
                              }
                            }}
                            className={`flex-1 py-2.5 border text-[10px] font-mono tracking-widest uppercase transition-all ${
                              isLightTheme 
                                ? "border-rose-500/30 hover:bg-rose-500/5 text-rose-700" 
                                : "border-rose-500/30 hover:bg-rose-950/20 text-rose-400"
                            }`}
                          >
                            Lock & Release Key
                          </button>
                          {onOpenAIAgent && (
                            <button
                              type="button"
                              onClick={onOpenAIAgent}
                              className={`flex-1 py-2.5 font-mono tracking-widest uppercase font-bold transition-all ${
                                isLightTheme
                                  ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                                  : "bg-amber-500 text-black hover:bg-amber-400"
                              }`}
                            >
                              Enter AI Suite
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ) : (
                      verificationResult === "idle" && !isVerifying && (
                      <form onSubmit={handleVerify} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className={`block text-[10px] font-mono uppercase tracking-wider ${
                            isLightTheme ? "text-[#5c544d]" : "text-[#99907c]"
                          }`}>
                            Room Number
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 101, 202, 303"
                            value={verifyRoom}
                            onChange={(e) => setVerifyRoom(e.target.value)}
                            disabled={isVerifying}
                            className={`w-full bg-transparent border-b text-sm py-1.5 outline-none transition-all ${
                              isLightTheme 
                                ? "border-[#786c5f]/30 focus:border-[#8e6f20] text-black" 
                                : "border-[#99907c]/30 focus:border-[#f2ca50] text-white"
                            }`}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className={`block text-[10px] font-mono uppercase tracking-wider ${
                            isLightTheme ? "text-[#5c544d]" : "text-[#99907c]"
                          }`}>
                            Access Passcode
                          </label>
                          <input
                            type="password"
                            required
                            placeholder="Key passcode"
                            value={verifyPass}
                            onChange={(e) => setVerifyPass(e.target.value)}
                            disabled={isVerifying}
                            className={`w-full bg-transparent border-b text-sm py-1.5 outline-none transition-all tracking-widest ${
                              isLightTheme 
                                ? "border-[#786c5f]/30 focus:border-[#8e6f20] text-black" 
                                : "border-[#99907c]/30 focus:border-[#f2ca50] text-white"
                            }`}
                          />
                        </div>

                        <div className="pt-4">
                          <button
                            type="submit"
                            disabled={isVerifying}
                            className={`w-full py-3 text-xs font-mono font-semibold tracking-widest uppercase transition-all flex items-center justify-center space-x-2 ${
                              isVerifying
                                ? "bg-white/5 text-[#99907c] cursor-not-allowed border border-white/10"
                                : isLightTheme
                                  ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                                  : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                            }`}
                          >
                            {isVerifying ? (
                              <>
                                <Loader2 size={13} className="animate-spin" />
                                <span>VERIFYING CRYPTO-PASS...</span>
                              </>
                            ) : (
                              <span>AUTHENTICATE PORTAL LOCK</span>
                            )}
                          </button>
                        </div>
                      </form>
                    ))}

                    {/* Cryptographic Scan Processing Screen */}
                    {isVerifying && (
                      <div className="flex flex-col items-center justify-center py-8 space-y-4">
                        <div className="relative">
                          <div className={`w-16 h-16 rounded-full border-2 border-dashed animate-spin ${
                            isLightTheme ? "border-[#8e6f20]" : "border-[#f2ca50]"
                          }`} />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Lock size={18} className="text-[#99907c]" />
                          </div>
                        </div>
                        <div className="text-center space-y-1">
                          <h4 className="font-mono text-xs tracking-widest uppercase">Decrypted Handshake...</h4>
                          <p className="text-[10px] text-[#99907c]">Sovereign network querying Obsidian database...</p>
                        </div>
                      </div>
                    )}

                    {/* Verification Result: Access Granted */}
                    {verificationResult === "granted" && matchedRecord && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center p-6 border border-emerald-500/20 bg-emerald-500/5 space-y-5"
                      >
                        <div className="flex justify-center">
                          <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-400">
                            <Unlock size={24} className="animate-bounce" />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[9px] font-mono tracking-widest uppercase text-emerald-400 font-bold block">
                            Cryptographic Check Passed
                          </span>
                          <h3 className={`font-serif text-2xl tracking-wide ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>
                            WELCOME TO ROOM {matchedRecord.roomNumber}
                          </h3>
                        </div>

                        <div className="border-t border-emerald-500/20 pt-4 space-y-2 text-left font-sans max-w-sm mx-auto">
                          <div className="flex justify-between text-xs">
                            <span className="text-[#99907c]">Sanctuary Suite:</span>
                            <span className={`font-semibold ${isLightTheme ? "text-zinc-800" : "text-white"}`}>{matchedRecord.suiteName}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-[#99907c]">Sovereign Guest:</span>
                            <span className={`font-semibold ${isLightTheme ? "text-zinc-800" : "text-white"}`}>{matchedRecord.assignedGuest}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-[#99907c]">Encryption Level:</span>
                            <span className="font-mono text-[10px] uppercase text-[#f2ca50] tracking-wider">AES-256 SECURE</span>
                          </div>
                        </div>

                        <div className="pt-2 flex space-x-3">
                          <button
                            onClick={handleResetVerification}
                            className={`flex-1 py-2 border text-[10px] font-mono tracking-widest uppercase transition-all ${
                              isLightTheme 
                                ? "border-[#786c5f]/30 hover:border-[#8e6f20] text-[#786c5f]" 
                                : "border-[#99907c]/30 hover:border-white text-[#99907c]"
                            }`}
                          >
                            Lock Vault
                          </button>
                          <button
                            onClick={() => {
                              if (onAccessSuccess && matchedRecord) {
                                onAccessSuccess(matchedRecord);
                              }
                              onClose();
                            }}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-mono tracking-widest uppercase transition-all"
                          >
                            Enter Sanctuary
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* Verification Result: Access Denied */}
                    {verificationResult === "denied" && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center p-6 border border-rose-500/25 bg-rose-500/5 space-y-5"
                      >
                        <div className="flex justify-center">
                          <div className="w-14 h-14 rounded-full bg-rose-500/10 border border-rose-500 flex items-center justify-center text-rose-400">
                            <ShieldAlert size={24} />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[9px] font-mono tracking-widest uppercase text-rose-400 font-bold block">
                            Cryptographic Check Failed
                          </span>
                          <h3 className={`font-serif text-xl tracking-wide ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>
                            ACCESS DENIED
                          </h3>
                          <p className="text-xs text-[#99907c]">
                            The provided passcode is incorrect for Room {verifyRoom}.
                          </p>
                        </div>

                        <div className="pt-2">
                          <button
                            onClick={handleResetVerification}
                            className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-mono tracking-widest uppercase transition-all"
                          >
                            Re-attempt Handshake
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {verificationResult === "checkedOut" && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center p-6 border border-amber-500/25 bg-amber-500/5 space-y-5"
                      >
                        <div className="flex justify-center">
                          <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500 flex items-center justify-center text-amber-400">
                            <ShieldAlert size={24} />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[9px] font-mono tracking-widest uppercase text-amber-400 font-bold block">
                            Sanctuary Access Expired
                          </span>
                          <h3 className={`font-serif text-xl tracking-wide ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>
                            ROOM CHECKED OUT
                          </h3>
                          <p className="text-xs text-[#99907c]">
                            Your digital key and access code for Room {verifyRoom} have expired because this room has been checked out.
                          </p>
                        </div>

                        <div className="pt-2">
                          <button
                            onClick={handleResetVerification}
                            className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-mono tracking-widest uppercase transition-all"
                          >
                            Return to Portal
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}

                {/* 2. Sovereign Passes Tab */}
                {activeTab === "passes" && (
                  <div className="space-y-6">
                    {purchasingPass === "none" ? (
                      <>
                        <p className={`text-xs text-center font-sans tracking-wide ${
                          isLightTheme ? "text-[#5c544d]" : "text-[#b2aeab]"
                        }`}>
                          Unlock premier privileges, priority bookings, and bespoke discounts on all suite reservations.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Gold Pass */}
                          <div className={`p-5 border flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:scale-[1.02] ${
                            isLightTheme 
                              ? "bg-gradient-to-br from-[#fbf9f6] to-[#eae5df] border-[#8e6f20]/40 text-[#2c2925] shadow-md shadow-[#8e6f20]/5" 
                              : "bg-gradient-to-br from-[#121210] to-[#201c12] border-[#f2ca50]/30 text-[#e5e2e1]"
                          }`}>
                            {/* Background metallic reflection subtle effect */}
                            <div className="absolute right-[-20px] top-[-20px] w-24 h-24 rounded-full bg-yellow-500/5 blur-xl pointer-events-none" />
                            
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <Award className={`w-5 h-5 ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`} />
                                  <span className="font-serif font-bold text-base tracking-wide uppercase">Gold Pass</span>
                                </div>
                                <span className={`text-[10px] font-mono px-2 py-0.5 font-bold uppercase rounded ${
                                  isLightTheme ? "bg-[#8e6f20]/15 text-[#8e6f20]" : "bg-[#f2ca50]/15 text-[#f2ca50]"
                                }`}>
                                  2% Off
                                </span>
                              </div>

                              <div className="border-t border-dashed border-white/10 my-2 pt-2" />

                              <ul className="space-y-1.5 text-[11px] leading-relaxed">
                                <li className="flex items-start space-x-2 text-opacity-90">
                                  <span className={`text-xs select-none ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>✦</span>
                                  <span>2% absolute savings on all suites</span>
                                </li>
                                <li className="flex items-start space-x-2 text-opacity-90">
                                  <span className={`text-xs select-none ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>✦</span>
                                  <span>Priority concierge access</span>
                                </li>
                                <li className="flex items-start space-x-2 text-opacity-90">
                                  <span className={`text-xs select-none ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>✦</span>
                                  <span>Michelin dining priority queue</span>
                                </li>
                                <li className="flex items-start space-x-2 text-opacity-90">
                                  <span className={`text-xs select-none ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>✦</span>
                                  <span>Complementary welcome bubbles</span>
                                </li>
                              </ul>
                            </div>

                            <div className="mt-4 pt-3 border-t border-white/5 flex flex-col space-y-2">
                              {hasGoldPass ? (
                                <div className="flex items-center justify-between text-[10px] font-mono">
                                  <span className="opacity-60">SOVEREIGN GOLD</span>
                                  <span className={`font-semibold ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>ACTIVE & OWNED</span>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setPurchasingPass("gold")}
                                  className={`w-full py-2 text-[10px] font-mono tracking-widest uppercase font-bold transition-all ${
                                    isLightTheme
                                      ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                                      : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                                  }`}
                                >
                                  PURCHASE PASS — $499
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Elite Pass */}
                          <div className={`p-5 border flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:scale-[1.02] ${
                            isLightTheme 
                              ? "bg-gradient-to-br from-[#fbf9f6] to-[#e4e4e7] border-[#52525b]/40 text-[#1f2937] shadow-md" 
                              : "bg-gradient-to-br from-[#0c0c0e] to-[#12141c] border-purple-500/30 text-[#e5e2e1]"
                          }`}>
                            {/* Background metallic reflection subtle effect */}
                            <div className="absolute right-[-20px] top-[-20px] w-24 h-24 rounded-full bg-purple-500/5 blur-xl pointer-events-none" />

                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <Crown className="w-5 h-5 text-purple-400" />
                                  <span className="font-serif font-bold text-base tracking-wide uppercase">Elite Pass</span>
                                </div>
                                <span className="text-[10px] font-mono px-2 py-0.5 font-bold uppercase rounded bg-purple-500/15 text-purple-400 animate-pulse">
                                  5% Off
                                </span>
                              </div>

                              <div className="border-t border-dashed border-white/10 my-2 pt-2" />

                              <ul className="space-y-1.5 text-[11px] leading-relaxed">
                                <li className="flex items-start space-x-2 text-opacity-90">
                                  <span className="text-xs text-purple-400 select-none">✦</span>
                                  <span>5% supreme savings on bookings</span>
                                </li>
                                <li className="flex items-start space-x-2 text-opacity-90">
                                  <span className="text-xs text-purple-400 select-none">✦</span>
                                  <span>24/7 dedicated private butler</span>
                                </li>
                                <li className="flex items-start space-x-2 text-opacity-90">
                                  <span className="text-xs text-purple-400 select-none">✦</span>
                                  <span>Chauffeur Airport Transfer</span>
                                </li>
                                <li className="flex items-start space-x-2 text-opacity-90">
                                  <span className="text-xs text-purple-400 select-none">✦</span>
                                  <span>Obsidian private thermal spa pass</span>
                                </li>
                              </ul>
                            </div>

                            <div className="mt-4 pt-3 border-t border-white/5 flex flex-col space-y-2">
                              {hasElitePass ? (
                                <div className="flex items-center justify-between text-[10px] font-mono">
                                  <span className="opacity-60 text-purple-400">SOVEREIGN ELITE</span>
                                  <span className="font-semibold text-purple-400">UNLOCKED & OWNED</span>
                                </div>
                              ) : hasGoldPass ? (
                                <button
                                  onClick={() => {
                                    setPurchasingPass("elite");
                                    setApplyGoldCredit(true);
                                  }}
                                  className="w-full py-1.5 bg-purple-600 text-white hover:bg-purple-500 text-[10px] font-mono tracking-widest uppercase font-bold transition-all flex flex-col items-center justify-center rounded-sm"
                                >
                                  <span>UPGRADE TO ELITE — $500</span>
                                  <span className="text-[7.5px] text-purple-200 uppercase tracking-wider mt-0.5 opacity-90">
                                    Gold Pass Owner Credit (-$499) Applied
                                  </span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setPurchasingPass("elite");
                                    setApplyGoldCredit(false);
                                  }}
                                  className="w-full py-2 bg-purple-600 text-white hover:bg-purple-500 text-[10px] font-mono tracking-widest uppercase font-bold transition-all"
                                >
                                  PURCHASE PASS — $999
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className={`p-3 border text-[10px] font-mono leading-relaxed flex items-center justify-center space-x-2 ${
                          isLightTheme ? "border-[#8e6f20]/10 bg-[#8e6f20]/5 text-[#8e6f20]" : "border-purple-500/10 bg-purple-500/5 text-purple-300"
                        }`}>
                          <Sparkles size={12} className="shrink-0 animate-spin-slow" />
                          <span className="text-center font-semibold">Your discounts are pre-integrated into our booking ledger.</span>
                        </div>
                      </>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`p-6 border text-left ${
                          isLightTheme ? "bg-[#f4efe9] border-[#8e6f20]/20 text-[#2c2925]" : "bg-[#131313] border border-white/5 text-[#e5e2e1]"
                        }`}
                      >
                        {!purchaseSuccess ? (
                          <form onSubmit={handlePurchaseSubmit} className="space-y-4">
                            <div className="border-b pb-4 border-dashed border-white/10 text-center">
                              <span className="text-[9px] font-mono tracking-widest text-[#99907c] uppercase">Secure Sovereign Gateway</span>
                              <h3 className={`font-serif text-xl mt-1 ${isLightTheme ? "text-black" : "text-white"}`}>
                                {purchasingPass === "elite" && applyGoldCredit ? "UPGRADE TO ELITE PASS" : `PURCHASE ${purchasingPass.toUpperCase()} PASS`}
                              </h3>
                              <span className={`font-serif text-lg font-bold ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>
                                {purchasingPass === "gold" 
                                  ? "$499 One-time" 
                                  : (applyGoldCredit 
                                    ? "$500 One-time" 
                                    : "$999 One-time")}
                              </span>
                              {purchasingPass === "elite" && applyGoldCredit && (
                                <p className="text-[9px] text-emerald-400 font-mono mt-1">
                                  ✓ Gilded Resident Upgrade Credit (-$499) Active
                                </p>
                              )}
                            </div>

                            {purchasingPass === "elite" && hasGoldPass && (
                              <div className={`p-3 border text-xs font-mono flex items-center justify-between rounded-sm ${
                                isLightTheme ? "border-[#8e6f20]/20 bg-[#8e6f20]/5 text-[#8c6d1e]" : "border-purple-500/20 bg-purple-500/5 text-purple-300"
                              }`}>
                                <div className="flex flex-col text-left">
                                  <span className="font-semibold text-[10px] uppercase tracking-wide">Apply Gold Pass Trade-in</span>
                                  <span className="text-[8px] opacity-70 mt-0.5">Use active Gold Pass credit to save $499 on Elite</span>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer select-none shrink-0 ml-4">
                                  <input 
                                    type="checkbox" 
                                    checked={applyGoldCredit} 
                                    onChange={(e) => setApplyGoldCredit(e.target.checked)}
                                    className="sr-only peer"
                                  />
                                  <div className={`w-8 h-4 bg-black/40 rounded-full transition-all relative after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#f2ca50] after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:after:translate-x-4 ${
                                    isLightTheme ? "peer-checked:bg-[#8e6f20]" : "peer-checked:bg-purple-600"
                                  }`}></div>
                                </label>
                              </div>
                            )}

                            <div className="space-y-1.5">
                              <label className="block text-[10px] font-mono uppercase tracking-wider text-[#99907c]">
                                Sovereign Cardholder Name
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. Julian Voss"
                                value={cardHolder}
                                onChange={(e) => setCardHolder(e.target.value)}
                                disabled={isProcessingPurchase}
                                className={`w-full bg-transparent border-b text-sm py-1.5 outline-none transition-all ${
                                  isLightTheme 
                                    ? "border-[#786c5f]/30 focus:border-[#8e6f20] text-black" 
                                    : "border-[#99907c]/30 focus:border-[#f2ca50] text-white"
                                }`}
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                              <div className="col-span-2 space-y-1.5">
                                <label className="block text-[10px] font-mono uppercase tracking-wider text-[#99907c]">
                                  Sovereign Card Number
                                </label>
                                <input
                                  type="text"
                                  required
                                  maxLength={19}
                                  placeholder="•••• •••• •••• ••••"
                                  value={cardNumber}
                                  onChange={(e) => setCardNumber(e.target.value)}
                                  disabled={isProcessingPurchase}
                                  className={`w-full bg-transparent border-b text-sm py-1.5 outline-none transition-all ${
                                    isLightTheme 
                                      ? "border-[#786c5f]/30 focus:border-[#8e6f20] text-black" 
                                      : "border-[#99907c]/30 focus:border-[#f2ca50] text-white"
                                  }`}
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="block text-[10px] font-mono uppercase tracking-wider text-[#99907c]">
                                  Secure CVV
                                </label>
                                <input
                                  type="password"
                                  required
                                  maxLength={4}
                                  placeholder="•••"
                                  value={cardCvv}
                                  onChange={(e) => setCardCvv(e.target.value)}
                                  disabled={isProcessingPurchase}
                                  className={`w-full bg-transparent border-b text-sm py-1.5 outline-none transition-all tracking-widest ${
                                    isLightTheme 
                                      ? "border-[#786c5f]/30 focus:border-[#8e6f20] text-black" 
                                      : "border-[#99907c]/30 focus:border-[#f2ca50] text-white"
                                  }`}
                                />
                              </div>
                            </div>

                            {purchaseError && (
                              <p className="text-rose-500 text-[10px] font-mono">{purchaseError}</p>
                            )}

                            <div className="pt-4 flex space-x-3">
                              <button
                                type="button"
                                onClick={handleResetPurchase}
                                disabled={isProcessingPurchase}
                                className={`flex-1 py-2.5 border text-[10px] font-mono tracking-widest uppercase transition-all ${
                                  isLightTheme
                                    ? "border-[#786c5f]/30 hover:border-[#8e6f20] text-[#786c5f]"
                                    : "border-[#99907c]/30 hover:border-white text-[#99907c]"
                                }`}
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={isProcessingPurchase}
                                className={`flex-1 py-2.5 text-[10px] font-mono tracking-widest uppercase transition-all flex items-center justify-center space-x-2 ${
                                  isProcessingPurchase
                                    ? "bg-white/5 text-[#99907c] cursor-not-allowed border border-white/10"
                                    : isLightTheme
                                      ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                                      : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                                }`}
                              >
                                {isProcessingPurchase ? (
                                  <>
                                    <Loader2 size={13} className="animate-spin" />
                                    <span>LEDGER PROCESSING...</span>
                                  </>
                                ) : (
                                  <span>AUTHORIZE TRANSACTION</span>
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
                                Payment Succeeded
                              </span>
                              <h3 className={`font-serif text-xl tracking-wide ${isLightTheme ? "text-black" : "text-white"}`}>
                                PASS ACTIVATED SUCCESSFULLY
                              </h3>
                              <p className={`text-xs max-w-sm mx-auto pt-2 ${isLightTheme ? "text-[#5c544d]" : "text-[#99907c]"}`}>
                                Your <span className="text-[#f2ca50] font-semibold">{purchasingPass.toUpperCase()} Pass</span> has been stored in your digital identity. Discounts are now active on your reservation invoice ledger.
                              </p>
                            </div>
                            <div className="pt-4">
                              <button
                                onClick={handleResetPurchase}
                                className={`py-2 px-6 border text-[10px] font-mono tracking-widest uppercase transition-all ${
                                  isLightTheme
                                    ? "border-[#8e6f20] text-[#8e6f20] hover:bg-[#8e6f20]/5"
                                    : "border-[#f2ca50] text-[#f2ca50] hover:bg-[#f2ca50]/5"
                                }`}
                              >
                                Return to Passes
                              </button>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                )}
              </div>

              {/* Luxury Footer watermark */}
              <div className={`mt-6 pt-4 border-t text-center text-[8px] font-mono tracking-widest uppercase ${
                isLightTheme ? "border-[#786c5f]/15 text-[#786c5f]" : "border-[#99907c]/10 text-[#99907c]"
              }`}>
                The Elite Cryptographic Lock protocol v4.26
              </div>

            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
