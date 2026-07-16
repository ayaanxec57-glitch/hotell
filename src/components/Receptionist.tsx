import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Crown, Send, X, ArrowRight, CornerDownLeft, Loader2, Volume2, VolumeX, Landmark, Mic, MessageSquare, Sparkles, AlertCircle } from "lucide-react";
import { Message } from "../types";

interface ReceptionistProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  startWithVoice?: boolean;
  onOpenBooking?: (
    suiteId?: string,
    checkIn?: string,
    checkOut?: string,
    phone?: string,
    age?: string,
    alternateIdType?: string,
    alternateIdNumber?: string
  ) => void;
}

const PRESET_PROMPTS = [
  "Inquire about reserving the Zenith Penthouse",
  "Tell me about L'Aura Restaurant's cognitive tasting menu",
  "Are there any slots available for Volcanic Basalt Spa?",
  "Explain the Champagne Suite private cellar"
];

export default function Receptionist({ isOpen, onClose, userName, startWithVoice, onOpenBooking }: ReceptionistProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeMode, setActiveMode] = useState<"voice" | "chat">(startWithVoice ? "voice" : "chat");
  const [isHoldingZ, setIsHoldingZ] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const handleSendRef = useRef<(text: string) => Promise<void>>(null as any);
  const isZPressedRef = useRef(false);

  // Conversational Booking State for Fallback simulation
  const [bookingStep, setBookingStep] = useState<"idle" | "asking_suite" | "asking_dates">("idle");
  const [selectedSuiteState, setSelectedSuiteState] = useState<string>("");
  const [checkInDateState, setCheckInDateState] = useState<string>("");
  const [checkOutDateState, setCheckOutDateState] = useState<string>("");
  const [phoneState, setPhoneState] = useState<string>("");
  const [ageState, setAgeState] = useState<string>("");
  const [alternateIdTypeState, setAlternateIdTypeState] = useState<string>("");
  const [alternateIdNumberState, setAlternateIdNumberState] = useState<string>("");
  const [micError, setMicError] = useState<string | null>(null);

  // Update the latest handleSend function reference
  useEffect(() => {
    handleSendRef.current = handleSend;
  });

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
        setMicError(null);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
          if (handleSendRef.current) {
            handleSendRef.current(transcript);
          }
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsListening(false);
        if (e.error === "not-allowed") {
          setMicError("Microphone access is blocked. Please allow mic permissions in your browser's address bar.");
        } else if (e.error === "no-speech") {
          // ignore silent ends
        } else {
          setMicError(`Voice Stream Error: ${e.error}. Tap button to retry.`);
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } else {
      setMicError("Speech recognition is not supported in this browser. Please use Chrome or Safari for the full Voice Butler experience.");
    }
  }, []);

  // Listen to Z key holding for walkie-talkie
  useEffect(() => {
    if (!isOpen || activeMode !== "voice") {
      setIsHoldingZ(false);
      isZPressedRef.current = false;
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.getAttribute("contenteditable") === "true")
      ) {
        return;
      }

      if (e.key.toLowerCase() === "z" && !isZPressedRef.current) {
        e.preventDefault();
        isZPressedRef.current = true;
        setIsHoldingZ(true);
        playChirp("start");
        startListening();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "z" && isZPressedRef.current) {
        e.preventDefault();
        isZPressedRef.current = false;
        setIsHoldingZ(false);
        playChirp("stop");
        stopListening();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isOpen, activeMode]);

  // Audio chirp feedback for walkie-talkie
  const playChirp = (type: "start" | "stop") => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === "start") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.setValueAtTime(450, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch (e) {
      console.warn("AudioContext chirp failed to play", e);
    }
  };

  const startListening = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        // already started, ignore
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error("Failed to stop speech recognition:", e);
      }
    }
  };

  // Synchronize startWithVoice on open
  useEffect(() => {
    if (isOpen) {
      if (startWithVoice) {
        setActiveMode("voice");
        setVoiceEnabled(true);
      }
    } else {
      stopListening();
    }
  }, [isOpen, startWithVoice]);

  // Self-healing automatic listening loop when voice mode is active
  useEffect(() => {
    if (isOpen && activeMode === "voice" && !isSpeaking && !isLoading && !isHoldingZ) {
      const timer = setTimeout(() => {
        startListening();
      }, 600);
      return () => clearTimeout(timer);
    } else {
      stopListening();
    }
  }, [isOpen, activeMode, isSpeaking, isLoading, isHoldingZ]);

  // Initialize welcome message dynamically when userName is provided
  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: `Welcome to Elite Reception Desk, ${userName}. I am your dedicated Receptionist. I am here to help you coordinate your reservations, booking details, pre-arrival orchestration, or answer any questions about our exquisite estate. How may I assist you today?`,
        timestamp: new Date()
      }
    ]);
  }, [userName]);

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
      utterance.pitch = 0.98;
      utterance.rate = 0.95;
      
      utterance.onstart = () => {
        setIsSpeaking(true);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        if (activeMode === "voice" && isOpen) {
          startListening();
        }
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        if (activeMode === "voice" && isOpen) {
          startListening();
        }
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  // Speak when new assistant message arrives
  useEffect(() => {
    if (messages.length > 0 && voiceEnabled && isOpen) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.role === "assistant") {
        speak(lastMsg.content);
      }
    }
  }, [messages, voiceEnabled, isOpen]);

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

  const executeFallbackBooking = async (suite: string, checkIn: string, checkOut: string): Promise<string> => {
    setBookingStep("idle");
    setSelectedSuiteState("");
    setCheckInDateState("");
    setCheckOutDateState("");

    return `I would be absolutely honored to reserve the premium **${suite}** for your upcoming stay from **${checkIn}** to **${checkOut}**, ${userName || "Valued Guest"}.

However, to comply with luxury Indian security protocols and hospitality state mandates, all formal reservations must be completed via our official, secure **Enclaves Booking Portal**.

This requires:
1. **Primary Phone Number verification**
2. **Indian Aadhaar Card** (uploaded for real-time secure AI-OCR scanning)
3. **Sovereign PAN or Driving License ID**

Because of these stringent verification standards, I cannot register sensitive information (such as room numbers and access passcodes) directly within this conversation channel.

Please click the secure button below to launch the **Enclaves Booking Portal** and complete your identity-verified reservation immediately.`;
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

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content
          })),
          userName
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with receptionist service.");
      }

      const data = await response.json();
      
      // If booking details were extracted from conversation, update receptionist state
      if (data.bookingDetails) {
        const details = data.bookingDetails;
        if (details.suiteName) setSelectedSuiteState(details.suiteName);
        if (details.checkInDate) setCheckInDateState(details.checkInDate);
        if (details.checkOutDate) setCheckOutDateState(details.checkOutDate);
        if (details.phone) setPhoneState(details.phone);
        if (details.age) setAgeState(details.age);
        if (details.alternateIdType) setAlternateIdTypeState(details.alternateIdType);
        if (details.alternateIdNumber) setAlternateIdNumberState(details.alternateIdNumber);
      }

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        role: "assistant",
        content: data.text,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.warn("API route failed. Falling back to simulated luxury receptionist:", err);
      // Fallback elegant simulation in case GEMINI_API_KEY is not configured
      setTimeout(async () => {
        let responseText = "";
        const textLower = textToSend.toLowerCase();

        const isBookingKeywords = textLower.includes("book") || textLower.includes("reserve") || textLower.includes("schedule") || textLower.includes("rent") || textLower.includes("booking") || textLower.includes("reservation");

        if (bookingStep === "idle" && isBookingKeywords) {
          // Detect suite
          let foundSuite = "";
          if (textLower.includes("zenith") || textLower.includes("penthouse") || textLower.includes("101")) foundSuite = "Zenith Penthouse";
          else if (textLower.includes("obsidian") || textLower.includes("202")) foundSuite = "Obsidian Suite";
          else if (textLower.includes("champagne") || textLower.includes("303")) foundSuite = "Champagne Suite";
          else if (textLower.includes("atelier") || textLower.includes("executive") || textLower.includes("404")) foundSuite = "Executive Atelier";
          else if (textLower.includes("royal") || textLower.includes("salon") || textLower.includes("505")) foundSuite = "Royal Salon Suite";

          // Detect dates
          let foundCheckIn = "";
          let foundCheckOut = "";
          const dateMatches = textToSend.match(/\b\d{4}-\d{2}-\d{2}\b/g);
          if (dateMatches && dateMatches.length >= 2) {
            foundCheckIn = dateMatches[0];
            foundCheckOut = dateMatches[1];
          }

          if (!foundSuite) {
            setBookingStep("asking_suite");
            responseText = `I would be absolutely delighted to coordinate a bespoke booking for you, ${userName || "Valued Guest"}. To begin, which of our exceptional suites would you prefer?

- **The Zenith Penthouse** ($2,450/night)
- **Obsidian Suite** ($1,200/night)
- **Champagne Suite** ($1,500/night)
- **Executive Atelier** ($950/night)
- **Royal Salon Suite** ($1,850/night)

Please specify your preferred selection.`;
          } else {
            setSelectedSuiteState(foundSuite);
            if (!foundCheckIn || !foundCheckOut) {
              setBookingStep("asking_dates");
              responseText = `An exquisite choice. The **${foundSuite}** is one of our finest sanctuaries.

To complete this reservation, could you please specify your desired **Check-In** and **Check-Out** dates (for example, July 16th to July 19th)?`;
            } else {
              responseText = await executeFallbackBooking(foundSuite, foundCheckIn, foundCheckOut);
            }
          }
        } else if (bookingStep === "asking_suite") {
          let foundSuite = "";
          if (textLower.includes("zenith") || textLower.includes("penthouse") || textLower.includes("101")) foundSuite = "Zenith Penthouse";
          else if (textLower.includes("obsidian") || textLower.includes("202")) foundSuite = "Obsidian Suite";
          else if (textLower.includes("champagne") || textLower.includes("303")) foundSuite = "Champagne Suite";
          else if (textLower.includes("atelier") || textLower.includes("executive") || textLower.includes("404")) foundSuite = "Executive Atelier";
          else if (textLower.includes("royal") || textLower.includes("salon") || textLower.includes("505")) foundSuite = "Royal Salon Suite";

          if (foundSuite) {
            setSelectedSuiteState(foundSuite);
            setBookingStep("asking_dates");
            responseText = `Splendid selection! I have noted the **${foundSuite}** for your reservation.

Now, for which dates should I secure this chamber? Please specify your desired **Check-In** and **Check-Out** dates (e.g., July 20th to July 23rd).`;
          } else {
            responseText = `I want to make sure I secure the perfect enclave for you. Please choose from:
- **The Zenith Penthouse**
- **Obsidian Suite**
- **Champagne Suite**
- **Executive Atelier**
- **Royal Salon Suite**`;
          }
        } else if (bookingStep === "asking_dates") {
          let checkInVal = "";
          let checkOutVal = "";
          const dateMatches = textToSend.match(/\b\d{4}-\d{2}-\d{2}\b/g);
          if (dateMatches && dateMatches.length >= 2) {
            checkInVal = dateMatches[0];
            checkOutVal = dateMatches[1];
          } else {
            // Check if user named some date or we fallback to tomorrow
            const d1 = new Date();
            const d2 = new Date(Date.now() + 86400000 * 3);
            checkInVal = d1.toISOString().split("T")[0];
            checkOutVal = d2.toISOString().split("T")[0];
          }

          responseText = await executeFallbackBooking(selectedSuiteState || "Zenith Penthouse", checkInVal, checkOutVal);
        } else {
          // General dialogues
          if (textLower.includes("sleep") || textLower.includes("zenith") || textLower.includes("penthouse")) {
            responseText = "The Zenith Penthouse represents the peak of luxury. It features custom double-height ceilings, a panoramic vineyard view, private infinity plunge pool, and integrated biometric sleep matrix with REM-cycle atmospheric tuning.";
          } else if (textLower.includes("l'aura") || textLower.includes("dine") || textLower.includes("culinary") || textLower.includes("restaurant")) {
            responseText = "L'Aura offers a Michelin-starred spatial dining pavilion. By utilizing a secure non-invasive biometric bio-sensor, our Chef compiles custom tasting sequences tailored beautifully to your palate profile, paired with extremely rare cellar vintages.";
          } else if (textLower.includes("mud") || textLower.includes("spa") || textLower.includes("obsidian") || textLower.includes("thermal")) {
            responseText = "Our Volcanic Basalt Spa is carved directly from natural silica. It features thermal grounding spring pools heated naturally to 38.5°C, sound vibration chambers, and sensory-deprivation pods to gently align your nervous system.";
          } else {
            responseText = "As your receptionist, I will gladly oversee all reservations and bespoke arrangements for your upcoming stay. Please let me know how you would like to customize your Elite experience today.";
          }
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

          {/* Receptionist Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 210 }}
            className="fixed top-0 bottom-0 right-0 w-full sm:w-[480px] bg-gradient-to-b from-[#101013]/93 via-[#0c0c0e]/95 to-[#050506]/98 backdrop-blur-3xl border-l border-[#99907c]/25 z-[150] flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="p-6 border-b border-[#99907c]/15 flex items-center justify-between bg-gradient-to-r from-[#201d16]/30 via-[#201d16]/5 to-transparent backdrop-blur-md">
              <div className="flex items-center space-x-3">
                <div className="relative p-2.5 border border-[#f2ca50]/40 rounded-full bg-[#131313] shadow-inner">
                  <Crown size={18} className="text-[#f2ca50] animate-pulse" />
                </div>
                <div>
                  <h3 className="font-serif text-lg tracking-wide text-white font-medium">Reception Desk</h3>
                  <p className="text-[10px] font-mono tracking-widest text-[#d0c5af] uppercase opacity-90">Elite Receptionist</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className={`p-1.5 transition-colors border border-transparent hover:border-[#99907c]/20 ${
                    voiceEnabled ? "text-[#f2ca50]" : "text-[#99907c]"
                  }`}
                  title={voiceEnabled ? "Mute Voice" : "Unmute Voice"}
                >
                  {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 text-[#99907c] hover:text-[#f2ca50] transition-colors border border-transparent hover:border-[#99907c]/20"
                  aria-label="Close Receptionist"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Mode Switcher Pill Bar */}
            <div className="px-6 py-3 border-b border-[#99907c]/10 bg-white/[0.01] flex items-center justify-between select-none shrink-0">
              <span className="text-[10px] font-mono tracking-widest text-[#99907c] uppercase">Butler Mode</span>
              <div className="flex bg-[#141416] p-0.5 rounded-full border border-[#99907c]/15">
                <button
                  onClick={() => {
                    setActiveMode("voice");
                    setVoiceEnabled(true);
                    startListening();
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono tracking-wider uppercase transition-all flex items-center space-x-1.5 cursor-pointer ${
                    activeMode === "voice"
                      ? "bg-[#f2ca50] text-black font-semibold shadow-inner"
                      : "text-[#99907c] hover:text-[#eceae6]"
                  }`}
                >
                  <Mic size={10} />
                  <span>Voice Only</span>
                </button>
                <button
                  onClick={() => {
                    setActiveMode("chat");
                    stopListening();
                  }}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono tracking-wider uppercase transition-all flex items-center space-x-1.5 cursor-pointer ${
                    activeMode === "chat"
                      ? "bg-[#f2ca50] text-black font-semibold shadow-inner"
                      : "text-[#99907c] hover:text-[#eceae6]"
                  }`}
                >
                  <MessageSquare size={10} />
                  <span>Chat Only</span>
                </button>
              </div>
            </div>

            {/* Render Body conditional on Active Mode */}
            {activeMode === "voice" ? (
              <div className="flex-1 flex flex-col items-center justify-between p-6 select-none overflow-y-auto bg-gradient-to-b from-transparent to-[#1a1813]/25">
                {/* Visualizer Sphere Container */}
                <div className="w-full flex-1 flex flex-col items-center justify-center space-y-4">
                  <div className="relative w-64 h-64 flex items-center justify-center shrink-0">
                    <AnimatePresence>
                      {/* Outer Rotating Holographic Ring (Ring 1) */}
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: (isListening || isHoldingZ) ? 6 : 16, repeat: Infinity, ease: "linear" }}
                        className={`absolute w-[240px] h-[240px] rounded-full border border-dashed ${
                          isHoldingZ 
                            ? "border-amber-400/45" 
                            : isListening 
                              ? "border-red-400/40" 
                              : isSpeaking 
                                ? "border-[#f2ca50]/50" 
                                : "border-[#99907c]/20"
                        }`}
                      />

                      {/* Middle Reverse Rotating Holographic Ring (Ring 2) */}
                      <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ duration: (isListening || isHoldingZ) ? 4 : 10, repeat: Infinity, ease: "linear" }}
                        className={`absolute w-[200px] h-[200px] rounded-full border-2 ${
                          isHoldingZ 
                            ? "border-amber-400/30" 
                            : isListening 
                              ? "border-red-500/25" 
                              : isSpeaking 
                                ? "border-[#f2ca50]/40" 
                                : "border-[#99907c]/10"
                        } border-t-transparent border-b-transparent`}
                      />

                      {/* Inner High Speed Rotating Ring (Ring 3) */}
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: (isListening || isHoldingZ) ? 2 : 5, repeat: Infinity, ease: "linear" }}
                        className={`absolute w-[160px] h-[160px] rounded-full border border-dotted ${
                          isHoldingZ 
                            ? "border-amber-300/60" 
                            : isListening 
                              ? "border-red-400/50" 
                              : isSpeaking 
                                ? "border-[#f2ca50]/60" 
                                : "border-[#99907c]/30"
                        }`}
                      />

                      {/* Interactive glowing ambient back-pulse */}
                      {(isListening || isSpeaking || isLoading || isHoldingZ) && (
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0.4 }}
                          animate={{ 
                            scale: [1, 1.4, 1],
                            opacity: [0.4, 0.15, 0.4]
                          }}
                          transition={{ 
                            duration: isHoldingZ ? 1.0 : isSpeaking ? 1.4 : 2.0, 
                            repeat: Infinity, 
                            ease: "easeInOut" 
                          }}
                          className={`absolute w-[128px] h-[128px] rounded-full filter blur-md ${
                            isHoldingZ 
                              ? "bg-amber-500/10" 
                              : isListening 
                                ? "bg-red-500/10" 
                                : "bg-[#f2ca50]/10"
                          }`}
                        />
                      )}
                    </AnimatePresence>

                    {/* Master Status Ring */}
                    <div className="absolute inset-0 rounded-full border border-[#99907c]/10 bg-black/40 backdrop-blur-sm" />

                    {/* Core Mic / Biometric Orb Sphere */}
                    <motion.div
                      animate={{ 
                        scale: isHoldingZ ? [1, 1.1, 1] : isSpeaking ? [1, 1.06, 1] : isListening ? [1, 1.04, 1] : [1, 1.02, 1],
                        boxShadow: isHoldingZ
                          ? "0 0 50px rgba(245, 158, 11, 0.5), inset 0 0 20px rgba(245, 158, 11, 0.3)"
                          : isListening 
                            ? "0 0 45px rgba(239, 68, 68, 0.4), inset 0 0 15px rgba(239, 68, 68, 0.2)" 
                            : isSpeaking 
                              ? "0 0 40px rgba(242, 202, 80, 0.45), inset 0 0 15px rgba(242, 202, 80, 0.2)" 
                              : "0 0 20px rgba(242, 202, 80, 0.05), inset 0 0 10px rgba(255,255,255,0.02)"
                      }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      onMouseDown={() => {
                        if (!isListening) {
                          startListening();
                        } else {
                          stopListening();
                        }
                      }}
                      className={`w-32 h-32 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer relative z-10 select-none ${
                        isHoldingZ
                          ? "bg-gradient-to-tr from-[#3b2b0f] via-[#1f1707] to-[#0c0803] border-amber-400 text-amber-300"
                          : isListening
                            ? "bg-gradient-to-tr from-[#380e0e] via-[#1f0707] to-[#0d0303] border-red-500 text-red-400"
                            : isSpeaking
                              ? "bg-gradient-to-tr from-[#2c2617] via-[#19150c] to-[#0d0c0a] border-[#f2ca50] text-[#f2ca50]"
                              : "bg-gradient-to-tr from-[#131316] via-[#0e0e10] to-[#060607] border-[#99907c]/40 text-[#99907c] hover:text-[#f2ca50] hover:border-[#f2ca50]/50"
                      }`}
                    >
                      {isHoldingZ ? (
                        <>
                          <Mic size={34} className="animate-pulse mb-1 text-amber-400" />
                          <span className="text-[8.5px] font-mono tracking-widest uppercase text-amber-400 font-bold animate-pulse">TRANSMIT</span>
                        </>
                      ) : isListening ? (
                        <>
                          <Mic size={34} className="animate-pulse mb-1 text-red-400" />
                          <span className="text-[8.5px] font-mono tracking-widest uppercase text-red-400 animate-pulse font-bold">ON AIR</span>
                        </>
                      ) : isLoading ? (
                        <>
                          <Loader2 size={34} className="animate-spin text-[#f2ca50] mb-1" />
                          <span className="text-[8.5px] font-mono tracking-widest uppercase text-[#99907c] animate-pulse">THINKING</span>
                        </>
                      ) : isSpeaking ? (
                        <>
                          <Volume2 size={34} className="animate-bounce mb-1 text-[#f2ca50]" />
                          <span className="text-[8.5px] font-mono tracking-widest uppercase text-[#f2ca50] font-semibold">SPEAKING</span>
                        </>
                      ) : (
                        <>
                          <Crown size={34} className="mb-1 text-[#99907c] transition-colors" />
                          <span className="text-[8.5px] font-mono tracking-widest uppercase text-[#99907c]/80">TAP TO SPEAK</span>
                        </>
                      )}
                    </motion.div>
                  </div>

                  {/* Walkie-Talkie Instructions Box */}
                  <div className="text-center bg-[#131315] border border-[#99907c]/10 rounded-xl px-4 py-2 flex items-center space-x-2.5 shadow-sm max-w-xs justify-center">
                    <span className={`w-2 h-2 rounded-full ${isHoldingZ ? "bg-[#f2ca50] animate-ping" : isListening ? "bg-red-500 animate-ping" : "bg-zinc-600"}`} />
                    <span className="text-[9.5px] font-mono tracking-wider text-[#99907c] uppercase">
                      Hold <kbd className="px-1.5 py-0.5 bg-zinc-800 text-white border border-zinc-700 rounded-md font-mono font-bold text-[10px]">Z</kbd> to talk, release to send
                    </span>
                  </div>

                  {/* High Fidelity Waveform Spectrum */}
                  <div className="flex items-center justify-center space-x-1.5 h-10 w-full max-w-[180px] shrink-0">
                    {[1.2, 2.5, 1.8, 2.8, 1.4, 2.2, 1.6, 2.0].map((height, idx) => (
                      <motion.div
                        key={idx}
                        animate={(isListening || isSpeaking || isHoldingZ) ? {
                          height: ["12px", `${height * 12}px`, "12px"],
                        } : {
                          height: "4px"
                        }}
                        transition={(isListening || isSpeaking || isHoldingZ) ? {
                          duration: 0.5 + idx * 0.08,
                          repeat: Infinity,
                          ease: "easeInOut"
                        } : { duration: 0.3 }}
                        className={`w-1 rounded-full ${
                          (isListening || isHoldingZ) 
                            ? "bg-red-500" 
                            : isSpeaking 
                              ? "bg-gradient-to-t from-[#f2ca50] to-[#e0b433]" 
                              : "bg-[#99907c]/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Subtitles & Response Container */}
                <div className="w-full space-y-3 max-w-sm shrink-0">
                  <div className="text-center shrink-0">
                    <p className="text-[9px] font-mono tracking-widest text-[#99907c] uppercase mb-0.5">Status Ledger</p>
                    <h4 className="text-[12px] font-medium tracking-wide text-white/90">
                      {isHoldingZ ? (
                        <span className="text-[#f2ca50] animate-pulse">Transmitting via Walkie-Talkie...</span>
                      ) : isListening ? (
                        <span className="text-red-400">Speech Stream Active...</span>
                      ) : isLoading ? (
                        <span className="text-[#f2ca50] animate-pulse">Orchestrating response...</span>
                      ) : isSpeaking ? (
                        <span className="text-[#f2ca50]">Butler is speaking...</span>
                      ) : (
                        <span className="text-[#99907c]/60">Secure channel standby</span>
                      )}
                    </h4>
                  </div>

                  {micError && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-red-500/10 border border-red-500/20 text-red-300 text-[10.5px] p-3 rounded-xl flex items-start space-x-2.5 max-w-sm mx-auto leading-relaxed shadow-md shadow-red-500/5 select-text"
                    >
                      <AlertCircle size={14} className="text-red-400 shrink-0 mt-0.5" />
                      <span className="font-mono text-left">{micError}</span>
                    </motion.div>
                  )}

                  {/* Caption Bubbles panel */}
                  <div className="bg-[#141416]/95 border border-[#99907c]/15 rounded-2xl p-5 min-h-[160px] max-h-[220px] flex flex-col justify-between shadow-xl overflow-y-auto">
                    <div className="space-y-4">
                      {/* User's text */}
                      {messages.length > 1 && messages[messages.length - 1].role === "user" && (
                        <div className="space-y-1">
                          <span className="text-[8px] font-mono tracking-widest text-red-400 uppercase">You Said</span>
                          <p className="text-[12px] italic text-[#eceae6]/90 font-light">
                            "{messages[messages.length - 1].content}"
                          </p>
                        </div>
                      )}
                      
                      {/* Butler text */}
                      {messages.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-[8px] font-mono tracking-widest text-[#f2ca50] uppercase">Butler Response</span>
                          <div>
                            <p className="text-[12.5px] text-white/95 leading-relaxed font-serif font-light max-h-[120px] overflow-y-auto pr-1">
                              {messages[messages.length - 1].role === "assistant" 
                                ? messages[messages.length - 1].content 
                                : messages.length > 1 
                                  ? messages[messages.length - 2].content 
                                  : messages[0].content}
                            </p>

                            {/* Golden Gateway Button for Booking Portal */}
                            {onOpenBooking && (
                              (() => {
                                const activeAssistantContent = messages[messages.length - 1].role === "assistant" 
                                  ? messages[messages.length - 1].content 
                                  : messages.length > 1 
                                    ? messages[messages.length - 2].content 
                                    : messages[0].content;
                                
                                if (activeAssistantContent.includes("Booking Portal") || activeAssistantContent.includes("Enclaves Booking")) {
                                  return (
                                    <div className="mt-3 pt-2.5 border-t border-white/[0.06]">
                                      <button
                                        onClick={() => {
                                          let suiteId = "";
                                          const contentLower = activeAssistantContent.toLowerCase();
                                          if (contentLower.includes("zenith") || contentLower.includes("penthouse")) suiteId = "1";
                                          else if (contentLower.includes("obsidian")) suiteId = "2";
                                          else if (contentLower.includes("champagne")) suiteId = "3";
                                          else if (contentLower.includes("atelier") || contentLower.includes("executive")) suiteId = "4";
                                          else if (contentLower.includes("royal") || contentLower.includes("salon")) suiteId = "5";
                                          
                                          if (onOpenBooking) {
                                            onOpenBooking(suiteId || undefined);
                                          }
                                        }}
                                        className="w-full py-1.5 px-3 bg-gradient-to-r from-[#f2ca50] to-[#e0b433] hover:from-[#e0b433] hover:to-[#f2ca50] text-black font-semibold text-[10px] font-mono tracking-widest uppercase transition-all duration-300 rounded-lg flex items-center justify-center space-x-1.5 shadow-lg shadow-[#f2ca50]/10 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                                      >
                                        <Sparkles size={10} className="animate-pulse" />
                                        <span>Launch Booking Portal</span>
                                      </button>
                                    </div>
                                  );
                                }
                                return null;
                              })()
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="text-center border-t border-[#99907c]/10 pt-3 mt-3 flex items-center justify-between shrink-0">
                      <span className="text-[8px] font-mono text-[#99907c] uppercase flex items-center">
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${isListening || isHoldingZ ? "bg-red-500 animate-ping" : "bg-[#f2ca50]/50"}`} />
                        Audio Stream
                      </span>
                      <button
                        onClick={() => {
                          if (isListening) stopListening();
                          else startListening();
                        }}
                        className="text-[9px] font-mono text-[#f2ca50] hover:underline cursor-pointer uppercase tracking-widest font-semibold"
                      >
                        {isListening ? "Stop listening" : "Talk Now"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Suggestions pill */}
                <div className="flex flex-col items-center space-y-1.5 pt-4 shrink-0 w-full">
                  <p className="text-[8px] font-mono text-[#99907c]/50 uppercase tracking-widest">Or try a suggestion</p>
                  <div className="flex gap-2 overflow-x-auto max-w-full pb-1 scrollbar-none select-none">
                    {PRESET_PROMPTS.slice(0, 2).map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          if (handleSendRef.current) {
                            handleSendRef.current(prompt);
                          }
                        }}
                        className="whitespace-nowrap text-[10px] text-[#c9c6bf] hover:text-[#f2ca50] hover:bg-[#f2ca50]/[0.03] px-3.5 py-1.5 border border-[#99907c]/15 hover:border-[#f2ca50]/30 transition-all rounded-full flex items-center bg-[#131313]/50 shadow-sm cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Traditional Chat Mode */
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
                        <div className="p-2 rounded-full border border-[#f2ca50]/25 bg-[#141416] text-[#f2ca50] shrink-0 shadow-lg shadow-[#f2ca50]/5 flex items-center justify-center">
                          <Crown size={14} className="animate-pulse" />
                        </div>
                      )}
                      <div
                        className={`p-4 text-[13px] leading-relaxed shadow-[0_8px_30px_rgba(0,0,0,0.3)] backdrop-blur-md transition-all ${
                          m.role === "user"
                            ? "bg-gradient-to-br from-[#f2ca50]/15 via-[#f2ca50]/5 to-transparent text-amber-50 border border-[#f2ca50]/25 rounded-2xl rounded-tr-none shadow-[#f2ca50]/5"
                            : "bg-gradient-to-b from-[#16161a]/95 to-[#0e0e11]/98 text-[#eceae6] border border-white/[0.04] border-l-[3px] border-l-[#f2ca50]/90 rounded-2xl rounded-tl-none shadow-black/40"
                        }`}
                      >
                        <p className="whitespace-pre-line font-sans font-normal text-white/90 leading-relaxed tracking-normal">{m.content}</p>
                        
                        {/* Golden Gateway Button for Booking Portal */}
                        {m.role === "assistant" && (m.content.includes("Booking Portal") || m.content.includes("Enclaves Booking")) && onOpenBooking && (
                          <div className="mt-3 pt-3 border-t border-white/[0.06]">
                            <button
                              onClick={() => {
                                let suiteId = "";
                                const suiteLower = (selectedSuiteState || "").toLowerCase() || m.content.toLowerCase();
                                if (suiteLower.includes("zenith") || suiteLower.includes("penthouse")) suiteId = "1";
                                else if (suiteLower.includes("obsidian")) suiteId = "2";
                                else if (suiteLower.includes("champagne")) suiteId = "3";
                                else if (suiteLower.includes("atelier") || suiteLower.includes("executive")) suiteId = "4";
                                else if (suiteLower.includes("royal") || suiteLower.includes("salon")) suiteId = "5";
                                
                                if (onOpenBooking) {
                                  onOpenBooking(
                                    suiteId || undefined,
                                    checkInDateState || undefined,
                                    checkOutDateState || undefined,
                                    phoneState || undefined,
                                    ageState || undefined,
                                    alternateIdTypeState || undefined,
                                    alternateIdNumberState || undefined
                                  );
                                }
                              }}
                              className="w-full py-2 px-4 bg-gradient-to-r from-[#f2ca50] to-[#e0b433] hover:from-[#e0b433] hover:to-[#f2ca50] text-black font-semibold text-[11px] font-mono tracking-widest uppercase transition-all duration-300 rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-[#f2ca50]/10 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                            >
                              <Sparkles size={11} className="animate-pulse" />
                              <span>Launch Secure Booking Portal</span>
                            </button>
                          </div>
                        )}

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
                      <div className="p-2 rounded-full border border-[#f2ca50]/25 bg-[#141416] text-[#f2ca50] shrink-0 shadow-lg shadow-[#f2ca50]/5 flex items-center justify-center">
                        <Loader2 size={14} className="animate-spin text-[#f2ca50]" />
                      </div>
                      <div className="p-4 bg-[#141416]/90 border border-[#2b2922] text-[#99907c] rounded-2xl rounded-tl-none shadow-xl flex items-center space-x-2 text-[13px]">
                        <span className="font-mono tracking-widest text-[10px] uppercase animate-pulse">Orchestrating...</span>
                      </div>
                    </div>
                  </div>
                )}
                {isListening && (
                  <div className="flex justify-end">
                    <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-2xl rounded-tr-none flex items-center space-x-2.5 shadow-lg shadow-red-500/5">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                      <span className="text-[10px] font-mono tracking-widest text-red-400 uppercase">Listening to voice input...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}

            {/* Preset Prompts (Only visible if history is short) */}
            {messages.length === 1 && (
              <div className="px-6 py-3 border-t border-[#99907c]/10 bg-white/[0.005]">
                <p className="text-[9px] font-mono tracking-wider text-[#99907c] uppercase mb-1.5">Suggested Inquiries</p>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 select-none scrollbar-none">
                  {PRESET_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(prompt)}
                      className="flex-shrink-0 whitespace-nowrap text-[10px] text-[#c9c6bf] hover:text-[#f2ca50] hover:bg-[#f2ca50]/[0.04] px-3.5 py-1.5 border border-[#99907c]/15 hover:border-[#f2ca50]/30 transition-all rounded-full flex items-center bg-[#131313] shadow-sm cursor-pointer"
                    >
                      <Crown size={10} className="mr-1 text-[#f2ca50]/70 animate-pulse" />
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form (Only in Chat Mode) */}
            {activeMode === "chat" && (
              <div className="p-4 border-t border-[#99907c]/20 bg-[#0d0d0d]/95 backdrop-blur-md">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend(input);
                  }}
                  className="relative flex items-center bg-[#141416]/90 border border-[#99907c]/20 rounded-xl px-4 py-2.5 focus-within:border-[#f2ca50]/50 focus-within:shadow-lg focus-within:shadow-[#f2ca50]/[0.02] transition-all"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Inquire about bookings or estate details..."
                    className="flex-1 bg-transparent py-1.5 pr-10 text-[13px] text-white placeholder-[#99907c]/50 outline-none"
                    disabled={isLoading}
                  />
                  <div className="absolute right-2 flex items-center space-x-1.5">
                    <button
                      type="submit"
                      disabled={isLoading || !input.trim()}
                      className="p-1.5 bg-[#f2ca50]/10 hover:bg-[#f2ca50] hover:text-black text-[#f2ca50] disabled:bg-transparent disabled:text-[#99907c]/30 rounded-lg transition-all cursor-pointer flex items-center justify-center"
                      aria-label="Send Inquiry"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                </form>
                <div className="flex items-center justify-between mt-2.5 px-1 text-[9px] font-mono text-[#99907c]/75">
                  <span className="flex items-center"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block mr-1.5 animate-pulse"></span>Reception Desk is active</span>
                  <span className="flex items-center space-x-1">
                    <span>Press Enter</span>
                    <CornerDownLeft size={8} />
                  </span>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
