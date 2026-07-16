import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, X, ArrowRight, CornerDownLeft, Loader2, Volume2, VolumeX, Sparkles, Utensils, Car, Sliders, CheckCircle2, ConciergeBell, LogOut, Key, ShieldCheck } from "lucide-react";
import { Message } from "../types";

interface AIAgentProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  roomNumber: string;
  suiteName: string;
  onCheckoutSuccess?: () => void;
}

export default function AIAgent({ isOpen, onClose, userName, roomNumber, suiteName, onCheckoutSuccess }: AIAgentProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Checkout states
  const [checkoutStep, setCheckoutStep] = useState<"none" | "form" | "confirm" | "success">("none");
  const [checkoutRoom, setCheckoutRoom] = useState("");
  const [checkoutPass, setCheckoutPass] = useState("");
  const [generatedPass, setGeneratedPass] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Quick action success screens
  const [actionSuccess, setActionSuccess] = useState<"none" | "service" | "taxi" | "climate">("none");
  const [isQuickActionsExpanded, setIsQuickActionsExpanded] = useState(false);

  // Conversational Email Confirmation States
  const [lastBookedTaxi, setLastBookedTaxi] = useState<{
    taxiType: "rolls" | "mercedes" | "rover";
    taxiLocation: string;
    date: string;
    time: string;
    price: number;
    isPrebookArrival: boolean;
  } | null>(null);
  const [taxiConfirmState, setTaxiConfirmState] = useState<"none" | "awaiting_consent" | "awaiting_email_input" | "awaiting_registered_email_approval">("none");
  const [suggestedEmail, setSuggestedEmail] = useState<string>("");

  // Pending Taxi Booking State
  const [pendingTaxi, setPendingTaxi] = useState<{
    taxiType: "rolls" | "mercedes" | "rover";
    taxiLocation: string;
    date: string;
    time: string;
    price: number;
    isPrebookArrival: boolean;
  } | null>(null);

  const [hasGoldPass, setHasGoldPass] = useState(false);
  const [hasElitePass, setHasElitePass] = useState(false);

  useEffect(() => {
    if (userName) {
      const gold = localStorage.getItem(`has_gold_pass_${userName.trim().toLowerCase()}`) === "true";
      const elite = localStorage.getItem(`has_elite_pass_${userName.trim().toLowerCase()}`) === "true";
      setHasGoldPass(gold);
      setHasElitePass(elite);
    }
  }, [userName, isOpen]);

  // Initialize welcome message dynamically
  useEffect(() => {
    setMessages([
      {
        id: "welcome-agent",
        role: "assistant",
        content: `Greetings, ${userName}. I am your Suite AI Agent for Room ${roomNumber} (${suiteName}). I am at your service during your stay to assist with room service requests, private chauffeur taxi bookings, and adjusting suite settings. How may I coordinate your sanctuary comforts today?`,
        timestamp: new Date()
      }
    ]);
  }, [userName, roomNumber, suiteName]);

  // Voice Speaker helper function
  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const elegantVoice = voices.find(v => v.lang.startsWith("en-GB")) || voices.find(v => v.lang.startsWith("en-US"));
      if (elegantVoice) {
        utterance.voice = elegantVoice;
      }
      utterance.pitch = 1.02;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const getGuestEmail = (): string => {
    if (userName) {
      const normalized = userName.trim().toLowerCase();
      try {
        const profilesJson = localStorage.getItem("sovereign_user_profiles");
        if (profilesJson) {
          const profilesMap = JSON.parse(profilesJson);
          if (profilesMap[normalized] && profilesMap[normalized].email) {
            return profilesMap[normalized].email;
          }
        }
      } catch (e) {
        console.error("Error reading sovereign_user_profiles:", e);
      }
    }

    if (roomNumber) {
      try {
        const dbJson = localStorage.getItem("elite_room_db");
        if (dbJson) {
          const db = JSON.parse(dbJson);
          const match = db.find((r: any) => String(r.roomNumber).trim() === String(roomNumber).trim());
          if (match && match.email) {
            return match.email;
          }
        }
      } catch (e) {
        console.error("Error reading elite_room_db:", e);
      }
    }

    return "";
  };

  // Speak when new assistant message arrives
  useEffect(() => {
    if (messages.length > 0 && voiceEnabled && isOpen && checkoutStep === "none") {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === "assistant") {
        speak(lastMsg.content);
      }
    }
  }, [messages, voiceEnabled, isOpen, checkoutStep]);

  // Cleanup speech synthesis on close or unmount
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isOpen]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const dispatchTaxiEmail = (emailAddress: string) => {
    if (!lastBookedTaxi) return;
    
    fetch("/api/send-taxi-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: emailAddress,
        guestName: userName,
        suiteName: suiteName,
        taxiType: lastBookedTaxi.taxiType,
        taxiLocation: lastBookedTaxi.taxiLocation,
        date: lastBookedTaxi.date,
        time: lastBookedTaxi.time,
        price: lastBookedTaxi.price,
        isPrebookArrival: lastBookedTaxi.isPrebookArrival
      })
    })
    .then((res) => res.json())
    .then((data) => {
      console.log("✓ Conversational taxi email dispatched:", data);
    })
    .catch((err) => {
      console.error("Failed to dispatch conversational taxi email:", err);
    });

    setTaxiConfirmState("none");

    const assistantMsg: Message = {
      id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      role: "assistant",
      content: `✓ **CONFIRMATION DISPATCHED**\n\nThe cryptographic transportation itinerary has been sent to **${emailAddress}**. Safe travels, and let me know if there are other comforts I can coordinate!`,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, assistantMsg]);
  };

  const handleConfirmTaxi = (taxiDataOverride?: {
    taxiType: "rolls" | "mercedes" | "rover";
    taxiLocation: string;
    date: string;
    time: string;
    price: number;
    isPrebookArrival: boolean;
  }) => {
    const taxiToBook = taxiDataOverride || pendingTaxi;
    if (!taxiToBook) return;

    // Create the final taxi record
    const newTaxiRecord = {
      id: `TX-${Math.floor(100000 + Math.random() * 900000)}`,
      guestName: userName,
      suiteName: suiteName,
      roomNumber: roomNumber,
      taxiType: taxiToBook.taxiType,
      taxiLocation: taxiToBook.taxiLocation,
      date: taxiToBook.date,
      time: taxiToBook.time,
      isPrebookArrival: taxiToBook.isPrebookArrival,
      price: taxiToBook.price,
      status: "Orchestrated",
      createdAt: new Date().toISOString().split("T")[0]
    };

    // Save to localStorage under "elite_taxi_bookings"
    const storedTaxisJson = localStorage.getItem("elite_taxi_bookings") || "[]";
    let allTaxis = [];
    try {
      allTaxis = JSON.parse(storedTaxisJson);
    } catch {
      allTaxis = [];
    }

    allTaxis.push(newTaxiRecord);
    localStorage.setItem("elite_taxi_bookings", JSON.stringify(allTaxis));
    
    // Set last booked taxi details for email dispatch
    setLastBookedTaxi(newTaxiRecord);

    // Clear pending state
    setPendingTaxi(null);

    // Check if there is a registered email
    const registeredEmail = getGuestEmail();
    setSuggestedEmail(registeredEmail || "");
    setTaxiConfirmState("awaiting_consent");

    // Add confirmation message to chat asking if they need an email confirmation
    const successMsg: Message = {
      id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      role: "assistant",
      content: `✦ PRIVATE CHAUFFEUR BOOKED SUCCESSFULLY ✦\n\nYour luxury transport has been registered to your suite billing ledger.\n\n• Vehicle: ${newTaxiRecord.taxiType === "rolls" ? "Sovereign Rolls-Royce Phantom" : newTaxiRecord.taxiType === "rover" ? "Range Rover Autobiography" : "Mercedes-Benz S-Class"}\n• Route: ${newTaxiRecord.taxiLocation}\n• Date: ${newTaxiRecord.date} at ${newTaxiRecord.time}\n• Rate: $${newTaxiRecord.price} USD (Discounts applied)\n• Booking Ref: ${newTaxiRecord.id}\n\nOur private chauffeur will meet you at the scheduled location and time. Safe travels!\n\n**Would you like me to send an email confirmation for this chauffeur booking?**`,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, successMsg]);
    triggerActionSuccess("taxi");
  };

  const handleCancelTaxi = () => {
    setPendingTaxi(null);
    const cancelMsg: Message = {
      id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      role: "assistant",
      content: "The chauffeur arrangement request has been safely withdrawn. Let me know if you would like to coordinate any other comforts for your stay.",
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, cancelMsg]);
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const textLower = textToSend.toLowerCase();

    // Intercept if we are in a taxi conversational confirmation state
    if (taxiConfirmState !== "none" && lastBookedTaxi) {
      setTimeout(() => {
        setIsLoading(false);
        if (taxiConfirmState === "awaiting_consent") {
          const isYes = textLower.includes("yes") || textLower.includes("yeah") || textLower.includes("yep") || textLower.includes("sure") || textLower.includes("please") || textLower.includes("ok") || textLower.includes("y") || textLower.includes("send") || textLower.includes("correct");
          const isNo = textLower.includes("no") || textLower.includes("nope") || textLower.includes("not needed") || textLower.includes("n") || textLower.includes("dont") || textLower.includes("don't");

          if (isYes) {
            if (suggestedEmail) {
              setTaxiConfirmState("awaiting_registered_email_approval");
              const assistantMsg: Message = {
                id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                role: "assistant",
                content: `Splendid! I found your registered email address as **${suggestedEmail}**. Would you like me to send the confirmation there, or should we use a different email address?`,
                timestamp: new Date()
              };
              setMessages((prev) => [...prev, assistantMsg]);
            } else {
              setTaxiConfirmState("awaiting_email_input");
              const assistantMsg: Message = {
                id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                role: "assistant",
                content: `Certainly! Please enter the email address where you would like the chauffeur confirmation sent.`,
                timestamp: new Date()
              };
              setMessages((prev) => [...prev, assistantMsg]);
            }
          } else if (isNo) {
            setTaxiConfirmState("none");
            const assistantMsg: Message = {
              id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              role: "assistant",
              content: `Understood. Your booking is safely registered. No email confirmation will be sent. Let me know if you would like to order room service or adjust suite settings!`,
              timestamp: new Date()
            };
            setMessages((prev) => [...prev, assistantMsg]);
          } else {
            const assistantMsg: Message = {
              id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              role: "assistant",
              content: `I want to make sure you have everything you need. Would you like me to send an email confirmation for this chauffeur booking? (Simply reply with "yes" or "no")`,
              timestamp: new Date()
            };
            setMessages((prev) => [...prev, assistantMsg]);
          }
        } 
        else if (taxiConfirmState === "awaiting_registered_email_approval") {
          const isYes = textLower.includes("yes") || textLower.includes("there") || textLower.includes("send") || textLower.includes("correct") || textLower.includes("yeah") || textLower.includes("y") || textLower.includes("sure") || textLower.includes("please");
          const emailMatch = textToSend.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);

          if (emailMatch) {
            const chosenEmail = emailMatch[0];
            dispatchTaxiEmail(chosenEmail);
          } else if (isYes) {
            dispatchTaxiEmail(suggestedEmail);
          } else if (textLower.includes("different") || textLower.includes("no") || textLower.includes("change") || textLower.includes("other")) {
            setTaxiConfirmState("awaiting_email_input");
            const assistantMsg: Message = {
              id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              role: "assistant",
              content: `Understood. Please provide the different email address you would like to use.`,
              timestamp: new Date()
            };
            setMessages((prev) => [...prev, assistantMsg]);
          } else {
            const assistantMsg: Message = {
              id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              role: "assistant",
              content: `Shall I send the confirmation to your registered email **${suggestedEmail}**, or would you like to provide a different email address?`,
              timestamp: new Date()
            };
            setMessages((prev) => [...prev, assistantMsg]);
          }
        } 
        else if (taxiConfirmState === "awaiting_email_input") {
          const emailMatch = textToSend.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
          if (emailMatch) {
            const chosenEmail = emailMatch[0];
            dispatchTaxiEmail(chosenEmail);
          } else {
            const assistantMsg: Message = {
              id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
              role: "assistant",
              content: `That does not appear to be a valid email address. Please type a valid email (e.g. guest@example.com) to receive your confirmation.`,
              timestamp: new Date()
            };
            setMessages((prev) => [...prev, assistantMsg]);
          }
        }
      }, 1000);
      return;
    }

    // Intercept taxi requests to display our custom interactive booking card
    if (textLower.includes("taxi") || textLower.includes("chauffeur") || textLower.includes("car") || textLower.includes("cab") || textLower.includes("airport") || textLower.includes("ride") || textLower.includes("drive")) {
      setTimeout(() => {
        // Parse taxi details
        let parsedType: "rolls" | "mercedes" | "rover" = "mercedes";
        if (textLower.includes("rolls") || textLower.includes("royce") || textLower.includes("phantom")) {
          parsedType = "rolls";
        } else if (textLower.includes("rover") || textLower.includes("range")) {
          parsedType = "rover";
        }

        let parsedLocation = "Airport Transfer (Drop-off)";
        let isArrival = false;
        if (textLower.includes("arrival") || textLower.includes("pick") || textLower.includes("from airport") || textLower.includes("to suite")) {
          parsedLocation = "Airport Transfer (Arrival)";
          isArrival = true;
        } else if (textLower.includes("to airport") || textLower.includes("airport drop")) {
          parsedLocation = "Airport Transfer (Drop-off)";
        } else if (textLower.includes("custom") || textLower.includes("dinner") || textLower.includes("city")) {
          parsedLocation = "Custom Bespoke Ride";
        }

        const todayStr = new Date().toISOString().split("T")[0];

        const base = parsedType === "rolls" ? 150 : parsedType === "mercedes" ? 95 : 120;
        const discount = hasElitePass ? base : hasGoldPass ? Math.round(base * 0.25) : 0;
        const finalPrice = base - discount;

        setPendingTaxi({
          taxiType: parsedType,
          taxiLocation: parsedLocation,
          date: todayStr,
          time: "20:00",
          price: finalPrice,
          isPrebookArrival: isArrival
        });

        const assistantMsg: Message = {
          id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          role: "assistant",
          content: "I would be delighted to orchestrate a private chauffeur for your transport. Here is the custom routing ledger and pricing breakdown for your confirmation:",
          timestamp: new Date()
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setIsLoading(false);
      }, 1000);
      return;
    }

    try {
      const response = await fetch("/api/in-room-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomNumber,
          suiteName,
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with in-room AI Agent.");
      }

      const data = await response.json();
      const assistantMsg: Message = {
        id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        role: "assistant",
        content: data.text,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.warn("API route failed. Falling back to in-room companion simulation:", err);
      // Fallback elegant simulation
      setTimeout(() => {
        let responseText = `Understood for Suite ${roomNumber}. `;
        
        if (textLower.includes("service") || textLower.includes("caviar") || textLower.includes("breakfast") || textLower.includes("champagne") || textLower.includes("egg")) {
          responseText += "I am orchestrating your gourmet Room Service request. Our culinary team has been notified, and your selection will be served within 20 minutes with a chilled glass of water.";
          triggerActionSuccess("service");
        } else if (textLower.includes("climate") || textLower.includes("temperature") || textLower.includes("adjust") || textLower.includes("degree")) {
          responseText += `The digital dampers for Suite ${roomNumber} have adjusted beautifully to your requested comfort levels. Air purity levels have been optimized to 99.8%.`;
          triggerActionSuccess("climate");
        } else {
          responseText += "Your in-room comfort request is logged. Housekeeping and Butler services have received the instructions directly, ensuring absolute relaxation during your stay.";
        }

        const assistantMsg: Message = {
          id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          role: "assistant",
          content: responseText,
          timestamp: new Date()
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }, 1200);
    } finally {
      setIsLoading(false);
    }
  };

  const triggerActionSuccess = (type: "service" | "taxi" | "climate") => {
    setActionSuccess(type);
    setTimeout(() => {
      setActionSuccess("none");
    }, 4000);
  };

  const handleRequestCheckoutPass = () => {
    // Generate a beautiful, safe pass "given to you at the time of your checkout"
    const pin = Math.floor(1000 + Math.random() * 9000);
    const pass = `LOBS-${roomNumber}-${pin}`;
    setGeneratedPass(pass);
    setCheckoutStep("confirm");
    setCheckoutError(null);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);

    const cleanInputRoom = checkoutRoom.trim();
    const cleanInputPass = checkoutPass.trim();

    if (cleanInputRoom !== roomNumber) {
      setCheckoutError("Invalid Room Number entered. Please check your assigned room.");
      return;
    }

    if (cleanInputPass !== generatedPass) {
      setCheckoutError("The Checkout Pass is invalid. Please make sure it matches the pass given to you.");
      return;
    }

    setIsCheckingOut(true);

    // Luxury checkout delay simulation
    setTimeout(() => {
      setIsCheckingOut(false);
      setCheckoutStep("success");
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[140]"
          />

          {/* AI Agent Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 210 }}
            className="fixed top-0 bottom-0 right-0 w-full sm:w-[480px] bg-gradient-to-b from-[#101013]/93 via-[#0c0c0e]/95 to-[#050506]/98 backdrop-blur-3xl border-l border-amber-500/20 z-[150] flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="p-6 border-b border-amber-500/10 flex items-center justify-between bg-gradient-to-r from-amber-950/25 via-amber-950/5 to-transparent backdrop-blur-md">
              <div className="flex items-center space-x-3">
                <div className="relative p-2.5 border border-amber-500/30 rounded-full bg-[#111113] shadow-inner">
                  <ConciergeBell size={18} className="text-amber-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-serif text-lg tracking-wide text-white font-medium">Suite AI Agent</h3>
                  <p className="text-[10px] font-mono tracking-widest text-amber-300 uppercase opacity-90">Room {roomNumber} • {suiteName}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={`p-1.5 transition-colors border border-transparent hover:border-amber-500/20 ${
                    voiceEnabled ? "text-amber-400" : "text-[#99907c]"
                  }`}
                  title={voiceEnabled ? "Mute Voice" : "Unmute Voice"}
                >
                  {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 text-[#99907c] hover:text-amber-400 transition-colors border border-transparent hover:border-amber-500/20"
                  aria-label="Close Companion"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Standard In-Room Chat Mode */}
            {checkoutStep === "none" && (
              <>
                {/* In-Room Action Notification Card (Fades in on triggers) */}
                <AnimatePresence>
                  {actionSuccess !== "none" && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="mx-6 mt-4 p-4 border border-emerald-500/30 bg-emerald-950/30 flex items-start space-x-3 text-emerald-300"
                    >
                      <CheckCircle2 size={18} className="shrink-0 mt-0.5 animate-bounce text-emerald-400" />
                      <div className="text-xs">
                        <span className="font-mono font-bold uppercase tracking-wider block text-[10px] text-emerald-400 mb-0.5">
                          {actionSuccess === "service" ? "Room Service Confirmed" : actionSuccess === "taxi" ? "Chauffeur Dispatched" : "Suite Climate Adjusted"}
                        </span>
                        <span>
                          {actionSuccess === "service" && `Our Master Chef has accepted the order for Suite ${roomNumber}. Standard delivery is 20 minutes.`}
                          {actionSuccess === "taxi" && `Your private Mercedes Chauffeur taxi has been scheduled successfully. Arrival details logged.`}
                          {actionSuccess === "climate" && `Thermostat of Suite ${roomNumber} is actively setting the climate to your desired levels.`}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Quick Micro-Controls Header (Luxurious & Retractable on Hover) */}
                <div 
                  onMouseEnter={() => setIsQuickActionsExpanded(true)}
                  onMouseLeave={() => setIsQuickActionsExpanded(false)}
                  className="px-6 pt-4 transition-all duration-300"
                >
                  <AnimatePresence mode="wait">
                    {!isQuickActionsExpanded ? (
                      <motion.div
                        key="collapsed-actions"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex justify-center py-2 select-none cursor-pointer"
                      >
                        <div className="flex items-center justify-center space-x-2 text-[9px] font-mono tracking-[0.25em] text-[#99907c]/60 hover:text-amber-400 transition-colors duration-300 uppercase">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500/50 animate-pulse" />
                          <span>Suite Controls</span>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="expanded-actions"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ type: "spring", stiffness: 350, damping: 25 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 pb-2">
                          <button
                            onClick={() => handleSend("Order morning breakfast and fresh coffee room service")}
                            className="p-2.5 border border-amber-500/10 hover:border-amber-500/30 bg-[#121215]/80 hover:bg-amber-500/[0.03] rounded-xl transition-all text-center flex flex-col items-center space-y-1.5 group shadow-sm hover:shadow-md cursor-pointer"
                          >
                            <Utensils size={14} className="text-amber-400 group-hover:scale-110 transition-transform duration-300" />
                            <span className="text-[9px] font-mono uppercase tracking-widest text-[#99907c] group-hover:text-amber-300 transition-colors duration-300">Service</span>
                          </button>
                          <button
                            onClick={() => handleSend("Book a premium Mercedes S-Class airport taxi for tonight")}
                            className="p-2.5 border border-amber-500/10 hover:border-amber-500/30 bg-[#121215]/80 hover:bg-amber-500/[0.03] rounded-xl transition-all text-center flex flex-col items-center space-y-1.5 group shadow-sm hover:shadow-md cursor-pointer"
                          >
                            <Car size={14} className="text-amber-400 group-hover:scale-110 transition-transform duration-300" />
                            <span className="text-[9px] font-mono uppercase tracking-widest text-[#99907c] group-hover:text-amber-300 transition-colors duration-300">Taxi</span>
                          </button>
                          <button
                            onClick={() => handleSend("Adjust suite temperature to 21 degrees and check air purity")}
                            className="p-2.5 border border-amber-500/10 hover:border-amber-500/30 bg-[#121215]/80 hover:bg-amber-500/[0.03] rounded-xl transition-all text-center flex flex-col items-center space-y-1.5 group shadow-sm hover:shadow-md cursor-pointer"
                          >
                            <Sliders size={14} className="text-amber-400 group-hover:scale-110 transition-transform duration-300" />
                            <span className="text-[9px] font-mono uppercase tracking-widest text-[#99907c] group-hover:text-amber-300 transition-colors duration-300">Climate</span>
                          </button>
                          <button
                            onClick={() => setCheckoutStep("form")}
                            className="p-2.5 border border-rose-500/10 hover:border-rose-500/30 bg-[#121215]/80 hover:bg-rose-500/[0.03] rounded-xl transition-all text-center flex flex-col items-center space-y-1.5 group shadow-sm hover:shadow-md cursor-pointer"
                          >
                            <LogOut size={14} className="text-rose-400 group-hover:scale-110 transition-transform duration-300" />
                            <span className="text-[9px] font-mono uppercase tracking-widest text-[#99907c] group-hover:text-rose-300 transition-colors duration-300">Check Out</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
 
                {/* Message Area */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
                  {messages.map((m) => (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 12, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`max-w-[85%] flex items-start space-x-3.5 ${m.role === "user" ? "flex-row-reverse space-x-reverse" : "flex-row"}`}>
                        {m.role === "assistant" && (
                          <div className="p-2 rounded-full border border-amber-500/25 bg-[#141416] text-amber-400 shrink-0 shadow-lg shadow-amber-500/5 flex items-center justify-center">
                            <ConciergeBell size={14} className="animate-pulse" />
                          </div>
                        )}
                        <div
                          className={`p-4 text-[13px] leading-relaxed shadow-[0_8px_30px_rgba(0,0,0,0.3)] backdrop-blur-md transition-all ${
                            m.role === "user"
                              ? "bg-gradient-to-br from-amber-600/15 via-amber-700/10 to-amber-900/5 text-amber-50 border border-amber-500/25 rounded-2xl rounded-tr-none shadow-amber-950/10"
                              : "bg-gradient-to-b from-[#16161a]/95 to-[#0e0e11]/98 text-[#eceae6] border border-white/[0.04] border-l-[3px] border-l-amber-500/95 rounded-2xl rounded-tl-none shadow-black/40"
                          }`}
                        >
                          <p className="whitespace-pre-line font-sans font-normal text-white/90 leading-relaxed tracking-normal">{m.content}</p>
                          <span className="block mt-2.5 text-[9px] font-mono text-[#99907c]/80 text-right tracking-wider select-none">
                            {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
 
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex items-start space-x-3.5">
                        <div className="p-2 rounded-full border border-amber-500/25 bg-[#141416] text-amber-400 shrink-0 shadow-lg shadow-amber-500/5 flex items-center justify-center">
                          <Loader2 size={14} className="animate-spin text-amber-400" />
                        </div>
                        <div className="p-4 bg-[#141416]/90 border border-[#2b2518] text-[#99907c] rounded-2xl rounded-tl-none shadow-xl flex items-center space-x-2 text-[13px]">
                          <span className="font-mono tracking-widest text-[10px] uppercase animate-pulse">Orchestrating...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {pendingTaxi && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-5 border border-amber-500/25 bg-[#141416]/95 rounded-2xl space-y-4 shadow-2xl shadow-black/60 relative overflow-hidden"
                    >
                      <div className="absolute top-0 left-0 w-1 h-full bg-amber-500" />
                      
                      <div className="flex items-center space-x-2.5">
                        <Car className="text-amber-400 shrink-0" size={18} />
                        <h4 className="font-serif text-sm font-medium text-white tracking-wide uppercase">Coordinate Private Chauffeur</h4>
                      </div>

                      <div className="space-y-3.5 text-xs text-[#e5e2e1]">
                        {/* Vehicle Selector */}
                        <div className="flex flex-col space-y-1">
                          <label className="text-[10px] font-mono uppercase text-[#99907c]">Vehicle Selection</label>
                          <select
                            value={pendingTaxi.taxiType}
                            onChange={(e) => {
                              const newType = e.target.value as "rolls" | "mercedes" | "rover";
                              const base = newType === "rolls" ? 150 : newType === "mercedes" ? 95 : 120;
                              const discount = hasElitePass ? base : hasGoldPass ? Math.round(base * 0.25) : 0;
                              setPendingTaxi(prev => prev ? {
                                ...prev,
                                taxiType: newType,
                                price: base - discount
                              } : null);
                            }}
                            className="bg-[#121214] border border-amber-500/15 rounded px-2.5 py-1.5 outline-none text-white focus:border-amber-500/40 cursor-pointer"
                          >
                            <option value="mercedes">Mercedes-Benz S-Class ($95)</option>
                            <option value="rolls">Sovereign Rolls-Royce Phantom ($150)</option>
                            <option value="rover">Range Rover Autobiography ($120)</option>
                          </select>
                        </div>

                        {/* Destination */}
                        <div className="flex flex-col space-y-1">
                          <label className="text-[10px] font-mono uppercase text-[#99907c]">Destination / Route</label>
                          <input
                            type="text"
                            value={pendingTaxi.taxiLocation}
                            onChange={(e) => {
                              const newLoc = e.target.value;
                              setPendingTaxi(prev => prev ? {
                                ...prev,
                                taxiLocation: newLoc
                              } : null);
                            }}
                            className="bg-[#121214] border border-amber-500/15 rounded px-2.5 py-1.5 outline-none text-white focus:border-amber-500/40"
                          />
                        </div>

                        {/* Date and Time */}
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col space-y-1">
                            <label className="text-[10px] font-mono uppercase text-[#99907c]">Date</label>
                            <input
                              type="date"
                              value={pendingTaxi.date}
                              onChange={(e) => {
                                const newDate = e.target.value;
                                setPendingTaxi(prev => prev ? {
                                  ...prev,
                                  date: newDate
                                } : null);
                              }}
                              className="bg-[#121214] border border-amber-500/15 rounded px-2.5 py-1.5 outline-none text-white focus:border-amber-500/40 text-center"
                            />
                          </div>
                          <div className="flex flex-col space-y-1">
                            <label className="text-[10px] font-mono uppercase text-[#99907c]">Time</label>
                            <input
                              type="time"
                              value={pendingTaxi.time}
                              onChange={(e) => {
                                const newTime = e.target.value;
                                setPendingTaxi(prev => prev ? {
                                  ...prev,
                                  time: newTime
                                } : null);
                              }}
                              className="bg-[#121214] border border-amber-500/15 rounded px-2.5 py-1.5 outline-none text-white focus:border-amber-500/40 text-center"
                            />
                          </div>
                        </div>
                        
                        {/* Price Display */}
                        <div className="border-t border-dashed border-white/10 pt-3 flex flex-col space-y-1">
                          <div className="flex justify-between text-xs text-[#99907c]">
                            <span>Base Fare:</span>
                            <span className="line-through font-mono">
                              ${pendingTaxi.taxiType === "rolls" ? 150 : pendingTaxi.taxiType === "mercedes" ? 95 : 120}
                            </span>
                          </div>
                          {(hasElitePass || hasGoldPass) && (
                            <div className="flex justify-between text-xs text-emerald-400">
                              <span>Sovereign Discount:</span>
                              <span className="font-mono">
                                -${hasElitePass ? (pendingTaxi.taxiType === "rolls" ? 150 : pendingTaxi.taxiType === "mercedes" ? 95 : 120) : Math.round((pendingTaxi.taxiType === "rolls" ? 150 : pendingTaxi.taxiType === "mercedes" ? 95 : 120) * 0.25)} ({hasElitePass ? "Elite 100%" : "Gold 25%"})
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between items-center text-sm font-semibold border-t border-white/5 pt-2 mt-1">
                            <span className="text-white font-serif">Estimated Total:</span>
                            <span className="text-amber-400 font-mono text-base">${pendingTaxi.price} USD</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 flex space-x-3">
                        <button
                          type="button"
                          onClick={handleCancelTaxi}
                          className="flex-1 py-2.5 border border-[#99907c]/20 hover:border-white text-[10px] font-mono tracking-widest uppercase transition-all text-[#99907c] hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmTaxi()}
                          className="flex-1 py-2.5 bg-[#f2ca50] hover:bg-[#d4af37] text-[#3c2f00] text-[10px] font-mono tracking-widest uppercase font-bold transition-all"
                        >
                          Confirm Booking
                        </button>
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
 

 
                {/* Input Form */}
                <div className="p-4 border-t border-amber-500/10 bg-[#0c0c0e]/95 backdrop-blur-md">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend(input);
                    }}
                    className="relative flex items-center bg-[#141416]/90 border border-amber-500/15 rounded-xl px-4 py-2.5 focus-within:border-amber-400/50 focus-within:shadow-lg focus-within:shadow-amber-500/[0.02] transition-all"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Order room service, book taxi, adjust climate..."
                      className="flex-1 bg-transparent py-1.5 pr-10 text-[13px] text-white placeholder-[#99907c]/50 outline-none"
                      disabled={isLoading}
                    />
                    <button
                      type="submit"
                      disabled={isLoading || !input.trim()}
                      className="absolute right-2 p-2 bg-amber-500/10 hover:bg-amber-400 hover:text-black text-amber-400 disabled:bg-transparent disabled:text-[#99907c]/30 rounded-lg transition-all cursor-pointer"
                      aria-label="Send stay request"
                    >
                      <Send size={14} />
                    </button>
                  </form>
                  <div className="flex items-center justify-between mt-2.5 px-1 text-[9px] font-mono text-[#99907c]/75">
                    <span className="flex items-center"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block mr-1.5 animate-pulse"></span>AI Agent is standing by</span>
                    <span className="flex items-center space-x-1">
                      <span>Press Enter</span>
                      <CornerDownLeft size={8} />
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* Step 1: Initiate Checkout (Generate Pass screen) */}
            {checkoutStep === "form" && (
              <div className="flex-1 p-6 flex flex-col justify-between overflow-y-auto">
                <div className="space-y-6">
                  <div className="text-center space-y-2 mt-4">
                    <div className="flex justify-center">
                      <div className="p-3 border border-rose-500/30 rounded-full bg-rose-950/10 text-rose-400">
                        <LogOut size={24} className="animate-pulse" />
                      </div>
                    </div>
                    <h3 className="font-serif text-xl text-white">Initiate departure</h3>
                    <p className="text-xs text-[#99907c] max-w-xs mx-auto">
                      Thank you for choosing L'Obsidienne. To safely complete your checkout, you will need to request a personalized Checkout Pass.
                    </p>
                  </div>

                  <div className="border border-[#99907c]/10 bg-white/[0.01] p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#99907c]">Current Suite:</span>
                      <span className="text-[#e5e2e1] font-serif font-medium">{suiteName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#99907c]">Room Number:</span>
                      <span className="text-amber-400 font-mono">{roomNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#99907c]">Registered Member:</span>
                      <span className="text-[#e5e2e1] font-medium">{userName}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleRequestCheckoutPass}
                    className="w-full py-3 bg-[#f2ca50] text-[#3c2f00] font-mono font-bold text-xs tracking-widest uppercase transition-all hover:bg-[#d4af37] flex items-center justify-center space-x-2"
                  >
                    <span>Request Checkout Pass</span>
                    <ArrowRight size={14} />
                  </button>
                  <button
                    onClick={() => setCheckoutStep("none")}
                    className="w-full py-2 border border-[#99907c]/20 hover:border-[#99907c]/40 text-xs text-[#99907c] font-mono tracking-widest uppercase transition-all"
                  >
                    Cancel & Return to Suite
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Confirm Checkout (Input Room Number and generated Pass code) */}
            {checkoutStep === "confirm" && (
              <div className="flex-1 p-6 flex flex-col justify-between overflow-y-auto">
                <form onSubmit={handleCheckoutSubmit} className="space-y-6">
                  <div className="text-center space-y-1 mt-4">
                    <span className="text-[9px] font-mono tracking-widest text-amber-400 uppercase font-bold block">Security Handshake</span>
                    <h3 className="font-serif text-xl text-white">Enter checkout credentials</h3>
                  </div>

                  {/* Pass code display - GIVEN at time of checkout */}
                  <div className="border border-amber-500/20 bg-amber-500/5 p-5 text-center space-y-2">
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest block">Checkout Pass Given to You</span>
                    <div className="text-lg font-mono text-white font-bold tracking-wider select-all px-2 py-1 border border-amber-500/30 bg-[#0d0d0d]">
                      {generatedPass}
                    </div>
                    <span className="text-[9px] text-[#99907c] block">Please enter this exact pass code below to finalize.</span>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-[#99907c]">
                        Confirm Room Number
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 101"
                        value={checkoutRoom}
                        onChange={(e) => setCheckoutRoom(e.target.value)}
                        disabled={isCheckingOut}
                        className="w-full bg-transparent border-b border-[#99907c]/30 focus:border-amber-400 text-sm py-1.5 outline-none text-white transition-all font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-[#99907c]">
                        Enter Checkout Pass
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="LOBS-XXXX-XXXX"
                        value={checkoutPass}
                        onChange={(e) => setCheckoutPass(e.target.value)}
                        disabled={isCheckingOut}
                        className="w-full bg-transparent border-b border-[#99907c]/30 focus:border-amber-400 text-sm py-1.5 outline-none text-white transition-all font-mono tracking-wide"
                      />
                    </div>

                    {checkoutError && (
                      <p className="text-xs text-rose-400 font-mono">{checkoutError}</p>
                    )}
                  </div>

                  <div className="pt-4 space-y-3">
                    <button
                      type="submit"
                      disabled={isCheckingOut}
                      className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-mono font-bold text-xs tracking-widest uppercase transition-all flex items-center justify-center space-x-2"
                    >
                      {isCheckingOut ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Finalizing Departures...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={14} />
                          <span>Authorize & Check Out</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep("form")}
                      className="w-full py-2 border border-[#99907c]/20 hover:border-[#99907c]/40 text-xs text-[#99907c] font-mono tracking-widest uppercase transition-all"
                    >
                      Back
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Step 3: Success Screen */}
            {checkoutStep === "success" && (
              <div className="flex-1 p-6 flex flex-col justify-between overflow-y-auto text-center">
                <div className="space-y-6 mt-12">
                  <div className="flex justify-center animate-bounce">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500 flex items-center justify-center text-emerald-400">
                      <CheckCircle2 size={28} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-bold block">Sanctuary Cleared</span>
                    <h3 className="font-serif text-2xl text-white tracking-wide">Checkout Complete</h3>
                    <p className="text-xs text-[#99907c] leading-relaxed max-w-xs mx-auto">
                      Thank you for staying in the {suiteName} (Room {roomNumber}), {userName}. 
                      Your local room settings, luxury profile, and digital passcodes have been securely wiped from our Active Ledger.
                    </p>
                  </div>

                  <div className="border border-emerald-500/20 bg-emerald-950/20 p-4 rounded text-left font-mono text-[10px] text-emerald-300 space-y-1 max-w-xs mx-auto">
                    <p className="font-bold">SYSTEM REPORT:</p>
                    <p>• Room Telemetry: PURGED</p>
                    <p>• Biometric Records: DELETED</p>
                    <p>• Lock Handshakes: RESET</p>
                    <p>• Checkout Status: SUCCESSFUL</p>
                  </div>
                </div>

                <div className="pt-8">
                  <button
                    onClick={() => {
                      if (onCheckoutSuccess) {
                        onCheckoutSuccess();
                      }
                      onClose();
                    }}
                    className="w-full py-3 bg-[#f2ca50] text-[#3c2f00] font-mono font-bold text-xs tracking-widest uppercase transition-all hover:bg-[#d4af37]"
                  >
                    Close Stay Portal
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
