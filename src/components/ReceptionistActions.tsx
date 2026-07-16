import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Crown, HelpCircle, Calendar, Car, X, Loader2, 
  CheckCircle, AlertCircle, Send, Shield, User, Mail, Phone, Ticket, AlertTriangle,
  Mic, MessageSquare
} from "lucide-react";

interface ReceptionistActionsProps {
  isLightTheme?: boolean;
  userName: string;
  isLoggedIn: boolean;
  onOpenConcierge: (withVoice?: boolean) => void;
}

export default function ReceptionistActions({ 
  isLightTheme = false, 
  userName, 
  isLoggedIn, 
  onOpenConcierge 
}: ReceptionistActionsProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [popupMode, setPopupMode] = useState<"initial" | "voiceChat">("initial");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Modal states
  const [activeModal, setActiveModal] = useState<"inquiry" | "bookingStatus" | "taxi" | null>(null);

  // User Passes (derived dynamically)
  const [hasGoldPass, setHasGoldPass] = useState(false);
  const [hasElitePass, setHasElitePass] = useState(false);

  useEffect(() => {
    if (userName) {
      const gold = localStorage.getItem(`has_gold_pass_${userName.trim().toLowerCase()}`) === "true";
      const elite = localStorage.getItem(`has_elite_pass_${userName.trim().toLowerCase()}`) === "true";
      setHasGoldPass(gold);
      setHasElitePass(elite);
    }
  }, [userName, activeModal]);

  // Handle menu hover persistence (slight delay on close so user can click smoothly)
  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShowMenu(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setShowMenu(false);
      setPopupMode("initial");
    }, 400); // 400ms delay to allow cursor navigation
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // INQUIRY FORM STATE
  const [inquiryName, setInquiryName] = useState(userName || "");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryText, setInquiryText] = useState("");
  const [inquiryLoading, setInquiryLoading] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  useEffect(() => {
    if (activeModal === "inquiry") {
      setInquiryName(userName || "");
      setInquiryPhone("");
      setInquiryEmail("");
      setInquiryText("");
      setInquirySuccess(false);
      setInquiryError(null);
    }
  }, [activeModal, userName]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError(null);

    if (!inquiryName.trim()) {
      setInquiryError("Please supply your name.");
      return;
    }
    if (!inquiryPhone.trim()) {
      setInquiryError("Please supply your phone number.");
      return;
    }
    if (!inquiryEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiryEmail)) {
      setInquiryError("Please supply a valid secure email address.");
      return;
    }
    if (!inquiryText.trim()) {
      setInquiryError("Please specify your inquiry.");
      return;
    }

    setInquiryLoading(true);
    try {
      const response = await fetch("/api/send-query-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inquiryEmail,
          username: inquiryName,
          phone: inquiryPhone,
          query: inquiryText
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit inquiry.");
      }
      setInquirySuccess(true);
    } catch (err: any) {
      setInquiryError(err.message || "Unable to dispatch your query at this moment.");
    } finally {
      setInquiryLoading(false);
    }
  };

  // BOOKING STATUS STATE
  interface BookingRecord {
    roomNumber: string;
    passcode: string;
    suiteName: string;
    assignedGuest: string;
    createdAt: string;
    checkIn?: string;
    checkOut?: string;
    email?: string;
    createdBy?: string;
  }
  const [userBookings, setUserBookings] = useState<BookingRecord[]>([]);

  useEffect(() => {
    if (activeModal === "bookingStatus" || activeModal === "taxi") {
      const syncBookings = async () => {
        let localDb: BookingRecord[] = [];
        const dbJson = localStorage.getItem("elite_room_db");
        if (dbJson) {
          try {
            localDb = JSON.parse(dbJson);
          } catch (e) {
            localDb = [];
          }
        }

        // Apply initial local filter
        const filterByUser = (bookings: BookingRecord[]) => {
          let myRooms: string[] = [];
          try {
            const storedRooms = localStorage.getItem("my_booked_rooms");
            if (storedRooms) {
              myRooms = JSON.parse(storedRooms);
            }
          } catch (e) {
            console.error("Failed to parse my_booked_rooms:", e);
          }

          const targetUser = userName.trim().toLowerCase();

          return bookings.filter((b) => {
            const guestName = (b.assignedGuest || "").trim().toLowerCase();
            const guestEmail = (b.email || "").trim().toLowerCase();
            const booker = (b.createdBy || "").trim().toLowerCase();
            const roomNo = (b.roomNumber || "").trim().toLowerCase();

            const isMatchByName = guestName === targetUser;
            const isMatchByEmail = guestEmail === targetUser;
            const isMatchByCreator = booker === targetUser;
            const isMatchByLocalRoom = myRooms.some((r) => r.trim().toLowerCase() === roomNo);

            return isMatchByName || isMatchByEmail || isMatchByCreator || isMatchByLocalRoom;
          });
        };

        setUserBookings(filterByUser(localDb));

        try {
          const res = await fetch("/api/bookings");
          const data = await res.json();
          if (data && data.success && Array.isArray(data.bookings)) {
            const merged = [...localDb];
            let modified = false;

            data.bookings.forEach((booking: any) => {
              const exists = merged.some(
                (r) => r.roomNumber === booking.roomNumber && r.passcode === booking.passcode
              );
              if (!exists) {
                merged.push({
                  roomNumber: booking.roomNumber,
                  passcode: booking.passcode,
                  suiteName: booking.suiteName,
                  assignedGuest: booking.assignedGuest,
                  email: booking.email,
                  createdBy: booking.createdBy,
                  createdAt: booking.createdAt || new Date().toISOString().split("T")[0],
                  checkIn: booking.checkIn,
                  checkOut: booking.checkOut,
                });
                modified = true;
              }
            });

            if (modified || !dbJson) {
              localStorage.setItem("elite_room_db", JSON.stringify(merged));
            }
            setUserBookings(filterByUser(merged));
          }
        } catch (err) {
          console.error("Failed to fetch and sync bookings from server:", err);
        }
      };

      syncBookings();
    }
  }, [activeModal, userName]);

  // TAXI BOOKING STATE
  const [selectedBookingIdx, setSelectedBookingIdx] = useState<number>(0);
  const [taxiType, setTaxiType] = useState<"rolls" | "mercedes" | "rover">("rolls");
  const [taxiLocation, setTaxiLocation] = useState("Airport Transfer (Arrival)");
  const [taxiDate, setTaxiDate] = useState("");
  const [taxiTime, setTaxiTime] = useState("12:00");
  const [isPrebookArrival, setIsPrebookArrival] = useState(true);
  const [taxiError, setTaxiError] = useState<string | null>(null);
  const [taxiSuccess, setTaxiSuccess] = useState(false);
  const [registeredTaxis, setRegisteredTaxis] = useState<any[]>([]);
  const [showDuplicateTaxiConfirm, setShowDuplicateTaxiConfirm] = useState(false);
  const [pendingTaxiRecord, setPendingTaxiRecord] = useState<any | null>(null);

  // Calculate pricing dynamics
  const basePrice = taxiType === "rolls" ? 150 : taxiType === "mercedes" ? 95 : 120;
  const discountAmount = hasElitePass ? basePrice : hasGoldPass ? Math.round(basePrice * 0.25) : 0;
  const finalPrice = basePrice - discountAmount;

  useEffect(() => {
    if (userName) {
      // Fetch existing taxi bookings for show booking status and taxi tab
      const storedTaxis = localStorage.getItem("elite_taxi_bookings");
      if (storedTaxis) {
        try {
          const allTaxis = JSON.parse(storedTaxis);
          const userTaxis = allTaxis.filter(
            (t: any) => t.guestName.trim().toLowerCase() === userName.trim().toLowerCase()
          );
          setRegisteredTaxis(userTaxis);
        } catch {
          setRegisteredTaxis([]);
        }
      } else {
        setRegisteredTaxis([]);
      }
    }

    if (activeModal === "taxi" && userBookings.length > 0) {
      setSelectedBookingIdx(0);
      const booking = userBookings[0];
      setTaxiDate(booking.checkIn || "");
      setTaxiSuccess(false);
      setTaxiError(null);
      setIsPrebookArrival(true);
    }
  }, [activeModal, userBookings, userName]);

  // When selected booking changes, auto-update the dates
  const handleBookingSelectionChange = (idx: number) => {
    setSelectedBookingIdx(idx);
    const booking = userBookings[idx];
    if (booking) {
      setTaxiDate(booking.checkIn || "");
    }
  };

  const saveAndDispatchTaxi = (record: any, guestEmail: string) => {
    const storedTaxisJson = localStorage.getItem("elite_taxi_bookings") || "[]";
    let allTaxis = [];
    try {
      allTaxis = JSON.parse(storedTaxisJson);
    } catch {
      allTaxis = [];
    }

    allTaxis.push(record);
    localStorage.setItem("elite_taxi_bookings", JSON.stringify(allTaxis));
    setRegisteredTaxis(allTaxis);
    setTaxiSuccess(true);

    if (guestEmail) {
      fetch("/api/send-taxi-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: guestEmail,
          guestName: userName,
          suiteName: record.suiteName,
          taxiType: record.taxiType,
          taxiLocation: record.taxiLocation,
          date: record.date,
          time: record.time,
          price: record.price,
          isPrebookArrival: record.isPrebookArrival
        })
      })
      .then(res => res.json())
      .then(data => {
        console.log("✓ Taxi email dispatched:", data);
      })
      .catch(err => {
        console.error("Failed to dispatch taxi confirmation email:", err);
      });
    }
  };

  const handleTaxiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTaxiError(null);

    if (userBookings.length === 0) {
      setTaxiError("You must possess an active suite booking to orchestrate a taxi.");
      return;
    }

    const booking = userBookings[selectedBookingIdx];
    if (!booking) {
      setTaxiError("Please select a valid booking record.");
      return;
    }

    if (!taxiDate) {
      setTaxiError("Please supply a valid orchestration date.");
      return;
    }

    // Date constraints validation
    const checkInDate = new Date(booking.checkIn || "");
    const checkOutDate = new Date(booking.checkOut || "");
    const selectedDate = new Date(taxiDate);

    // Normalize dates to midnight for standard comparison
    checkInDate.setHours(0,0,0,0);
    checkOutDate.setHours(0,0,0,0);
    selectedDate.setHours(0,0,0,0);

    if (isPrebookArrival) {
      // Airport pick-up must be exactly check-in day or before?
      // "he can prebook a taxi to pick him up from the airport on the date of arrival"
      const arrivalStr = booking.checkIn || "";
      const arrivalDate = new Date(arrivalStr);
      arrivalDate.setHours(0,0,0,0);
      if (selectedDate.getTime() !== arrivalDate.getTime()) {
        setTaxiError(`Arrival Airport pick-up must be scheduled on the day of arrival: ${arrivalStr}`);
        return;
      }
    } else {
      // Standard booking must be within [check-in, check-out]
      if (selectedDate < checkInDate || selectedDate > checkOutDate) {
        setTaxiError(
          `Taxi services are strictly restricted to the duration of your stay: ${booking.checkIn} to ${booking.checkOut}`
        );
        return;
      }
    }

    const newTaxiRecord = {
      id: `TX-${Math.floor(100000 + Math.random() * 900000)}`,
      guestName: userName,
      suiteName: booking.suiteName,
      roomNumber: booking.roomNumber,
      taxiType,
      taxiLocation,
      date: taxiDate,
      time: taxiTime,
      isPrebookArrival,
      price: finalPrice,
      status: "Orchestrated",
      createdAt: new Date().toISOString().split("T")[0]
    };

    // Check if there is already a booked taxi on the same date!
    const storedTaxisJson = localStorage.getItem("elite_taxi_bookings") || "[]";
    let allTaxis = [];
    try {
      allTaxis = JSON.parse(storedTaxisJson);
    } catch {
      allTaxis = [];
    }

    const hasDuplicate = allTaxis.some((t: any) => t.date === taxiDate && t.status !== "Cancelled");

    if (hasDuplicate) {
      setPendingTaxiRecord(newTaxiRecord);
      setShowDuplicateTaxiConfirm(true);
      return;
    }

    saveAndDispatchTaxi(newTaxiRecord, booking.email || "");
  };

  return (
    <>
      {/* Floating Action Button & Hover Rollout Container */}
      <div 
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="fixed bottom-6 right-6 z-[130] w-14 h-14"
      >
        {/* Rollout Buttons Arc Menu */}
        <AnimatePresence>
          {showMenu && (
            <div className="absolute inset-0 pointer-events-auto">
              
              {popupMode === "initial" ? (
                <>
                  {/* Inquiry Button (positioned leftwards) */}
                  <motion.div
                    key="inquiry-btn"
                    initial={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    animate={{ opacity: 1, right: 90, bottom: 6, scale: 1 }}
                    exit={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    transition={{ type: "spring", stiffness: 380, damping: 17 }}
                    className="absolute group z-10"
                  >
                    <span className={`absolute bottom-12 left-1/2 -translate-x-1/2 px-2.5 py-1 text-[9px] font-mono tracking-widest uppercase border rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-sm whitespace-nowrap pointer-events-none ${
                      isLightTheme 
                        ? "bg-white border-[#786c5f]/20 text-[#2c2925]" 
                        : "bg-[#0d0d0d] border-[#99907c]/20 text-[#e5e2e1]"
                    }`}>
                      Inquiry
                    </span>
                    <button
                      onClick={() => {
                        setActiveModal("inquiry");
                        setShowMenu(false);
                      }}
                      className={`w-11 h-11 rounded-full flex items-center justify-center border shadow-lg hover:scale-115 transition-all cursor-pointer ${
                        isLightTheme 
                          ? "bg-[#8e6f20]/10 hover:bg-[#8e6f20] hover:text-white text-[#8e6f20] border-[#8e6f20]/25" 
                          : "bg-[#f2ca50]/10 hover:bg-[#f2ca50] hover:text-black text-[#f2ca50] border-[#f2ca50]/25"
                      }`}
                      title="Inquiry Form"
                    >
                      <HelpCircle size={16} />
                    </button>
                  </motion.div>

                  {/* Booking Status Button (positioned diagonally top-left) */}
                  <motion.div
                    key="booking-btn"
                    initial={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    animate={{ opacity: 1, right: 65, bottom: 65, scale: 1 }}
                    exit={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    transition={{ type: "spring", stiffness: 380, damping: 17, delay: 0.02 }}
                    className="absolute group z-10"
                  >
                    <span className={`absolute bottom-12 left-1/2 -translate-x-1/2 px-2.5 py-1 text-[9px] font-mono tracking-widest uppercase border rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-sm whitespace-nowrap pointer-events-none ${
                      isLightTheme 
                        ? "bg-white border-[#786c5f]/20 text-[#2c2925]" 
                        : "bg-[#0d0d0d] border-[#99907c]/20 text-[#e5e2e1]"
                    }`}>
                      Booking Status
                    </span>
                    <button
                      onClick={() => {
                        setActiveModal("bookingStatus");
                        setShowMenu(false);
                      }}
                      className={`w-11 h-11 rounded-full flex items-center justify-center border shadow-lg hover:scale-115 transition-all cursor-pointer ${
                        isLightTheme 
                          ? "bg-[#8e6f20]/10 hover:bg-[#8e6f20] hover:text-white text-[#8e6f20] border-[#8e6f20]/25" 
                          : "bg-[#f2ca50]/10 hover:bg-[#f2ca50] hover:text-black text-[#f2ca50] border-[#f2ca50]/25"
                      }`}
                      title="Booking Ledger"
                    >
                      <Calendar size={16} />
                    </button>
                  </motion.div>

                  {/* Taxi Button (positioned directly above) */}
                  <motion.div
                    key="taxi-btn"
                    initial={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    animate={{ opacity: 1, right: 6, bottom: 90, scale: 1 }}
                    exit={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    transition={{ type: "spring", stiffness: 380, damping: 17, delay: 0.04 }}
                    className="absolute group z-10"
                  >
                    <span className={`absolute right-12 top-1/2 -translate-y-1/2 px-2.5 py-1 text-[9px] font-mono tracking-widest uppercase border rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-sm whitespace-nowrap pointer-events-none ${
                      isLightTheme 
                        ? "bg-white border-[#786c5f]/20 text-[#2c2925]" 
                        : "bg-[#0d0d0d] border-[#99907c]/20 text-[#e5e2e1]"
                    }`}>
                      Taxi Service
                    </span>
                    <button
                      onClick={() => {
                        setActiveModal("taxi");
                        setShowMenu(false);
                      }}
                      className={`w-11 h-11 rounded-full flex items-center justify-center border shadow-lg hover:scale-115 transition-all cursor-pointer ${
                        isLightTheme 
                          ? "bg-[#8e6f20]/10 hover:bg-[#8e6f20] hover:text-white text-[#8e6f20] border-[#8e6f20]/25" 
                          : "bg-[#f2ca50]/10 hover:bg-[#f2ca50] hover:text-black text-[#f2ca50] border-[#f2ca50]/25"
                      }`}
                      title="Taxi Orchestrator"
                    >
                      <Car size={16} />
                    </button>
                  </motion.div>
                </>
              ) : (
                <>
                  {/* Voice Agent Button (splayed along the bottom margin, closer to crown) */}
                  <motion.div
                    key="voice-btn"
                    initial={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    animate={{ opacity: 1, right: 85, bottom: 12, scale: 1 }}
                    exit={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    className="absolute group z-10"
                  >
                    <span className={`absolute bottom-12 left-1/2 -translate-x-1/2 px-2.5 py-1 text-[9px] font-mono tracking-widest uppercase border rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-sm whitespace-nowrap pointer-events-none ${
                      isLightTheme 
                        ? "bg-white border-[#786c5f]/20 text-[#2c2925]" 
                        : "bg-[#0d0d0d] border-[#99907c]/20 text-[#e5e2e1]"
                    }`}>
                      Voice Butler
                    </span>
                    <button
                      onClick={() => {
                        onOpenConcierge(true);
                        setShowMenu(false);
                        setPopupMode("initial");
                      }}
                      className={`w-11 h-11 rounded-full flex items-center justify-center border shadow-lg hover:scale-115 transition-all cursor-pointer ${
                        isLightTheme 
                          ? "bg-[#8e6f20]/10 hover:bg-[#8e6f20] hover:text-white text-[#8e6f20] border-[#8e6f20]/25" 
                          : "bg-[#f2ca50]/10 hover:bg-[#f2ca50] hover:text-black text-[#f2ca50] border-[#f2ca50]/25"
                      }`}
                      title="Activate Voice Receptionist"
                    >
                      <Mic size={16} />
                    </button>
                  </motion.div>

                  {/* Chat Agent Button (splayed along the right margin, closer to crown) */}
                  <motion.div
                    key="chat-btn"
                    initial={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    animate={{ opacity: 1, right: 12, bottom: 85, scale: 1 }}
                    exit={{ opacity: 0, right: 6, bottom: 6, scale: 0.5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.03 }}
                    className="absolute group z-10"
                  >
                    <span className={`absolute right-12 top-1/2 -translate-y-1/2 px-2.5 py-1 text-[9px] font-mono tracking-widest uppercase border rounded-md opacity-0 group-hover:opacity-100 transition-opacity shadow-sm whitespace-nowrap pointer-events-none ${
                      isLightTheme 
                        ? "bg-white border-[#786c5f]/20 text-[#2c2925]" 
                        : "bg-[#0d0d0d] border-[#99907c]/20 text-[#e5e2e1]"
                    }`}>
                      Chat Butler
                    </span>
                    <button
                      onClick={() => {
                        onOpenConcierge(false);
                        setShowMenu(false);
                        setPopupMode("initial");
                      }}
                      className={`w-11 h-11 rounded-full flex items-center justify-center border shadow-lg hover:scale-115 transition-all cursor-pointer ${
                        isLightTheme 
                          ? "bg-[#8e6f20]/10 hover:bg-[#8e6f20] hover:text-white text-[#8e6f20] border-[#8e6f20]/25" 
                          : "bg-[#f2ca50]/10 hover:bg-[#f2ca50] hover:text-black text-[#f2ca50] border-[#f2ca50]/25"
                      }`}
                      title="Activate Chat Receptionist"
                    >
                      <MessageSquare size={16} />
                    </button>
                  </motion.div>
                </>
              )}

            </div>
          )}
        </AnimatePresence>

        {/* Main Receptionist Button (Crown) */}
        <button
          onClick={(e) => {
            e.preventDefault();
            setPopupMode((prev) => (prev === "initial" ? "voiceChat" : "initial"));
            setShowMenu(true);
          }}
          className={`w-full h-full rounded-full border flex items-center justify-center shadow-2xl transition-all hover:scale-105 group relative cursor-pointer ${
            isLightTheme 
              ? "bg-[#8e6f20] hover:bg-[#725818] text-white border-[#8e6f20]" 
              : "bg-[#f2ca50] hover:bg-[#d4af37] text-[#3c2f00] border-[#f2ca50]"
          }`}
          aria-label="Ask Receptionist"
        >
          <Crown size={20} className="group-hover:rotate-12 transition-transform duration-300" />
        </button>
      </div>

      {/* ========================================================
          MODAL 1: INQUIRY FORM
          ======================================================== */}
      <AnimatePresence>
        {activeModal === "inquiry" && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200]"
            />
            <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className={`w-full max-w-md border p-6 md:p-8 shadow-2xl relative ${
                  isLightTheme 
                    ? "bg-[#fbf9f6] border-[#786c5f]/30 text-[#2c2925]" 
                    : "bg-[#131313] border border-[#99907c]/25 text-[#e5e2e1]"
                }`}
              >
                <button
                  onClick={() => setActiveModal(null)}
                  className="absolute top-4 right-4 text-[#99907c] hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>

                <div className="text-center space-y-2 mb-6">
                  <div className="flex justify-center mb-1">
                    <div className={`p-3 border rounded-full ${
                      isLightTheme ? "border-[#8e6f20]/25 text-[#8e6f20]" : "border-[#f2ca50]/25 text-[#f2ca50]"
                    }`}>
                      <HelpCircle size={22} />
                    </div>
                  </div>
                  <span className={`text-[9px] font-mono tracking-[0.25em] uppercase block ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                  }`}>
                    Reception Service Desk
                  </span>
                  <h3 className="font-serif text-xl tracking-wide font-light">
                    SOVEREIGN INQUIRY FORM
                  </h3>
                </div>

                {!inquirySuccess ? (
                  <form onSubmit={handleInquirySubmit} className="space-y-4">
                    {inquiryError && (
                      <div className="bg-red-950/20 border border-red-500/25 p-3 flex items-start space-x-2 text-red-200 text-xs font-mono">
                        <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                        <span>{inquiryError}</span>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                        Full Name
                      </label>
                      <div className="relative">
                        <User size={12} className="absolute left-3 top-3 text-[#99907c]" />
                        <input
                          type="text"
                          value={inquiryName}
                          onChange={(e) => setInquiryName(e.target.value)}
                          className={`w-full pl-9 pr-3 py-2 text-xs border bg-transparent focus:outline-none focus:ring-0 ${
                            isLightTheme ? "border-[#786c5f]/20 focus:border-[#8e6f20]" : "border-[#99907c]/20 focus:border-[#f2ca50]"
                          }`}
                          placeholder="Julian Voss"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone size={12} className="absolute left-3 top-3 text-[#99907c]" />
                          <input
                            type="tel"
                            value={inquiryPhone}
                            onChange={(e) => setInquiryPhone(e.target.value)}
                            className={`w-full pl-9 pr-3 py-2 text-xs border bg-transparent focus:outline-none focus:ring-0 ${
                              isLightTheme ? "border-[#786c5f]/20 focus:border-[#8e6f20]" : "border-[#99907c]/20 focus:border-[#f2ca50]"
                            }`}
                            placeholder="+91 98765 43210"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                          Secure Email
                        </label>
                        <div className="relative">
                          <Mail size={12} className="absolute left-3 top-3 text-[#99907c]" />
                          <input
                            type="email"
                            value={inquiryEmail}
                            onChange={(e) => setInquiryEmail(e.target.value)}
                            className={`w-full pl-9 pr-3 py-2 text-xs border bg-transparent focus:outline-none focus:ring-0 ${
                              isLightTheme ? "border-[#786c5f]/20 focus:border-[#8e6f20]" : "border-[#99907c]/20 focus:border-[#f2ca50]"
                            }`}
                            placeholder="julian@enclave.luxury"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                        What is your Query?
                      </label>
                      <textarea
                        value={inquiryText}
                        onChange={(e) => setInquiryText(e.target.value)}
                        rows={4}
                        className={`w-full p-3 text-xs border bg-transparent focus:outline-none focus:ring-0 resize-none ${
                          isLightTheme ? "border-[#786c5f]/20 focus:border-[#8e6f20]" : "border-[#99907c]/20 focus:border-[#f2ca50]"
                        }`}
                        placeholder="Inquire about custom culinary bookings, spa schedules, or VIP events..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={inquiryLoading}
                      className={`w-full py-2.5 font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono text-center flex items-center justify-center gap-2 cursor-pointer ${
                        isLightTheme 
                          ? "bg-[#8e6f20] text-white hover:bg-[#725818]" 
                          : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                      }`}
                    >
                      {inquiryLoading ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Processing Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <Send size={12} />
                          <span>Submit Sovereign inquiry</span>
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-6 space-y-4">
                    <div className="flex justify-center">
                      <CheckCircle size={44} className="text-emerald-400" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-serif text-lg text-white">INQUIRY DISPATCHED</h4>
                      <p className={`text-xs ${isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}`}>
                        Your query has been elegantly logged in our guest registers. A digital confirmation receipt has been successfully dispatched to <strong className="text-[#f2ca50]">{inquiryEmail}</strong>.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveModal(null)}
                      className={`py-2 px-6 font-mono text-xs uppercase tracking-wider border cursor-pointer ${
                        isLightTheme ? "border-[#8e6f20] text-[#8e6f20]" : "border-[#f2ca50] text-[#f2ca50]"
                      }`}
                    >
                      Close Gateway
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* ========================================================
          MODAL 2: BOOKING STATUS
          ======================================================== */}
      <AnimatePresence>
        {activeModal === "bookingStatus" && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200]"
            />
            <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className={`w-full max-w-lg border p-6 md:p-8 shadow-2xl relative ${
                  isLightTheme 
                    ? "bg-[#fbf9f6] border-[#786c5f]/30 text-[#2c2925]" 
                    : "bg-[#131313] border border-[#99907c]/25 text-[#e5e2e1]"
                }`}
              >
                <button
                  onClick={() => setActiveModal(null)}
                  className={`absolute top-4 right-4 text-[#99907c] ${isLightTheme ? "hover:text-[#1f1a17]" : "hover:text-white"} transition-colors`}
                >
                  <X size={18} />
                </button>

                <div className="text-center space-y-2 mb-6">
                  <div className="flex justify-center mb-1">
                    <div className={`p-3 border rounded-full ${
                      isLightTheme ? "border-[#8e6f20]/25 text-[#8e6f20]" : "border-[#f2ca50]/25 text-[#f2ca50]"
                    }`}>
                      <Ticket size={22} />
                    </div>
                  </div>
                  <span className={`text-[9px] font-mono tracking-[0.25em] uppercase block ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                  }`}>
                    Prestige Sanctuary Ledger
                  </span>
                  <h3 className={`font-serif text-xl tracking-wide font-light ${isLightTheme ? "text-[#1f1a17]" : "text-[#e5e2e1]"}`}>
                    ACTIVE RESERVATIONS
                  </h3>
                </div>

                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin">
                  {userBookings.length > 0 ? (
                    userBookings.map((booking, idx) => (
                      <div 
                        key={idx} 
                        className={`p-4 border ${
                          isLightTheme 
                            ? "border-[#786c5f]/20 bg-[#786c5f]/5" 
                            : "border-[#99907c]/20 bg-white/[0.02]"
                        } rounded-lg space-y-3`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className={`font-serif text-md font-medium ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>
                              {booking.suiteName}
                            </h4>
                            <p className={`text-[10px] font-mono ${isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}`}>
                              RESIDENT: {booking.assignedGuest}
                            </p>
                          </div>
                          <div className={`px-2.5 py-1 text-[9px] font-mono rounded-full border border-emerald-500/25 bg-emerald-500/5 text-emerald-400`}>
                            CONFIRMED
                          </div>
                        </div>

                        <div className={`grid grid-cols-2 gap-4 text-xs font-mono pt-2 border-t ${isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/10"}`}>
                          <div>
                            <span className={`block text-[9px] uppercase ${isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}`}>Arrival Date</span>
                            <span className={isLightTheme ? "text-zinc-800" : "text-white"}>{booking.checkIn || "N/A"}</span>
                          </div>
                          <div>
                            <span className={`block text-[9px] uppercase ${isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}`}>Departure Date</span>
                            <span className={isLightTheme ? "text-zinc-800" : "text-white"}>{booking.checkOut || "N/A"}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 border border-dashed border-[#99907c]/20 rounded-lg space-y-3">
                      <p className={`text-xs ${isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}`}>
                        No active sanctuaries found in your ledger. Experience our secluded prestige by reserving a stay.
                      </p>
                    </div>
                  )}

                  {/* Show Taxi Bookings in the Booking Status Tab */}
                  {registeredTaxis.length > 0 && (
                    <div className={`mt-6 pt-5 border-t space-y-3 ${isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/15"}`}>
                      <span className={`text-[10px] font-mono tracking-widest uppercase block ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>
                        Your Private Chauffeurs
                      </span>
                      <div className="space-y-2.5 max-h-[150px] overflow-y-auto pr-1 scrollbar-thin">
                        {registeredTaxis.map((t, idx) => (
                          <div key={idx} className={`flex justify-between items-center text-xs font-mono border p-3 rounded-lg ${
                            isLightTheme ? "bg-[#786c5f]/5 border-[#786c5f]/15" : "bg-white/[0.01] border-[#99907c]/10"
                          }`}>
                            <div>
                              <span className={`capitalize font-medium block text-xs ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>{t.taxiType} Carriage</span>
                              <span className="block text-[10px] text-[#99907c] mt-0.5">{t.taxiLocation}</span>
                              <span className="block text-[9px] text-[#99907c]">{t.date} @ {t.time}</span>
                            </div>
                            <span className={`font-semibold text-xs ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>${t.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 text-center">
                  <button
                    onClick={() => setActiveModal(null)}
                    className={`py-2 px-6 font-mono text-xs uppercase tracking-wider border cursor-pointer ${
                      isLightTheme ? "border-[#8e6f20] text-[#8e6f20]" : "border-[#f2ca50] text-[#f2ca50]"
                    }`}
                  >
                    Return to Sanctuary
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>

      {/* ========================================================
          MODAL 3: TAXI BOOKING
          ======================================================== */}
      <AnimatePresence>
        {activeModal === "taxi" && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200]"
            />
            <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 overflow-y-auto">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className={`w-full max-w-lg border p-6 md:p-8 shadow-2xl relative my-auto max-h-[95vh] overflow-y-auto scrollbar-thin ${
                  isLightTheme 
                    ? "bg-[#fbf9f6] border-[#786c5f]/30 text-[#2c2925]" 
                    : "bg-[#131313] border border-[#99907c]/25 text-[#e5e2e1]"
                }`}
              >
                <button
                  onClick={() => setActiveModal(null)}
                  className={`absolute top-4 right-4 text-[#99907c] ${isLightTheme ? "hover:text-[#1f1a17]" : "hover:text-white"} transition-colors`}
                >
                  <X size={18} />
                </button>

                <div className="text-center space-y-2 mb-6">
                  <div className="flex justify-center mb-1">
                    <div className={`p-3 border rounded-full ${
                      isLightTheme ? "border-[#8e6f20]/25 text-[#8e6f20]" : "border-[#f2ca50]/25 text-[#f2ca50]"
                    }`}>
                      <Car size={22} />
                    </div>
                  </div>
                  <span className={`text-[9px] font-mono tracking-[0.25em] uppercase block ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                  }`}>
                    Elite Fleet Orchestration
                  </span>
                  <h3 className={`font-serif text-xl tracking-wide font-light ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>
                    TAXI CHAUFFEUR SERVICES
                  </h3>
                </div>

                {userBookings.length === 0 ? (
                  <div className="text-center py-10 space-y-4">
                    <div className="flex justify-center">
                      <AlertCircle size={32} className="text-[#f2ca50]" />
                    </div>
                    <p className={`text-xs max-w-sm mx-auto ${isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}`}>
                      You are strictly restricted from booking taxi services. Taxi scheduling is only available for guests with an active suite reservation. Please reserve a stay first.
                    </p>
                    <button
                      onClick={() => setActiveModal(null)}
                      className={`py-2 px-6 font-mono text-xs uppercase tracking-wider border cursor-pointer ${
                        isLightTheme ? "border-[#8e6f20] text-[#8e6f20]" : "border-[#f2ca50] text-[#f2ca50]"
                      }`}
                    >
                      Return to Sanctuary
                    </button>
                  </div>
                ) : !taxiSuccess ? (
                  <div className="relative">
                    {showDuplicateTaxiConfirm && (
                      <div className={`absolute inset-0 z-50 flex flex-col justify-center items-center p-6 text-center rounded-lg ${
                        isLightTheme ? "bg-[#fbf9f6]" : "bg-[#131313]"
                      }`}>
                        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-full mb-4 text-amber-500">
                          <AlertTriangle size={28} className="animate-pulse" />
                        </div>
                        <h4 className={`font-serif text-lg ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>DUPLICATE DISPATCH DETECTED</h4>
                        <p className={`text-xs mt-2 max-w-sm leading-relaxed ${isLightTheme ? "text-[#5c544d]" : "text-[#99907c]"}`}>
                          You have booked 1 taxi already for the scheduled day of arrival ({pendingTaxiRecord?.date}). Do you wish to book one more taxi for the same day?
                        </p>
                        
                        <div className="w-full space-y-2 mt-6">
                          <button
                            type="button"
                            onClick={() => {
                              const booking = userBookings[selectedBookingIdx];
                              saveAndDispatchTaxi(pendingTaxiRecord, booking?.email || "");
                              setShowDuplicateTaxiConfirm(false);
                              setPendingTaxiRecord(null);
                            }}
                            className={`w-full py-2.5 font-mono text-xs uppercase tracking-wider transition-all border ${
                              isLightTheme 
                                ? "bg-[#8e6f20] text-white hover:bg-[#725818] border-transparent" 
                                : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37] border-transparent"
                            }`}
                          >
                            Yes, Confirm Booking
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowDuplicateTaxiConfirm(false);
                              setPendingTaxiRecord(null);
                            }}
                            className={`w-full py-2.5 font-mono text-xs uppercase tracking-wider transition-all border ${
                              isLightTheme 
                                ? "border-[#786c5f]/30 text-[#786c5f] hover:bg-[#786c5f]/5" 
                                : "border-[#99907c]/20 text-[#99907c] hover:bg-white/5"
                            }`}
                          >
                            Remove / Cancel Booking
                          </button>
                        </div>
                      </div>
                    )}

                    <form onSubmit={handleTaxiSubmit} className="space-y-4">
                    {taxiError && (
                      <div className="bg-red-950/20 border border-red-500/25 p-3 flex items-start space-x-2 text-red-200 text-xs font-mono">
                        <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                        <span>{taxiError}</span>
                      </div>
                    )}

                    {/* Booking Selector */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                        Link to Active Booking
                      </label>
                      <select
                        value={selectedBookingIdx}
                        onChange={(e) => handleBookingSelectionChange(parseInt(e.target.value))}
                        className={`w-full border py-2 px-3 text-xs focus:outline-none focus:ring-0 ${
                          isLightTheme 
                            ? "border-[#786c5f]/30 bg-[#fbf9f6] text-[#1f1a17]" 
                            : "bg-[#131313] border-[#99907c]/30 text-white"
                        }`}
                      >
                        {userBookings.map((b, idx) => (
                          <option key={idx} value={idx}>
                            Room {b.roomNumber} - {b.suiteName} ({b.checkIn} to {b.checkOut})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Chauffeur Vehicle Selection */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                          Chauffeur Carriage
                        </label>
                        <select
                          value={taxiType}
                          onChange={(e) => setTaxiType(e.target.value as any)}
                          className={`w-full border py-2 px-3 text-xs focus:outline-none focus:ring-0 ${
                            isLightTheme 
                              ? "border-[#786c5f]/30 bg-[#fbf9f6] text-[#1f1a17]" 
                              : "bg-[#131313] border-[#99907c]/30 text-white"
                          }`}
                        >
                          <option value="rolls">Sovereign Rolls-Royce ($150)</option>
                          <option value="mercedes">Prestige Mercedes S-Class ($95)</option>
                          <option value="rover">Elite Range Rover ($120)</option>
                        </select>
                      </div>

                      {/* Pick-up Location */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                          Route Destination
                        </label>
                        <input
                          type="text"
                          value={taxiLocation}
                          onChange={(e) => setTaxiLocation(e.target.value)}
                          className={`w-full bg-transparent border py-2 px-3 text-xs focus:outline-none focus:ring-0 ${
                            isLightTheme ? "border-[#786c5f]/30 text-zinc-900 focus:border-[#8e6f20]" : "border-[#99907c]/30 text-white focus:border-[#f2ca50]"
                          }`}
                          placeholder="e.g. Airport to Sanctuary"
                        />
                      </div>
                    </div>

                    {/* Prebook Toggle */}
                    <div className={`space-y-2 border p-3 rounded ${
                      isLightTheme ? "bg-[#786c5f]/5 border-[#786c5f]/15" : "bg-white/[0.01] border-[#99907c]/10"
                    }`}>
                      <span className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block mb-1">
                        Scheduling Protocol
                      </span>
                      <div className="flex gap-4">
                        <label className={`flex items-center gap-2 text-xs cursor-pointer ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>
                          <input
                            type="radio"
                            name="prebook"
                            checked={isPrebookArrival}
                            onChange={() => {
                              setIsPrebookArrival(true);
                              const b = userBookings[selectedBookingIdx];
                              if (b) setTaxiDate(b.checkIn || "");
                            }}
                            className="accent-[#f2ca50]"
                          />
                          <span>Airport Pick-up on Arrival Date</span>
                        </label>
                        <label className={`flex items-center gap-2 text-xs cursor-pointer ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>
                          <input
                            type="radio"
                            name="prebook"
                            checked={!isPrebookArrival}
                            onChange={() => setIsPrebookArrival(false)}
                            className="accent-[#f2ca50]"
                          />
                          <span>Prestige Stay Outing</span>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Date */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                          Service Date {isPrebookArrival && "(Locked to Arrival)"}
                        </label>
                        <input
                          type="date"
                          value={taxiDate}
                          min={userBookings[selectedBookingIdx]?.checkIn}
                          max={userBookings[selectedBookingIdx]?.checkOut}
                          onChange={(e) => {
                            const val = e.target.value;
                            const checkInStr = userBookings[selectedBookingIdx]?.checkIn || "";
                            const checkOutStr = userBookings[selectedBookingIdx]?.checkOut || "";
                            if (val && checkInStr && val < checkInStr) {
                              setTaxiDate(checkInStr);
                            } else if (val && checkOutStr && val > checkOutStr) {
                              setTaxiDate(checkOutStr);
                            } else {
                              setTaxiDate(val);
                            }
                          }}
                          disabled={isPrebookArrival}
                          className={`w-full bg-transparent border py-2 px-3 text-xs focus:outline-none focus:ring-0 ${
                            isLightTheme ? "border-[#786c5f]/30 text-zinc-900" : "border-[#99907c]/30 text-white"
                          } disabled:opacity-50`}
                        />
                      </div>

                      {/* Time */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                          Service Time
                        </label>
                        <input
                          type="time"
                          value={taxiTime}
                          onChange={(e) => setTaxiTime(e.target.value)}
                          className={`w-full bg-transparent border py-2 px-3 text-xs focus:outline-none focus:ring-0 ${
                            isLightTheme ? "border-[#786c5f]/30 text-zinc-900 focus:border-[#8e6f20]" : "border-[#99907c]/30 text-white focus:border-[#f2ca50]"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Sovereign Pricing Summary */}
                    <div className={`p-3.5 border ${
                      isLightTheme ? "border-[#786c5f]/15 bg-[#786c5f]/5" : "border-[#99907c]/15 bg-white/[0.01]"
                    } flex justify-between items-center text-xs font-mono`}>
                      <div className="space-y-0.5">
                        <span className="text-[#99907c] text-[10px] uppercase block">Prestige Privilege Tariff</span>
                        <div className="flex gap-2.5 items-center">
                          {hasElitePass ? (
                            <span className="text-emerald-400 font-semibold uppercase text-[9px] tracking-wider border border-emerald-500/30 px-1.5 py-0.5 rounded bg-emerald-500/5">
                              ✓ Elite Pass Free Taxi
                            </span>
                          ) : hasGoldPass ? (
                            <span className="text-[#f2ca50] font-semibold uppercase text-[9px] tracking-wider border border-[#f2ca50]/30 px-1.5 py-0.5 rounded bg-[#f2ca50]/5">
                              ✓ Gold Pass 25% Disc
                            </span>
                          ) : (
                            <span className="text-[#99907c] uppercase text-[9px]">General Fare</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {discountAmount > 0 && (
                          <span className="text-[10px] text-[#99907c] line-through block font-light">
                            ${basePrice}
                          </span>
                        )}
                        <span className={`text-lg font-serif tracking-wider font-semibold ${isLightTheme ? "text-zinc-900" : "text-white"}`}>
                          ${finalPrice}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className={`w-full py-2.5 font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono text-center cursor-pointer ${
                        isLightTheme 
                          ? "bg-[#8e6f20] text-white hover:bg-[#725818]" 
                          : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                      }`}
                    >
                      Confirm Taxi Orchestration
                    </button>
                  </form>
                </div>
                ) : (
                  <div className="text-center py-6 space-y-4">
                    <div className="flex justify-center">
                      <CheckCircle size={44} className="text-emerald-400" />
                    </div>
                    <div className="space-y-1">
                      <h4 className={`font-serif text-lg ${isLightTheme ? "text-zinc-900" : "text-white"}`}>CHAUFFEUR DISPATCHED</h4>
                      <p className={`text-xs ${isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"}`}>
                        Your chauffeur reservation of the <strong className={`capitalize ${isLightTheme ? "text-zinc-900" : "text-white"}`}>{taxiType}</strong> to <strong className={isLightTheme ? "text-zinc-900" : "text-white"}>{taxiLocation}</strong> on <strong className={isLightTheme ? "text-zinc-900" : "text-white"}>{taxiDate}</strong> at <strong className={isLightTheme ? "text-zinc-900" : "text-white"}>{taxiTime}</strong> has been confirmed.
                      </p>
                      {hasElitePass ? (
                        <p className="text-xs text-emerald-400 font-mono uppercase tracking-wider">
                          Complimentary Sovereign Charge ($0)
                        </p>
                      ) : (
                        <p className="text-xs text-[#f2ca50] font-mono uppercase tracking-wider">
                          Charged to your final ledger check-out total: ${finalPrice}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => setActiveModal(null)}
                      className={`py-2 px-6 font-mono text-xs uppercase tracking-wider border cursor-pointer ${
                        isLightTheme ? "border-[#8e6f20] text-[#8e6f20]" : "border-[#f2ca50] text-[#f2ca50]"
                      }`}
                    >
                      Close Gateway
                    </button>
                  </div>
                )}

                {/* Show Existing Taxi Bookings */}
                {registeredTaxis.length > 0 && (
                  <div className={`mt-5 pt-4 border-t space-y-2 ${isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/15"}`}>
                    <span className="text-[9px] font-mono tracking-widest text-[#99907c] uppercase block">
                      Active Taxi Ledger
                    </span>
                    <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1 scrollbar-thin">
                      {registeredTaxis.map((t, idx) => (
                        <div key={idx} className={`flex justify-between items-center text-xs font-mono border p-2 rounded ${
                          isLightTheme ? "bg-[#786c5f]/5 border-[#786c5f]/15" : "bg-white/[0.01] border-[#99907c]/10"
                        }`}>
                          <div>
                            <span className={`capitalize font-medium ${isLightTheme ? "text-[#1f1a17]" : "text-white"}`}>{t.taxiType} Carriage</span>
                            <span className="block text-[9px] text-[#99907c]">{t.taxiLocation} ({t.date} @ {t.time})</span>
                          </div>
                          <span className="text-emerald-400 font-semibold">${t.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
