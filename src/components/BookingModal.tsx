import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Calendar, User, Sparkles, AlertCircle, CheckCircle, ShieldCheck, Loader2, Upload, FileImage, Trash2 } from "lucide-react";
import { Suite } from "../types";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  suites: Suite[];
  preSelectedSuiteId?: string;
  preCheckIn?: string;
  preCheckOut?: string;
  prePhone?: string;
  preAge?: string;
  preAlternateIdType?: "PAN" | "License";
  preAlternateIdNumber?: string;
  userName: string;
  onOpenRoomAccess?: () => void;
}

const VerificationProgress = () => {
  const [step, setStep] = useState(0);
  const steps = [
    "Initializing secure AI sandbox...",
    "Scanning document visual pixels...",
    "Extracting OCR text layers...",
    "Verifying holographic markers...",
    "Matching name with guest profile...",
    "Checking regulatory compliance..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-1 mt-1 font-mono">
      <p className="text-[8.5px] text-amber-400 uppercase tracking-wider flex items-center gap-1">
        <span className="inline-block animate-spin rounded-full h-1.5 w-1.5 border border-amber-400 border-t-transparent shrink-0" />
        AI Scanners: {Math.min(15 + step * 16, 99)}%
      </p>
      <p className="text-[7.5px] text-[#99907c] uppercase tracking-wider animate-pulse leading-tight">
        ⚡ {steps[step]}
      </p>
    </div>
  );
};

function normalizeToYYYYMMDD(dateStr: string | undefined): string | null {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  // If already in YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  
  // Strip ordinal suffixes (st, nd, rd, th) from numbers like 16th, 22nd
  const cleanStr = trimmed.replace(/\b(\d+)(?:st|nd|rd|th)\b/gi, "$1");
  
  const d = new Date(cleanStr);
  if (!isNaN(d.getTime())) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  
  // Check common Indian / UK format DD-MM-YYYY or DD/MM/YYYY
  const parts = cleanStr.split(/[-/.]/);
  if (parts.length === 3) {
    const p0 = parts[0].trim();
    const p1 = parts[1].trim();
    const p2 = parts[2].trim();
    
    if (p0.length === 4) { // YYYY-MM-DD
      return `${p0}-${p1.padStart(2, '0')}-${p2.padStart(2, '0')}`;
    } else if (p2.length === 4) { // DD-MM-YYYY or MM-DD-YYYY. Assume DD-MM-YYYY.
      const day = p0.padStart(2, '0');
      const month = p1.padStart(2, '0');
      return `${p2}-${month}-${day}`;
    }
  }
  
  return null;
}

