import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Sparkles, Calendar, Clock, Users, AlertCircle, CheckCircle } from "lucide-react";

interface SpaBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLightTheme: boolean;
  userName: string;
}

interface SpaBooking {
  id: string;
  guestName: string;
  suiteName: string;
  roomNumber: string;
  treatmentType: string;
  date: string;
  time: string;
  guests: number;
  price: number;
  status: string;
  createdAt: string;
}

const SPA_TREATMENTS = [
  { id: "hot-stone", name: "Obsidian Basalt Hot Stone Ritual", duration: "90 min", price: 320, desc: "A deep thermal massage using hand-carved warm obsidian stones and organic pine extracts to relieve physical and sensory tension." },
  { id: "clay-wrap", name: "Zero-Gravity Volcanic Clay Wrap", duration: "75 min", price: 280, desc: "An immersive body wrap utilizing silica-rich mineral clay from thermal springs to detoxify and nourish the epidermis." },
  { id: "sensory-pod", name: "Sensory Deprivation Sound Chamber", duration: "60 min", price: 190, desc: "A weightless floatation treatment in high-salinity hot spring pools paired with custom acoustic resonance frequencies." },
  { id: "mud-bath", name: "Thermal Mud Mineral Bath", duration: "45 min", price: 150, desc: "A private soak in carbonated mineral-rich spring mud infused with absolute lavender oil and gold dust." }
];

export default function SpaBookingModal({
  isOpen,
  onClose,
  isLightTheme,
  userName
}: SpaBookingModalProps) {
  const [userBookings, setUserBookings] = useState<any[]>([]);
  const [selectedBookingIdx, setSelectedBookingIdx] = useState(0);
  const [treatmentId, setTreatmentId] = useState(SPA_TREATMENTS[0].id);
  const [spaDate, setSpaDate] = useState("");
  const [spaTime, setSpaTime] = useState("10:00");
  const [guestsCount, setGuestsCount] = useState(1);
  const [specialWishes, setSpecialWishes] = useState("");
  
  const [spaError, setSpaError] = useState<string | null>(null);
  const [spaSuccess, setSpaSuccess] = useState(false);
  const [registeredSpas, setRegisteredSpas] = useState<SpaBooking[]>([]);
  const [lastBookedTicket, setLastBookedTicket] = useState<SpaBooking | null>(null);
  const [isReserving, setIsReserving] = useState(false);

  // Load bookings and existing spa reservations
  useEffect(() => {
    if (isOpen) {
      // Load suite bookings
      const storedRooms = localStorage.getItem("my_booked_rooms");
      let bookingsList: any[] = [];
      if (storedRooms) {
        try {
          bookingsList = JSON.parse(storedRooms);
        } catch {
          bookingsList = [];
        }
      }
      setUserBookings(bookingsList);

      if (bookingsList.length > 0) {
        setSelectedBookingIdx(0);
        setSpaDate(bookingsList[0].checkIn || "");
      }

      // Load spa bookings
      const storedSpas = localStorage.getItem("elite_spa_bookings") || "[]";
      try {
        setRegisteredSpas(JSON.parse(storedSpas));
      } catch {
        setRegisteredSpas([]);
      }

      setSpaSuccess(false);
      setSpaError(null);
    }
  }, [isOpen]);

  const handleBookingSelectionChange = (idx: number) => {
    setSelectedBookingIdx(idx);
    const booking = userBookings[idx];
    if (booking) {
      setSpaDate(booking.checkIn || "");
    }
  };

  const selectedTreatment = SPA_TREATMENTS.find(t => t.id === treatmentId) || SPA_TREATMENTS[0];
  const finalPrice = selectedTreatment.price * guestsCount;

  const handleSpaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSpaError(null);

    if (userBookings.length === 0) {
      setSpaError("You must possess an active suite booking to reserve a spa treatment.");
      return;
    }

    const booking = userBookings[selectedBookingIdx];
    if (!booking) {
      setSpaError("Please select a valid booking record.");
      return;
    }

    if (!spaDate) {
      setSpaError("Please supply a valid therapeutic date.");
      return;
    }

    // Check date constraints
    const checkInDate = new Date(booking.checkIn || "");
    const checkOutDate = new Date(booking.checkOut || "");
    const selectedDate = new Date(spaDate);

    checkInDate.setHours(0,0,0,0);
    checkOutDate.setHours(0,0,0,0);
    selectedDate.setHours(0,0,0,0);

    if (selectedDate < checkInDate || selectedDate > checkOutDate) {
      setSpaError(
        `Spa sessions are strictly restricted to the duration of your stay: ${booking.checkIn} to ${booking.checkOut}`
      );
      return;
    }

    setIsReserving(true);

    const newSpaRecord: SpaBooking = {
      id: `SPA-${Math.floor(100000 + Math.random() * 900000)}`,
      guestName: userName || "Distinguished Guest",
      suiteName: booking.suiteName,
      roomNumber: booking.roomNumber,
      treatmentType: selectedTreatment.name,
      date: spaDate,
      time: spaTime,
      guests: guestsCount,
      price: finalPrice,
      status: "Reserved",
      createdAt: new Date().toISOString().split("T")[0]
    };

    // Save spa booking
    const storedSpasJson = localStorage.getItem("elite_spa_bookings") || "[]";
    let allSpas = [];
    try {
      allSpas = JSON.parse(storedSpasJson);
    } catch {
      allSpas = [];
    }

    allSpas.push(newSpaRecord);
    localStorage.setItem("elite_spa_bookings", JSON.stringify(allSpas));
    setRegisteredSpas(allSpas);
    setLastBookedTicket(newSpaRecord);
    setSpaSuccess(true);
    setIsReserving(false);

    // Dispatch confirmation email
    const guestEmail = booking.email || "";
    if (guestEmail) {
      try {
        await fetch("/api/send-spa-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: guestEmail,
            guestName: userName,
            suiteName: booking.suiteName,
            treatmentType: selectedTreatment.name,
            date: spaDate,
            time: spaTime,
            guests: guestsCount,
            price: finalPrice
          })
        });
        console.log("✓ Spa email confirmation dispatched successfully.");
      } catch (err) {
        console.error("Failed to send spa email confirmation:", err);
      }
    }
  };

  const handleRemoveSpa = (id: string) => {
    const updated = registeredSpas.filter((s) => s.id !== id);
    localStorage.setItem("elite_spa_bookings", JSON.stringify(updated));
    setRegisteredSpas(updated);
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
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200]"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-xl border p-6 md:p-8 shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto scrollbar-thin ${
                isLightTheme
                  ? "bg-[#fbf9f6] border-[#786c5f]/30 text-[#2c2925]"
                  : "bg-[#0d0d0d] border border-[#99907c]/25 text-[#e5e2e1]"
              }`}
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className={`absolute top-4 right-4 text-[#99907c] ${
                  isLightTheme ? "hover:text-[#1f1a17]" : "hover:text-white"
                } transition-colors p-1 border border-transparent hover:border-[#99907c]/20`}
              >
                <X size={18} />
              </button>

              {/* Title Header */}
              <div className="text-center space-y-2 mb-6">
                <div className="flex justify-center mb-1">
                  <div
                    className={`p-3 border rounded-full ${
                      isLightTheme ? "border-[#8e6f20]/25 text-[#8e6f20]" : "border-[#f2ca50]/25 text-[#f2ca50]"
                    }`}
                  >
                    <Sparkles size={22} className="animate-pulse" />
                  </div>
                </div>
                <span
                  className={`text-[9px] font-mono tracking-[0.25em] uppercase block ${
                    isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                  }`}
                >
                  Volcanic Wellness Sanctuary
                </span>
                <h3
                  className={`font-serif text-2xl tracking-wide font-light ${
                    isLightTheme ? "text-[#1f1a17]" : "text-white"
                  }`}
                >
                  THERAPEUTIC SPA HEALING
                </h3>
              </div>

              {userBookings.length === 0 ? (
                <div className="text-center py-10 space-y-4">
                  <div className="flex justify-center">
                    <AlertCircle size={32} className="text-[#f2ca50]" />
                  </div>
                  <p
                    className={`text-xs max-w-sm mx-auto leading-relaxed ${
                      isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                    }`}
                  >
                    Spa bookings are strictly reserved for guests possessing an active suite reservation. Please book your suite first before coordinating therapeutic wellness services.
                  </p>
                  <button
                    onClick={onClose}
                    className={`py-2 px-6 font-mono text-xs uppercase tracking-wider border transition-all ${
                      isLightTheme
                        ? "border-[#8e6f20] text-[#8e6f20] hover:bg-[#8e6f20] hover:text-white"
                        : "border-[#f2ca50] text-[#f2ca50] hover:bg-[#f2ca50] hover:text-black"
                    }`}
                  >
                    Return to Sanctuary
                  </button>
                </div>
              ) : !spaSuccess ? (
                <form onSubmit={handleSpaSubmit} className="space-y-5">
                  {spaError && (
                    <div className="bg-red-950/20 border border-red-500/25 p-3 flex items-start space-x-2 text-red-200 text-xs font-mono">
                      <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                      <span>{spaError}</span>
                    </div>
                  )}

                  {/* Booking Selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                      Associate with Stay Booking
                    </label>
                    <select
                      value={selectedBookingIdx}
                      onChange={(e) => handleBookingSelectionChange(parseInt(e.target.value))}
                      className={`w-full border py-2.5 px-3 text-xs focus:outline-none ${
                        isLightTheme
                          ? "border-[#786c5f]/30 bg-[#fbf9f6] text-[#1f1a17]"
                          : "bg-[#131313] border-[#99907c]/30 text-white"
                      }`}
                    >
                      {userBookings.map((b, idx) => (
                        <option key={idx} value={idx}>
                          Suite {b.roomNumber} ({b.suiteName}) — {b.checkIn} to {b.checkOut}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Treatment Selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                      Select Spa Ritual Therapy
                    </label>
                    <div className="grid grid-cols-1 gap-2.5">
                      {SPA_TREATMENTS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTreatmentId(t.id)}
                          className={`p-3 border text-left flex flex-col space-y-1 transition-all ${
                            treatmentId === t.id
                              ? isLightTheme
                                ? "border-[#8e6f20] bg-[#8e6f20]/5"
                                : "border-[#f2ca50] bg-[#f2ca50]/5"
                              : isLightTheme
                              ? "border-[#786c5f]/15 bg-[#faf8f5] hover:bg-[#786c5f]/5"
                              : "border-[#99907c]/10 bg-white/[0.01] hover:bg-[#99907c]/5"
                          }`}
                        >
                          <div className="flex justify-between items-center w-full">
                            <span
                              className={`text-xs font-serif font-semibold ${
                                treatmentId === t.id ? (isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]") : ""
                              }`}
                            >
                              {t.name} ({t.duration})
                            </span>
                            <span className="text-xs font-mono font-medium">${t.price}</span>
                          </div>
                          <span
                            className={`text-[10px] leading-relaxed ${
                              isLightTheme ? "text-[#5c544d]" : "text-[#a6a196]"
                            }`}
                          >
                            {t.desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date, Time, and Guests */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1 col-span-1">
                      <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                        Date
                      </label>
                      <input
                        type="date"
                        value={spaDate}
                        min={userBookings[selectedBookingIdx]?.checkIn}
                        max={userBookings[selectedBookingIdx]?.checkOut}
                        onChange={(e) => setSpaDate(e.target.value)}
                        className={`w-full bg-transparent border py-2 px-3 text-xs focus:outline-none ${
                          isLightTheme ? "border-[#786c5f]/30 text-zinc-900" : "border-[#99907c]/30 text-white"
                        }`}
                      />
                    </div>

                    <div className="space-y-1 col-span-1">
                      <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                        Time Slot
                      </label>
                      <input
                        type="time"
                        value={spaTime}
                        onChange={(e) => setSpaTime(e.target.value)}
                        className={`w-full bg-transparent border py-2 px-3 text-xs focus:outline-none ${
                          isLightTheme ? "border-[#786c5f]/30 text-zinc-900" : "border-[#99907c]/30 text-white"
                        }`}
                      />
                    </div>

                    <div className="space-y-1 col-span-1">
                      <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase block">
                        Guests
                      </label>
                      <select
                        value={guestsCount}
                        onChange={(e) => setGuestsCount(parseInt(e.target.value))}
                        className={`w-full bg-transparent border py-2 px-3 text-xs focus:outline-none ${
                          isLightTheme ? "border-[#786c5f]/30 text-zinc-900" : "border-[#99907c]/30 text-white"
                        }`}
                      >
                        {[1, 2, 3, 4].map((num) => (
                          <option key={num} value={num} className={isLightTheme ? "text-zinc-900" : "text-black"}>
                            {num} {num === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Pricing Summary */}
                  <div
                    className={`p-3.5 border ${
                      isLightTheme ? "border-[#786c5f]/15 bg-[#786c5f]/5" : "border-[#99907c]/15 bg-white/[0.01]"
                    } flex justify-between items-center text-xs font-mono`}
                  >
                    <div className="space-y-0.5">
                      <span className="block opacity-75 uppercase text-[9px] tracking-wider">Estimated Therapy Fee</span>
                      <span className={`text-[10px] ${isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"}`}>
                        ${selectedTreatment.price} &times; {guestsCount} {guestsCount === 1 ? "Guest" : "Guests"}
                      </span>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-base font-bold font-mono ${
                          isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                        }`}
                      >
                        ${finalPrice}
                      </span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isReserving}
                    className={`w-full py-3 font-mono text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center space-x-2 ${
                      isLightTheme
                        ? "bg-[#8e6f20] text-white hover:bg-[#8e6f20]/90"
                        : "bg-[#f2ca50] text-black hover:bg-[#f2ca50]/90"
                    }`}
                  >
                    {isReserving ? "Orchestrating..." : "Confirm Spa Reservation"}
                  </button>
                </form>
              ) : (
                /* Success screen */
                <div className="space-y-6 text-center">
                  <div className="flex justify-center">
                    <CheckCircle size={44} className="text-[#f2ca50]" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg text-white tracking-wide">SPA TREATMENT ENROLLED</h4>
                    <p
                      className={`text-xs mt-1 max-w-sm mx-auto leading-relaxed ${
                        isLightTheme ? "text-[#5c544d]" : "text-[#c9c6bf]"
                      }`}
                    >
                      Your volcanic healing session is securely enrolled in our registry. A digital parchment ticket has been dispatched to your email coordinates.
                    </p>
                  </div>

                  {/* Golden ticket view */}
                  {lastBookedTicket && (
                    <div
                      className={`max-w-md mx-auto p-5 border text-left font-mono relative ${
                        isLightTheme
                          ? "bg-[#faf8f5] border-[#8e6f20]/30 text-zinc-900"
                          : "bg-[#111113] border-[#f2ca50]/20 text-white"
                      }`}
                    >
                      <div className="absolute top-0 right-0 p-2 text-[8px] border-l border-b opacity-45 uppercase">
                        Sovereign pass
                      </div>
                      <div
                        className={`border-b pb-3 mb-3 text-[10px] tracking-wider uppercase ${
                          isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/10"
                        }`}
                      >
                        Active Spa Voucher
                      </div>
                      <div className="grid grid-cols-2 gap-y-2.5 text-xs">
                        <div>
                          <span className="block text-[8px] uppercase opacity-65">Orchestration ID</span>
                          <span className="font-semibold">{lastBookedTicket.id}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] uppercase opacity-65">Guest Name</span>
                          <span className="font-semibold">{lastBookedTicket.guestName}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] uppercase opacity-65">Treatment Ritual</span>
                          <span className="font-semibold text-amber-500">{lastBookedTicket.treatmentType}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] uppercase opacity-65">Linked Suite</span>
                          <span className="font-semibold">Suite {lastBookedTicket.roomNumber}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] uppercase opacity-65">Date & Time</span>
                          <span className="font-semibold">
                            {lastBookedTicket.date} @ {lastBookedTicket.time}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[8px] uppercase opacity-65">Guests & Fee</span>
                          <span className="font-semibold">
                            {lastBookedTicket.guests} {lastBookedTicket.guests === 1 ? "Guest" : "Guests"} (${lastBookedTicket.price})
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setSpaSuccess(false)}
                    className={`py-2 px-6 font-mono text-[10px] uppercase tracking-wider border cursor-pointer ${
                      isLightTheme ? "border-[#8e6f20] text-[#8e6f20]" : "border-[#f2ca50] text-[#f2ca50]"
                    }`}
                  >
                    Reserve Another Session
                  </button>
                </div>
              )}

              {/* Orchestrations Registry List */}
              {registeredSpas.length > 0 && (
                <div className="mt-8 border-t pt-6">
                  <h4
                    className={`text-[10px] font-mono tracking-widest uppercase mb-4 ${
                      isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"
                    }`}
                  >
                    Your Volcanic Spa Orchestrations ({registeredSpas.length})
                  </h4>
                  <div className="space-y-3 max-h-48 overflow-y-auto scrollbar-thin">
                    {registeredSpas.map((s) => (
                      <div
                        key={s.id}
                        className={`p-3.5 border flex items-center justify-between text-xs font-mono relative ${
                          isLightTheme
                            ? "bg-[#faf8f5] border-[#786c5f]/15 hover:border-[#8e6f20]/45"
                            : "bg-[#111113] border-[#99907c]/10 hover:border-amber-500/20"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <span className="font-serif font-bold">{s.treatmentType}</span>
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded border ${
                                isLightTheme
                                  ? "border-[#8e6f20]/20 text-[#8e6f20] bg-[#8e6f20]/5"
                                  : "border-[#f2ca50]/20 text-[#f2ca50] bg-[#f2ca50]/5"
                              }`}
                            >
                              Suite {s.roomNumber}
                            </span>
                          </div>
                          <div className="text-[10px] opacity-70">
                            <span>{s.date} @ {s.time}</span>
                            <span className="mx-1.5">&bull;</span>
                            <span>
                              {s.guests} {s.guests === 1 ? "Guest" : "Guests"}
                            </span>
                            <span className="mx-1.5">&bull;</span>
                            <span className="text-amber-500 font-semibold">${s.price}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveSpa(s.id)}
                          className="text-red-500 hover:text-red-600 transition-colors text-[10px] tracking-wider uppercase border border-red-500/10 hover:border-red-500/20 px-2 py-1"
                        >
                          Cancel
                        </button>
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
  );
}