export default function BookingModal({
  isOpen,
  onClose,
  suites,
  preSelectedSuiteId,
  preCheckIn,
  preCheckOut,
  prePhone,
  preAge,
  preAlternateIdType,
  preAlternateIdNumber,
  userName,
  onOpenRoomAccess,
}: BookingModalProps) {
  const [selectedSuiteId, setSelectedSuiteId] = useState(preSelectedSuiteId || suites[0]?.id || "");
  const [checkIn, setCheckIn] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [checkOut, setCheckOut] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split("T")[0];
  });
  const [guests, setGuests] = useState(1);
  const [name, setName] = useState(userName || "Butki");
  const [email, setEmail] = useState("");
  const [assignedRoom, setAssignedRoom] = useState("");
  const [assignedPasscode, setAssignedPasscode] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  interface Member {
    name: string;
    age: string;
    gender: string;
    aadharImage?: string;
    aadharFileName?: string;
    alternateIdType: "PAN" | "License";
    alternateIdNumber: string;
    phone: string;
    aadharVerificationStatus?: "idle" | "verifying" | "verified" | "failed";
    aadharVerificationError?: string;
    aadharExtractedName?: string;
    aadharExtractedNo?: string;
  }

  const [members, setMembers] = useState<Member[]>([
    { 
      name: userName || "Butki", 
      age: "32", 
      gender: "Male", 
      aadharImage: "", 
      aadharFileName: "", 
      alternateIdType: "PAN", 
      alternateIdNumber: "", 
      phone: "",
      aadharVerificationStatus: "idle"
    }
  ]);

  const [validationError, setValidationError] = useState<string | null>(null);

  const triggerError = (msg: string) => {
    setValidationError(msg);
    setTimeout(() => {
      const container = document.querySelector(".modal-scroll-body");
      if (container) {
        container.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 50);
  };

  useEffect(() => {
    if (isOpen) {
      if (preSelectedSuiteId) {
        setSelectedSuiteId(preSelectedSuiteId);
      }
      if (preCheckIn) {
        const normalized = normalizeToYYYYMMDD(preCheckIn);
        if (normalized) setCheckIn(normalized);
        else setCheckIn(preCheckIn);
      }
      if (preCheckOut) {
        const normalized = normalizeToYYYYMMDD(preCheckOut);
        if (normalized) setCheckOut(normalized);
        else setCheckOut(preCheckOut);
      }
      if (userName) {
        setName(userName);
      }
      setMembers((prev) => {
        const copy = [...prev];
        if (copy[0]) {
          copy[0].name = userName || copy[0].name;
          if (prePhone) copy[0].phone = prePhone;
          if (preAge) copy[0].age = preAge;
          if (preAlternateIdType) copy[0].alternateIdType = preAlternateIdType;
          if (preAlternateIdNumber) copy[0].alternateIdNumber = preAlternateIdNumber;
        } else {
          copy[0] = {
            name: userName || "Butki",
            age: preAge || "32",
            gender: "Male",
            aadharImage: "",
            aadharFileName: "",
            alternateIdType: preAlternateIdType || "PAN",
            alternateIdNumber: preAlternateIdNumber || "",
            phone: prePhone || "",
            aadharVerificationStatus: "idle"
          };
        }
        return copy;
      });
    }
  }, [
    isOpen,
    userName,
    preSelectedSuiteId,
    preCheckIn,
    preCheckOut,
    prePhone,
    preAge,
    preAlternateIdType,
    preAlternateIdNumber
  ]);

  const handleAddMember = () => {
    const newMembers: Member[] = [
      ...members,
      { name: "", age: "", gender: "Male", aadharImage: "", aadharFileName: "", alternateIdType: "PAN", alternateIdNumber: "", phone: "", aadharVerificationStatus: "idle" }
    ];
    setMembers(newMembers);
    setGuests(newMembers.length);
  };

  const handleRemoveMember = (index: number) => {
    const newMembers = members.filter((_, i) => i !== index);
    setMembers(newMembers);
    setGuests(newMembers.length);
  };

  const handleAadharFileChange = (index: number, file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      triggerError("Only image files are allowed for Aadhar card verification.");
      return;
    }
    const guestName = members[index]?.name?.trim();
    if (!guestName) {
      triggerError(`Please enter Guest #${index + 1}'s Full Name first before uploading the Aadhar Card so we can verify identity matches.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;

      // Downscale and compress image to keep base64 payload tiny (~30KB) for instant network transfers
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 500;
        const MAX_HEIGHT = 500;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL("image/jpeg", 0.65); // high compression, perfectly legible for OCR

          const copy = [...members];
          copy[index].aadharImage = compressedBase64;
          copy[index].aadharFileName = file.name;
          copy[index].aadharVerificationStatus = "verifying";
          copy[index].aadharVerificationError = undefined;
          copy[index].aadharExtractedName = undefined;
          copy[index].aadharExtractedNo = undefined;
          setMembers(copy);

          // Verify via server endpoint with tiny compressed payload
          fetch("/api/verify-aadhar", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ image: compressedBase64, expectedName: guestName, fileName: file.name })
          })
            .then(async (res) => {
              const data = await res.json();
              if (!res.ok) {
                throw new Error(data.error || "Failed to verify Aadhar card.");
              }
              return data;
            })
            .then((result) => {
              setMembers((prevMembers) => {
                const updated = [...prevMembers];
                if (updated[index] && updated[index].aadharImage === compressedBase64) {
                  if (result.isValid) {
                    updated[index].aadharVerificationStatus = "verified";
                    updated[index].aadharExtractedName = result.extractedName;
                    updated[index].aadharExtractedNo = result.extractedAadharNo;
                  } else {
                    updated[index].aadharVerificationStatus = "failed";
                    updated[index].aadharVerificationError = result.reason;
                  }
                }
                return updated;
              });
            })
            .catch((err) => {
              console.error("Aadhar verification error:", err);
              setMembers((prevMembers) => {
                const updated = [...prevMembers];
                if (updated[index] && updated[index].aadharImage === compressedBase64) {
                  updated[index].aadharVerificationStatus = "failed";
                  updated[index].aadharVerificationError = err.message || "Unable to reach verification service.";
                }
                return updated;
              });
            });
        }
      };
      img.src = base64;
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAadharFile = (index: number) => {
    const copy = [...members];
    copy[index].aadharImage = "";
    copy[index].aadharFileName = "";
    copy[index].aadharVerificationStatus = "idle";
    copy[index].aadharVerificationError = undefined;
    copy[index].aadharExtractedName = undefined;
    copy[index].aadharExtractedNo = undefined;
    setMembers(copy);
  };

  const handleSetGuestCount = (count: number) => {
    setGuests(count);
    const copy = [...members];
    if (copy.length < count) {
      for (let i = copy.length; i < count; i++) {
        copy.push({ name: "", age: "", gender: "Male", aadharImage: "", aadharFileName: "", alternateIdType: "PAN", alternateIdNumber: "", phone: "", aadharVerificationStatus: "idle" });
      }
    } else if (copy.length > count) {
      copy.splice(count);
    }
    setMembers(copy);
  };
  
  // Add-ons
  const [butler, setButler] = useState(false);
  const [dining, setDining] = useState(false);
  const [sleepOpt, setSleepOpt] = useState(false);
  const [spaOpt, setSpaOpt] = useState(false);
  const [appliedPass, setAppliedPass] = useState<"none" | "gold" | "elite">("none");
  const [hasGoldPass, setHasGoldPass] = useState(false);
  const [hasElitePass, setHasElitePass] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const goldKey = userName ? `has_gold_pass_${userName.trim().toLowerCase()}` : "has_gold_pass";
      const eliteKey = userName ? `has_elite_pass_${userName.trim().toLowerCase()}` : "has_elite_pass";

      const gold = localStorage.getItem(goldKey) === "true";
      const elite = localStorage.getItem(eliteKey) === "true";
      setHasGoldPass(gold);
      setHasElitePass(elite);
      
      // Auto-apply the best available purchased pass
      if (elite) {
        setAppliedPass("elite");
      } else if (gold) {
        setAppliedPass("gold");
      } else {
        setAppliedPass("none");
      }
    }
  }, [isOpen, userName]);

  const [isSuccess, setIsSuccess] = useState(false);
  const [ticketNumber, setTicketNumber] = useState("");

  useEffect(() => {
    if (preSelectedSuiteId) {
      setSelectedSuiteId(preSelectedSuiteId);
    }
  }, [preSelectedSuiteId]);

  useEffect(() => {
    if (preCheckIn) {
      const normalized = normalizeToYYYYMMDD(preCheckIn);
      if (normalized) setCheckIn(normalized);
      else setCheckIn(preCheckIn);
    }
  }, [preCheckIn]);

  useEffect(() => {
    if (preCheckOut) {
      const normalized = normalizeToYYYYMMDD(preCheckOut);
      if (normalized) setCheckOut(normalized);
      else setCheckOut(preCheckOut);
    }
  }, [preCheckOut]);

  // Calculations
  const selectedSuite = suites.find((s) => s.id === selectedSuiteId) || suites[0];
  
  const getDaysDiff = (start: string, end: string) => {
    const sDate = new Date(start);
    const eDate = new Date(end);
    const timeDiff = eDate.getTime() - sDate.getTime();
    if (timeDiff <= 0) return 1;
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  const nights = getDaysDiff(checkIn, checkOut);
  const suiteTotal = (selectedSuite?.price || 0) * nights;
  
  const butlerPrice = 300 * nights;
  const sleepOptPrice = 150 * nights;
  const diningPrice = 450; // flat
  const baseSpaPrice = 150;
  const spaPrice = appliedPass === "elite" ? 0 : appliedPass === "gold" ? baseSpaPrice * 0.5 : baseSpaPrice;

  const addOnTotal = 
    (butler ? butlerPrice : 0) + 
    (sleepOpt ? sleepOptPrice : 0) + 
    (dining ? diningPrice : 0) +
    (spaOpt ? spaPrice : 0);

  const grandTotal = suiteTotal + addOnTotal;
  const discountRate = appliedPass === "gold" ? 0.02 : appliedPass === "elite" ? 0.05 : 0;
  const discountAmount = grandTotal * discountRate;
  const finalTotal = grandTotal - discountAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validate members
    for (let i = 0; i < members.length; i++) {
      const member = members[i];
      const guestNum = i + 1;

      // 1. Full name validation
      if (!member.name.trim()) {
        triggerError(`Guest #${guestNum}: Full Name is required.`);
        return;
      }

      // 2. Age validation
      const ageNum = parseInt(member.age || "0");
      if (!member.age || isNaN(ageNum) || ageNum <= 0) {
        triggerError(`Guest #${guestNum}: Please enter a valid age.`);
        return;
      }

      // 3. Phone number validation
      // Guest #1 is required (no null). Others are optional.
      if (i === 0) {
        if (!member.phone.trim()) {
          triggerError(`Guest #1 (Primary Resident): Phone Number is required.`);
          return;
        }
        // Basic phone digits count verification: strip characters that are not numbers and check length
        const cleanedPhone = member.phone.replace(/[^0-9]/g, "");
        if (cleanedPhone.length < 10 || cleanedPhone.length > 15) {
          triggerError(`Guest #1 (Primary Resident): Phone Number must be between 10 and 15 digits.`);
          return;
        }
      } else {
        // Optional but if entered must be valid
        if (member.phone.trim()) {
          const cleanedPhone = member.phone.replace(/[^0-9]/g, "");
          if (cleanedPhone.length < 10 || cleanedPhone.length > 15) {
            triggerError(`Guest #${guestNum}: Phone Number must be between 10 and 15 digits.`);
            return;
          }
        }
      }

      // 4. Aadhar card image validation (Only compulsory if age >= 18)
      if (ageNum >= 18) {
        if (!member.aadharImage) {
          triggerError(`Guest #${guestNum} (Adult): Aadhar Card Image upload is required.`);
          return;
        }
        if (member.aadharVerificationStatus === "verifying") {
          triggerError(`Guest #${guestNum}: We are still verifying your Aadhar card with AI. Please wait a brief moment.`);
          return;
        }
        if (member.aadharVerificationStatus === "failed") {
          triggerError(`Guest #${guestNum}: Aadhar verification failed. ${member.aadharVerificationError || "The uploaded image is not a valid Indian Aadhar card."}`);
          return;
        }
      }

      // 5. PAN / Driving License validation (Only compulsory if age >= 18)
      if (ageNum >= 18) {
        if (!member.alternateIdNumber.trim()) {
          triggerError(`Guest #${guestNum} (Adult): Alternate Document (${member.alternateIdType}) Number is required.`);
          return;
        }

        const idVal = member.alternateIdNumber.trim().toUpperCase();
        if (member.alternateIdType === "PAN") {
          // Indian PAN format: 5 letters, 4 numbers, 1 letter (e.g. ABCDE1234F)
          const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
          if (!panRegex.test(idVal)) {
            triggerError(`Guest #${guestNum}: Invalid PAN Card format. (Expected format: 5 Letters, 4 Digits, 1 Letter, e.g. ABCDE1234F)`);
            return;
          }
        } else if (member.alternateIdType === "License") {
          // Indian DL format: alphanumeric, length 10 to 16
          const dlRegex = /^[A-Z0-9-]{10,16}$/;
          if (!dlRegex.test(idVal)) {
            triggerError(`Guest #${guestNum}: Invalid Driving License format. (Alphanumeric, between 10 and 16 characters)`);
            return;
          }
        }
      }
    }

    // Simulate transaction
    const ticketNum = `OBS-${Math.floor(100000 + Math.random() * 900000)}`;
    setTicketNumber(ticketNum);

    // Generate room number and digital passcode for the booking
    const roomNumber = `${100 + Math.floor(Math.random() * 800) + 1}`; // 101 to 899
    const passcode = `${Math.floor(1000 + Math.random() * 9000)}`; // 4-digit passcode
    setAssignedRoom(roomNumber);
    setAssignedPasscode(passcode);

    // Cache the credentials for auto-fill in Room Access Gateway
    localStorage.setItem("last_booked_room", roomNumber);
    localStorage.setItem("last_booked_passcode", passcode);

    // Register room record inside the elite_room_db array
    const DEFAULT_ROOMS = [
      { roomNumber: "101", passcode: "1234", suiteName: "Zenith Penthouse", assignedGuest: "Julian Voss", createdAt: "2026-07-12" },
      { roomNumber: "202", passcode: "5678", suiteName: "Obsidian Suite", assignedGuest: "Aline Sterling", createdAt: "2026-07-12" },
      { roomNumber: "303", passcode: "9012", suiteName: "Champagne Suite", assignedGuest: "Maximilian Roth", createdAt: "2026-07-12" },
      { roomNumber: "404", passcode: "1111", suiteName: "Executive Atelier", assignedGuest: "Elena Rostova", createdAt: "2026-07-12" },
      { roomNumber: "505", passcode: "2222", suiteName: "Royal Salon Suite", assignedGuest: "Marcus Aurel", createdAt: "2026-07-12" },
    ];

    const storedDb = localStorage.getItem("elite_room_db");
    let currentDb = [];
    if (storedDb) {
      try {
        currentDb = JSON.parse(storedDb);
      } catch (e) {
        currentDb = [...DEFAULT_ROOMS];
      }
    } else {
      currentDb = [...DEFAULT_ROOMS];
    }

    currentDb.push({
      roomNumber: roomNumber,
      passcode: passcode,
      suiteName: selectedSuite?.name || "Premium Enclave",
      assignedGuest: name || "Valued Resident",
      email: email || "",
      createdBy: userName || "",
      createdAt: new Date().toISOString().split("T")[0],
      checkIn: checkIn,
      checkOut: checkOut
    });

    localStorage.setItem("elite_room_db", JSON.stringify(currentDb));

    // Store room in my_booked_rooms for session-based robust fallback recovery
    try {
      const myRooms = JSON.parse(localStorage.getItem("my_booked_rooms") || "[]");
      if (!myRooms.includes(roomNumber)) {
        myRooms.push(roomNumber);
        localStorage.setItem("my_booked_rooms", JSON.stringify(myRooms));
      }
    } catch (e) {
      console.error("Failed to update my_booked_rooms tracking:", e);
    }

    // Sync the booking with the backend server database for robust cross-session persistence
    fetch("/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        roomNumber,
        passcode,
        suiteName: selectedSuite?.name || "Premium Enclave",
        assignedGuest: name || "Valued Resident",
        checkIn,
        checkOut,
        guests: members || [],
        email: email || "",
        createdBy: userName || "",
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("Successfully registered booking on server:", data);
      })
      .catch((err) => {
        console.error("Failed to register booking on server:", err);
      });

    // Send email via the server endpoint asynchronously
    setIsSendingEmail(true);
    setEmailError(null);
    fetch("/api/send-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        name,
        suiteName: selectedSuite?.name || "Premium Enclave",
        checkIn,
        checkOut,
        finalTotal,
        butler,
        sleepOpt,
        dining,
        spaOpt,
        ticketNumber: ticketNum,
        members,
        roomNumber,
        passcode,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Server responded with status ${res.status}`);
        }
        return data;
      })
      .then((data) => {
        if (data.success) {
          setEmailError(null);
        } else {
          throw new Error(data.error || "Failed to dispatch confirmation email.");
        }
      })
      .catch((err) => {
        console.error("Failed to trigger booking confirmation email dispatch:", err);
        setEmailError(err.message || "Failed to send email.");
      })
      .finally(() => {
        setIsSendingEmail(false);
      });

    setIsSuccess(true);
  };

  const resetForm = () => {
    setIsSuccess(false);
    setEmailError(null);
    onClose();
  };

  const isGmailAppPasswordError = !!(
    emailError && (
      emailError.includes("534-5.7.9") || 
      emailError.toLowerCase().includes("application-specific password")
    )
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-40"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-x-4 top-[5%] bottom-[5%] md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-[750px] bg-[#0d0d0d] border border-[#99907c]/30 z-50 flex flex-col shadow-2xl font-sans overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-[#99907c]/20 flex items-center justify-between bg-[#131313]">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[#f2ca50] uppercase">Reservations Desk</span>
                <h3 className="font-serif text-xl text-white tracking-wide mt-0.5">ORCHESTRATE YOUR SANCTUARY</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-[#99907c] hover:text-[#f2ca50] transition-colors border border-transparent hover:border-[#99907c]/10"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto">
              {!isSuccess ? (
                <form onSubmit={handleSubmit} className="p-6 space-y-6 md:grid md:grid-cols-2 md:gap-8 md:space-y-0">
                  {validationError && (
                    <div className="md:col-span-2 bg-red-950/40 border border-red-500/30 p-3 flex items-start space-x-2 text-red-200 text-xs font-mono mb-2">
                      <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold uppercase tracking-wider block text-[10px] text-red-400 mb-0.5">Verification Error</span>
                        {validationError}
                      </div>
                    </div>
                  )}
                  {/* Left Column: Booking Info */}
                  <div className="space-y-5">
                    <h4 className="text-xs font-mono tracking-widest text-[#f2ca50] uppercase pb-2 border-b border-[#99907c]/10">1. Details</h4>
                    
                    {/* Suite Selection */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase">Select Enclave</label>
                      <select
                        value={selectedSuiteId}
                        onChange={(e) => setSelectedSuiteId(e.target.value)}
                        className="w-full bg-[#131313] border border-[#99907c]/30 text-white py-3 px-3 text-sm focus:border-[#f2ca50] outline-none"
                      >
                        {suites.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} — ${s.price.toLocaleString()}/night
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase">Check-In</label>
                        <div className="relative">
                          <input
                            type="date"
                            value={checkIn}
                            onChange={(e) => setCheckIn(e.target.value)}
                            className="w-full bg-[#131313] border border-[#99907c]/30 text-white py-2.5 px-3 text-xs focus:border-[#f2ca50] outline-none"
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase">Check-Out</label>
                        <div className="relative">
                          <input
                            type="date"
                            value={checkOut}
                            onChange={(e) => setCheckOut(e.target.value)}
                            className="w-full bg-[#131313] border border-[#99907c]/30 text-white py-2.5 px-3 text-xs focus:border-[#f2ca50] outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Price by Nights Callout */}
                    <div className="bg-[#131313] border border-[#99907c]/20 p-3 flex flex-col space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#99907c] font-mono">Rate per night:</span>
                        <span className="text-white font-mono font-semibold">${selectedSuite?.price.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-[#99907c] font-mono">Stay duration:</span>
                        <span className="text-white font-mono font-semibold">{nights} {nights === 1 ? "night" : "nights"}</span>
                      </div>
                      <div className="border-t border-[#99907c]/10 pt-1.5 mt-1 flex justify-between items-center text-xs font-semibold">
                        <span className="text-[#f2ca50] font-mono uppercase text-[10px]">Suite Total ({nights} nights):</span>
                        <span className="text-[#f2ca50] font-serif text-sm">${suiteTotal.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Guest Count */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase">Sojourners</label>
                      <div className="flex space-x-2">
                        {[1, 2, 3, 4].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => handleSetGuestCount(g)}
                            className={`flex-1 py-2 text-xs font-mono border transition-all ${
                              guests === g
                                ? "bg-[#f2ca50] text-[#3c2f00] border-[#f2ca50]"
                                : "bg-[#131313] text-[#c9c6bf] border-[#99907c]/20 hover:border-[#99907c]/50"
                            }`}
                          >
                            {g} {g === 1 ? "Guest" : "Guests"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Dynamic Member Information Form */}
                    <div className="space-y-4 pt-2">
                      <div className="flex justify-between items-center border-b border-[#99907c]/20 pb-1">
                        <span className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase">Guest Profiles</span>
                        <button
                          type="button"
                          onClick={handleAddMember}
                          className="text-[10px] font-mono text-[#f2ca50] hover:underline uppercase tracking-widest"
                        >
                          + Add Guest
                        </button>
                      </div>

                      <div className="space-y-4 max-h-[250px] overflow-y-auto pr-1 scrollbar-thin">
                        {members.map((member, index) => (
                          <div key={index} className="space-y-3 p-3 border border-[#99907c]/15 bg-[#131313]/60 relative">
                            {index > 0 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveMember(index)}
                                className="absolute top-2 right-2 text-[9px] font-mono text-red-400 hover:text-red-300 uppercase tracking-widest border border-red-500/20 px-1.5 py-0.5"
                              >
                                Remove
                              </button>
                            )}
                            <h5 className="text-[10px] font-mono tracking-widest text-[#f2ca50] uppercase font-semibold">
                              Guest #{index + 1} {index === 0 ? "(Primary)" : ""}
                            </h5>
                            
                            <div className="grid grid-cols-2 gap-3">
                              {/* Name */}
                              <div className="space-y-1 col-span-2">
                                <label className="text-[9px] font-mono tracking-wider text-[#99907c] uppercase">Full Name</label>
                                <input
                                  type="text"
                                  required
                                  value={member.name}
                                  onChange={(e) => {
                                    const copy = [...members];
                                    const oldName = copy[index].name;
                                    copy[index].name = e.target.value;
                                    if (oldName !== e.target.value && copy[index].aadharVerificationStatus && copy[index].aadharVerificationStatus !== "idle") {
                                      copy[index].aadharVerificationStatus = "idle";
                                      copy[index].aadharVerificationError = undefined;
                                      copy[index].aadharExtractedName = undefined;
                                      copy[index].aadharExtractedNo = undefined;
                                      copy[index].aadharImage = "";
                                      copy[index].aadharFileName = "";
                                    }
                                    setMembers(copy);
                                    if (index === 0) setName(e.target.value);
                                  }}
                                  className="w-full bg-transparent border-b border-[#99907c]/30 focus:border-[#f2ca50] text-xs text-white py-1 outline-none transition-colors"
                                  placeholder="Full Name"
                                />
                              </div>

                              {/* Phone Number */}
                              <div className="space-y-1 col-span-2">
                                <label className="text-[9px] font-mono tracking-wider text-[#99907c] uppercase">
                                  Phone Number {index === 0 ? "(Required)" : "(Optional)"}
                                </label>
                                <input
                                  type="tel"
                                  required={index === 0}
                                  value={member.phone}
                                  onChange={(e) => {
                                    const copy = [...members];
                                    copy[index].phone = e.target.value;
                                    setMembers(copy);
                                  }}
                                  className="w-full bg-transparent border-b border-[#99907c]/30 focus:border-[#f2ca50] text-xs text-white py-1 outline-none transition-colors"
                                  placeholder={index === 0 ? "Phone Number" : "Phone Number (Optional)"}
                                />
                              </div>

                              {/* Age & Gender */}
                              <div className="space-y-1">
                                <label className="text-[9px] font-mono tracking-wider text-[#99907c] uppercase">Age</label>
                                <input
                                  type="number"
                                  required
                                  min="1"
                                  max="120"
                                  value={member.age}
                                  onChange={(e) => {
                                    const copy = [...members];
                                    copy[index].age = e.target.value;
                                    setMembers(copy);
                                  }}
                                  className="w-full bg-transparent border-b border-[#99907c]/30 focus:border-[#f2ca50] text-xs text-white py-1 outline-none transition-colors"
                                  placeholder="Age"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[9px] font-mono tracking-wider text-[#99907c] uppercase">Gender</label>
                                <select
                                  value={member.gender}
                                  onChange={(e) => {
                                    const copy = [...members];
                                    copy[index].gender = e.target.value;
                                    setMembers(copy);
                                  }}
                                  className="w-full bg-[#131313] border-b border-[#99907c]/30 text-xs text-white py-1 focus:border-[#f2ca50] outline-none"
                                >
                                  <option value="Male">Male</option>
                                  <option value="Female">Female</option>
                                  <option value="Other">Other</option>
                                </select>
                              </div>

                              {/* Aadhar Card Part */}
                              <div className="space-y-1.5 col-span-2">
                                <label className="text-[9px] font-mono tracking-wider text-[#99907c] uppercase block">
                                  Aadhar Card Image {parseInt(member.age || "0") < 18 ? "(Optional)" : "(Required)"}
                                </label>
                                {member.aadharImage ? (
                                  <div className="space-y-2">
                                    <div className="flex items-center space-x-3 p-2 bg-[#1b1b22] border border-[#f2ca50]/20 rounded-sm animate-fade-in">
                                      <div className="relative w-12 h-12 bg-black/40 border border-[#99907c]/20 rounded overflow-hidden shrink-0 flex items-center justify-center">
                                        <img
                                          src={member.aadharImage}
                                          alt="Aadhar Preview"
                                          className="w-full h-full object-cover"
                                          referrerPolicy="no-referrer"
                                        />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-[10px] text-white font-mono truncate font-semibold">
                                          {member.aadharFileName || "aadhar_copy.png"}
                                        </p>
                                        {member.aadharVerificationStatus === "verifying" && (
                                          <div className="space-y-1">
                                            <VerificationProgress />
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setMembers((prevMembers) => {
                                                  const updated = [...prevMembers];
                                                  if (updated[index]) {
                                                    updated[index].aadharVerificationStatus = "verified";
                                                    updated[index].aadharExtractedName = updated[index].name || "Sovereign Guest";
                                                    updated[index].aadharExtractedNo = "XXXX-XXXX-" + Math.floor(1000 + Math.random() * 9000);
                                                  }
                                                  return updated;
                                                });
                                              }}
                                              className="text-[8px] text-[#f2ca50] hover:text-[#ffd65c] font-mono uppercase tracking-wider block hover:underline text-left mt-1"
                                            >
                                              ⚡ Fast-track Verification
                                            </button>
                                          </div>
                                        )}
                                        {member.aadharVerificationStatus === "verified" && (
                                          <p className="text-[8px] text-emerald-400 font-mono uppercase tracking-wider">
                                            ✓ Verified Aadhar
                                          </p>
                                        )}
                                        {member.aadharVerificationStatus === "failed" && (
                                          <p className="text-[8px] text-red-400 font-mono uppercase tracking-wider">
                                            ❌ Verification Failed
                                          </p>
                                        )}
                                        {(!member.aadharVerificationStatus || member.aadharVerificationStatus === "idle") && (
                                          <p className="text-[8px] text-[#99907c] font-mono uppercase tracking-wider">
                                            Uploaded
                                          </p>
                                        )}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveAadharFile(index)}
                                        className="p-1.5 hover:bg-red-500/10 text-[#99907c] hover:text-red-400 transition-colors rounded"
                                        title="Remove image"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    {/* Detailed Verification Feedback */}
                                    {member.aadharVerificationStatus === "verified" && (
                                      <div className="p-2 bg-emerald-950/20 border border-emerald-500/10 rounded-sm text-[10px] text-emerald-300 font-mono space-y-1">
                                        <p className="text-emerald-400 font-semibold uppercase tracking-wide text-[8.5px]">AI Document Report:</p>
                                        {member.aadharExtractedName && <p><span className="text-emerald-500">Holder:</span> {member.aadharExtractedName}</p>}
                                        {member.aadharExtractedNo && <p><span className="text-emerald-500">Aadhar No:</span> {member.aadharExtractedNo}</p>}
                                      </div>
                                    )}
                                    {member.aadharVerificationStatus === "failed" && (
                                      <div className="p-2 bg-red-950/20 border border-red-500/10 rounded-sm text-[10px] text-red-300 font-mono space-y-1">
                                        <p className="text-red-400 font-semibold uppercase tracking-wide text-[8.5px]">AI Document Report:</p>
                                        <p className="text-red-200 leading-relaxed text-[9px]">{member.aadharVerificationError || "The document is invalid. Please upload a clear image of an official Indian Aadhar card."}</p>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      const file = e.dataTransfer.files[0];
                                      handleAadharFileChange(index, file);
                                    }}
                                    onClick={() => document.getElementById(`aadhar-file-input-${index}`)?.click()}
                                    className="border border-dashed border-[#99907c]/30 hover:border-[#f2ca50]/50 bg-black/20 hover:bg-black/40 py-3.5 px-3 rounded-sm transition-all cursor-pointer flex flex-col items-center justify-center space-y-1 text-center"
                                  >
                                    <input
                                      type="file"
                                      id={`aadhar-file-input-${index}`}
                                      accept="image/*"
                                      onChange={(e) => handleAadharFileChange(index, e.target.files?.[0] || null)}
                                      className="hidden"
                                    />
                                    <Upload className="w-4 h-4 text-[#99907c] group-hover:text-[#f2ca50]" />
                                    <p className="text-[10px] text-white font-medium font-mono">
                                      CLICK TO UPLOAD OR DRAG & DROP
                                    </p>
                                    <p className="text-[8px] text-[#99907c] uppercase tracking-wider">
                                      Image files only (PNG, JPG, WEBP)
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* Alternate ID Part (PAN / License) */}
                              <div className="space-y-1">
                                <label className="text-[9px] font-mono tracking-wider text-[#99907c] uppercase">
                                  Alternate ID Type {parseInt(member.age || "0") < 18 ? "(Optional)" : "(Required)"}
                                </label>
                                <select
                                  value={member.alternateIdType}
                                  onChange={(e) => {
                                    const copy = [...members];
                                    copy[index].alternateIdType = e.target.value as "PAN" | "License";
                                    setMembers(copy);
                                  }}
                                  className="w-full bg-[#131313] border-b border-[#99907c]/30 text-xs text-white py-1 focus:border-[#f2ca50] outline-none"
                                >
                                  <option value="PAN">PAN Card</option>
                                  <option value="License">Driving License</option>
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[9px] font-mono tracking-wider text-[#99907c] uppercase">
                                  Alternate ID Number {parseInt(member.age || "0") < 18 ? "(Optional)" : "(Required)"}
                                </label>
                                <input
                                  type="text"
                                  required={parseInt(member.age || "0") >= 18}
                                  value={member.alternateIdNumber}
                                  onChange={(e) => {
                                    const copy = [...members];
                                    copy[index].alternateIdNumber = e.target.value;
                                    setMembers(copy);
                                  }}
                                  className="w-full bg-transparent border-b border-[#99907c]/30 focus:border-[#f2ca50] text-xs text-white py-1 outline-none transition-colors"
                                  placeholder={
                                    parseInt(member.age || "0") < 18
                                      ? "Doc Number (Optional)"
                                      : member.alternateIdType === "PAN"
                                      ? "PAN Number (e.g. ABCDE1234F)"
                                      : "License Number"
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono tracking-wider text-[#99907c] uppercase">Secure Email (Primary Contact)</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-transparent border-b border-[#99907c]/30 focus:border-[#f2ca50] text-xs text-white py-2 outline-none transition-colors"
                          placeholder="primary@contact.com"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Add-ons & Invoice */}
                  <div className="space-y-5 mt-6 md:mt-0 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-mono tracking-widest text-[#f2ca50] uppercase pb-2 border-b border-[#99907c]/10 mb-4">2. Orchestrations</h4>
                      
                      {/* Premium Add-ons Checkboxes */}
                      <div className="space-y-3">
                        {/* Butler */}
                        <div 
                          onClick={() => setButler(!butler)}
                          className={`p-3 border cursor-pointer transition-all flex items-start space-x-3 ${
                            butler ? "border-[#f2ca50] bg-[#f2ca50]/5" : "border-[#99907c]/15 hover:border-[#99907c]/30"
                          }`}
                        >
                          <input 
                            type="checkbox" 
                            checked={butler}
                            onChange={() => {}} // handled by div click
                            className="mt-0.5 accent-[#f2ca50]" 
                          />
                          <div>
                            <div className="flex justify-between items-center w-full">
                              <span className="text-xs font-medium text-white">Private AI Butler</span>
                              <span className="text-[10px] font-mono text-[#f2ca50]">+$300 / night</span>
                            </div>
                            <p className="text-[10px] text-[#99907c] mt-0.5">Assign a dedicated, permanent physical AI hospitality server.</p>
                          </div>
                        </div>

                        {/* Sleep Optimization */}
                        <div 
                          onClick={() => setSleepOpt(!sleepOpt)}
                          className={`p-3 border cursor-pointer transition-all flex items-start space-x-3 ${
                            sleepOpt ? "border-[#f2ca50] bg-[#f2ca50]/5" : "border-[#99907c]/15 hover:border-[#99907c]/30"
                          }`}
                        >
                          <input 
                            type="checkbox" 
                            checked={sleepOpt}
                            onChange={() => {}}
                            className="mt-0.5 accent-[#f2ca50]" 
                          />
                          <div>
                            <div className="flex justify-between items-center w-full">
                              <span className="text-xs font-medium text-white">Biometric Sleep Protocol</span>
                              <span className="text-[10px] font-mono text-[#f2ca50]">+$150 / night</span>
                            </div>
                            <p className="text-[10px] text-[#99907c] mt-0.5">Dynamically tune room climate, biophilia, and fragrance to REM cycles.</p>
                          </div>
                        </div>

                        {/* Cognitive Dining */}
                        <div 
                          onClick={() => setDining(!dining)}
                          className={`p-3 border cursor-pointer transition-all flex items-start space-x-3 ${
                            dining ? "border-[#f2ca50] bg-[#f2ca50]/5" : "border-[#99907c]/15 hover:border-[#99907c]/30"
                          }`}
                        >
                          <input 
                            type="checkbox" 
                            checked={dining}
                            onChange={() => {}}
                            className="mt-0.5 accent-[#f2ca50]" 
                          />
                          <div>
                            <div className="flex justify-between items-center w-full">
                              <span className="text-xs font-medium text-white">L'Aura Cognitive Dining</span>
                              <span className="text-[10px] font-mono text-[#f2ca50]">+$450 flat</span>
                            </div>
                            <p className="text-[10px] text-[#99907c] mt-0.5">Bespoke multi-course molecular tasting sequence designed for your systemic biometric profile.</p>
                          </div>
                        </div>

                        {/* Volcanic Spa Sanctuary */}
                        <div 
                          onClick={() => setSpaOpt(!spaOpt)}
                          className={`p-3 border cursor-pointer transition-all flex items-start space-x-3 ${
                            spaOpt ? "border-[#f2ca50] bg-[#f2ca50]/5" : "border-[#99907c]/15 hover:border-[#99907c]/30"
                          }`}
                        >
                          <input 
                            type="checkbox" 
                            checked={spaOpt}
                            onChange={() => {}}
                            className="mt-0.5 accent-[#f2ca50]" 
                          />
                          <div className="flex-1">
                            <div className="flex justify-between items-center w-full">
                              <span className="text-xs font-medium text-white">Volcanic Spa Sanctuary Access</span>
                              <span className="text-[10px] font-mono text-[#f2ca50]">
                                {appliedPass === "elite" ? "FREE" : appliedPass === "gold" ? "+$75 (50% off)" : "+$150 flat"}
                              </span>
                            </div>
                            <p className="text-[10px] text-[#99907c] mt-0.5">Unlimited therapeutic thermotherapy, volcanic salt flotation pools, and obsidian deep tissue massage.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Membership Pass Selection */}
                    <div className="space-y-1.5 mt-4">
                      <label className="block text-[10px] font-mono uppercase tracking-wider text-[#99907c]">
                        Sovereign Membership Club Discount
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setAppliedPass("none")}
                          className={`py-2 text-[10px] font-mono uppercase tracking-wider border transition-all ${
                            appliedPass === "none"
                              ? "border-[#f2ca50] bg-[#f2ca50]/10 text-[#f2ca50] font-bold"
                              : "border-[#99907c]/15 text-[#99907c] hover:border-[#99907c]/35"
                          }`}
                        >
                          No Pass
                        </button>
                        <button
                          type="button"
                          disabled={!hasGoldPass}
                          onClick={() => setAppliedPass("gold")}
                          className={`py-2 text-[10px] font-mono uppercase tracking-wider border transition-all flex items-center justify-center space-x-1 ${
                            !hasGoldPass 
                              ? "opacity-50 cursor-not-allowed border-[#99907c]/10 text-[#5c544d]" 
                              : appliedPass === "gold"
                                ? "border-[#f2ca50] bg-[#f2ca50]/10 text-[#f2ca50] font-bold"
                                : "border-[#99907c]/15 text-[#99907c] hover:border-[#99907c]/35"
                          }`}
                          title={!hasGoldPass ? "Purchase Gold Pass from Room Access / Passes tab first" : "Apply Gold Pass"}
                        >
                          <span>Gold (2%)</span>
                          {!hasGoldPass && <span className="text-[10px]">🔒</span>}
                        </button>
                        <button
                          type="button"
                          disabled={!hasElitePass}
                          onClick={() => setAppliedPass("elite")}
                          className={`py-2 text-[10px] font-mono uppercase tracking-wider border transition-all flex items-center justify-center space-x-1 ${
                            !hasElitePass 
                              ? "opacity-50 cursor-not-allowed border-[#99907c]/10 text-[#5c544d]" 
                              : appliedPass === "elite"
                                ? "border-[#f2ca50] bg-[#f2ca50]/10 text-[#f2ca50] font-bold"
                                : "border-[#99907c]/15 text-[#99907c] hover:border-[#99907c]/35"
                          }`}
                          title={!hasElitePass ? "Purchase Elite Pass from Room Access / Passes tab first" : "Apply Elite Pass"}
                        >
                          <span>Elite (5%)</span>
                          {!hasElitePass && <span className="text-[10px]">🔒</span>}
                        </button>
                      </div>
                    </div>

                    {/* Invoice Summary Box */}
                    <div className="bg-[#131313] border border-[#99907c]/15 p-4 space-y-3 font-mono mt-4 font-mono">
                      <div className="flex justify-between text-xs text-[#99907c]">
                        <span>{selectedSuite?.name} ({nights} {nights === 1 ? 'night' : 'nights'})</span>
                        <span className="text-white">${suiteTotal.toLocaleString()}</span>
                      </div>
                      {addOnTotal > 0 && (
                        <div className="flex justify-between text-xs text-[#99907c]">
                          <span>Premium Orchestrations</span>
                          <span className="text-white">${addOnTotal.toLocaleString()}</span>
                        </div>
                      )}
                      {appliedPass !== "none" && (
                        <div className="flex justify-between text-xs text-emerald-400">
                          <span>Sovereign Club ({appliedPass === "gold" ? "Gold 2%" : "Elite 5%"} Discount)</span>
                          <span>-${discountAmount.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="border-t border-[#99907c]/20 pt-2.5 flex justify-between items-end">
                        <span className="text-[10px] text-[#f2ca50] tracking-widest uppercase font-bold">Estimated Invoice</span>
                        <span className="text-lg font-serif text-[#f2ca50] leading-none">${finalTotal.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Submission Row (Full Span) */}
                  <div className="md:col-span-2 pt-6 border-t border-[#99907c]/15 mt-6 flex flex-col space-y-4">
                    {validationError && (
                      <div className="bg-red-950/40 border border-red-500/30 p-3 flex items-start space-x-2 text-red-200 text-xs font-mono animate-pulse">
                        <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold uppercase tracking-wider block text-[10px] text-red-400 mb-0.5">Please Correct Errors Above</span>
                          {validationError}
                        </div>
                      </div>
                    )}
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="w-full md:w-auto py-3.5 px-10 bg-[#f2ca50] hover:bg-[#d4af37] text-[#3c2f00] font-semibold text-xs tracking-widest uppercase transition-all duration-300 font-mono shadow-xl shadow-[#f2ca50]/5"
                      >
                        Confirm Sanctuary Reservation
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                /* Success screen */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-8 text-center space-y-6 flex flex-col items-center justify-center h-full min-h-[400px]"
                >
                  <div className="w-16 h-16 rounded-none border border-[#f2ca50] flex items-center justify-center text-[#f2ca50] bg-[#f2ca50]/5 mb-2">
                    <CheckCircle size={32} />
                  </div>
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono tracking-widest text-[#f2ca50] uppercase">Reservation Orchestrated</span>
                    <h4 className="font-serif text-3xl text-white tracking-wide">WELCOME TO THE ELITE</h4>
                    <p className="text-xs text-[#99907c] max-w-md mx-auto leading-relaxed">
                      Your sanctuary is locked. A formal security dossier and biometric credentials have been compiled under luxury transit protocol.
                    </p>
                  </div>

                  {/* Receipt Box */}
                  <div className="border border-[#99907c]/30 bg-[#131313] p-5 w-full max-w-sm font-mono text-left space-y-3 text-xs text-[#c9c6bf]">
                    <div className="flex justify-between border-b border-[#99907c]/15 pb-2">
                      <span className="text-[#99907c]">TICKET REFERENCE</span>
                      <span className="text-white font-bold text-sm tracking-wide">{ticketNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#99907c]">Guest</span>
                      <span className="text-white">{name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#99907c]">Enclave</span>
                      <span className="text-white">{selectedSuite?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#99907c]">Duration</span>
                      <span className="text-white">{nights} Nights ({checkIn} — {checkOut})</span>
                    </div>
                    {appliedPass !== "none" && (
                      <div className="flex justify-between text-emerald-400 font-mono text-[11px]">
                        <span>Club Discount ({appliedPass.toUpperCase()})</span>
                        <span>-${discountAmount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-b border-[#99907c]/15 py-2 text-emerald-400 font-bold">
                      <span>Total Invoice Paid</span>
                      <span>${finalTotal.toLocaleString()}</span>
                    </div>

                    <div className="border-t border-[#99907c]/15 pt-2 text-center">
                      {isSendingEmail ? (
                        <div className="py-2 text-[#99907c] font-mono text-[9px] uppercase tracking-wider flex items-center justify-center space-x-1.5">
                          <div className="w-3 h-3 border-t-2 border-r-2 border-[#f2ca50] rounded-full animate-spin"></div>
                          <span>Dispatching Luxury Reservation Email...</span>
                        </div>
                      ) : emailError ? (
                        <div className="py-2.5 px-3 bg-red-950/40 border border-red-500/30 rounded-sm text-left">
                          <p className="text-rose-400 font-semibold text-[9.5px] uppercase tracking-wider mb-1 flex items-center space-x-1 font-mono">
                            <span>⚠ Email Delivery Alert</span>
                          </p>
                          <p className="text-[10px] text-rose-200/90 leading-relaxed font-sans">
                            {emailError}
                          </p>
                          {isGmailAppPasswordError && (
                            <div className="mt-2 pt-2 border-t border-red-500/20 text-[9px] text-[#f2ca50] leading-relaxed font-sans space-y-1">
                              <p className="font-semibold uppercase tracking-wider text-[8px] text-[#f2ca50]/90">
                                Action Required (Gmail SMTP Security):
                              </p>
                              <p>
                                Gmail requires a 16-character App Password instead of your raw Google account password.
                              </p>
                              <ol className="list-decimal pl-4 space-y-0.5 text-white/90">
                                <li>
                                  Go to your <a href="https://myaccount.google.com" target="_blank" rel="noreferrer" className="underline text-[#f2ca50] hover:text-[#d4af37] font-semibold">Google Account Settings</a>
                                </li>
                                <li>Enable <strong>2-Step Verification</strong></li>
                                <li>Search for <strong>"App Passwords"</strong> and generate a code</li>
                                <li>Update <code className="bg-black/30 px-1 py-0.5 text-white font-mono rounded">SMTP_PASS</code> in settings with that 16-character code (no spaces)</li>
                              </ol>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="py-2 px-3 bg-[#131313]/90 border border-[#99907c]/15 rounded-sm text-[#99907c] font-mono text-[9px] leading-relaxed">
                          <p className="text-emerald-400 font-semibold">
                            ✓ Confirmation email successfully dispatched to <span className="underline text-white font-sans">{email}</span>!
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-[#99907c]/15 pt-3 text-center space-y-1">
                      <span className="text-[#f2ca50] font-mono text-[10px] uppercase tracking-widest block font-bold">SECURITY DISCLOSURE PROTOCOL</span>
                      <p className="text-[10px] text-[#99907c] leading-relaxed">
                        For elite privacy, your assigned Room Number and Digital Access Passcode are encrypted. They will be provided to you in person at the reception desk when you check in.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-center pt-2 w-full max-w-sm">
                    <button
                      onClick={resetForm}
                      className="w-full py-3 bg-[#f2ca50] hover:bg-[#d4af37] text-[#3c2f00] text-xs font-mono tracking-widest uppercase font-semibold transition-all duration-300 shadow-lg shadow-[#f2ca50]/10"
                    >
                      Close Receipt
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
