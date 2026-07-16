import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Crown, Volume2, User, Globe, Shield, Check, Camera, Upload } from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLightTheme?: boolean;
  userName: string;
  profileImage: string;
  onSave: (newUserName: string, newProfileImage: string) => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  isLightTheme = false,
  userName,
  profileImage,
  onSave,
}: SettingsModalProps) {
  const [tempName, setTempName] = useState(userName);
  const [tempImage, setTempImage] = useState(profileImage);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTempName(userName);
      setTempImage(profileImage);
    }
  }, [userName, profileImage, isOpen]);

  const [tier, setTier] = useState("Elite Member");
  const [notifications, setNotifications] = useState(true);
  const [audioLevel, setAudioLevel] = useState(80);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(tempName, tempImage);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setTempImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const presetImages = [
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150",
  ];

  const tiers = ["Elite Member", "Sovereign Founder", "Royal Benefactor"];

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
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-150"
          />

          {/* Dialog Container */}
          <div className="fixed inset-0 z-160 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className={`w-full max-w-md border p-6 md:p-8 flex flex-col justify-between shadow-2xl relative ${
                isLightTheme 
                  ? "bg-[#fbf9f6] border-[#786c5f]/30 text-[#2c2925] shadow-[#786c5f]/15" 
                  : "bg-[#131313] border border-[#99907c]/25 text-[#e5e2e1] shadow-[#000]/70"
              }`}
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className={`absolute top-4 right-4 p-1.5 transition-all border ${
                  isLightTheme 
                    ? "border-[#786c5f]/15 text-[#786c5f] hover:text-[#8e6f20]" 
                    : "border-[#99907c]/10 text-[#99907c] hover:text-[#f2ca50]"
                }`}
                aria-label="Close settings"
              >
                <X size={14} />
              </button>

              <div className="space-y-6">
                {/* Title */}
                <div className="border-b pb-3 flex items-center space-x-2.5">
                  <Crown size={18} className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"} />
                  <h3 className="font-serif text-xl tracking-wide font-light">SYSTEM PREFERENCES</h3>
                </div>

                {/* Profile Name setting */}
                <div className="space-y-1.5">
                  <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                    isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                  }`}>
                    Sovereign Identity Name
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#99907c]">
                      <User size={13} />
                    </span>
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className={`w-full pl-9 pr-4 py-2 text-xs border focus:outline-none transition-all ${
                        isLightTheme 
                          ? "bg-[#f4efe9] border-[#786c5f]/20 text-[#2c2925] focus:border-[#8e6f20]" 
                          : "bg-[#181818] border-[#99907c]/20 text-white focus:border-[#f2ca50]"
                      }`}
                    />
                  </div>
                </div>

                {/* Profile Image setting */}
                <div className="space-y-2.5">
                  <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                    isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                  }`}>
                    Sovereign Profile Portrait
                  </label>
                  <div className="flex items-center space-x-4">
                    {/* Preview Circle */}
                    <div className={`relative w-12 h-12 rounded-full overflow-hidden shrink-0 p-[1px] ${
                      isLightTheme ? "bg-gradient-to-tr from-[#8e6f20] to-[#786c5f]" : "bg-gradient-to-tr from-[#f2ca50] to-[#b7b5ae]"
                    }`}>
                      {tempImage ? (
                        <img
                          src={tempImage}
                          alt="Preview"
                          className="w-full h-full object-cover rounded-full"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className={`w-full h-full rounded-full flex items-center justify-center font-serif text-base font-bold ${
                          isLightTheme ? "bg-[#f4efe9] text-[#8e6f20]" : "bg-[#1d1d1d] text-[#f2ca50]"
                        }`}>
                          {tempName ? tempName.trim().charAt(0).toUpperCase() : "E"}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer animate-fade-in" onClick={() => fileInputRef.current?.click()}>
                        <Camera size={12} className="text-white" />
                      </div>
                    </div>

                    {/* Upload Custom & Reset Buttons */}
                    <div className="flex flex-col space-y-1 flex-1">
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className={`px-2 py-1 text-[9px] font-mono uppercase tracking-widest border flex items-center space-x-1.5 transition-colors ${
                            isLightTheme 
                              ? "border-[#786c5f]/30 text-[#786c5f] hover:bg-[#786c5f]/5" 
                              : "border-[#99907c]/20 text-[#e5e2e1] hover:bg-white/5"
                          }`}
                        >
                          <Upload size={8} />
                          <span>Upload Pic</span>
                        </button>
                        {tempImage && (
                          <button
                            type="button"
                            onClick={() => setTempImage("")}
                            className="text-[9px] font-mono text-red-400 hover:text-red-300 uppercase tracking-widest border border-red-500/25 px-1.5 py-1"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <p className="text-[8px] text-[#99907c] font-mono leading-tight">PNG, JPG, or GIF. Falls back to first initial if empty.</p>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* Preset Portraits Options */}
                  <div className="space-y-1">
                    <span className="text-[8px] font-mono uppercase tracking-wider text-[#99907c] block">Or select an elegant portrait signature:</span>
                    <div className="flex items-center space-x-2 pt-0.5">
                      {presetImages.map((img, i) => {
                        const isSelected = tempImage === img;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setTempImage(img)}
                            className={`relative w-7 h-7 rounded-full overflow-hidden p-[1px] transition-all hover:scale-105 ${
                              isSelected 
                                ? isLightTheme ? "ring-2 ring-[#8e6f20]" : "ring-2 ring-[#f2ca50]"
                                : "opacity-60 hover:opacity-100"
                            }`}
                          >
                            <img src={img} alt={`Preset ${i + 1}`} className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Sovereign Tier selection */}
                <div className="space-y-2">
                  <label className={`block text-[9px] font-mono uppercase tracking-widest ${
                    isLightTheme ? "text-[#786c5f]" : "text-[#99907c]"
                  }`}>
                    Sovereign Access Tier
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {tiers.map((t) => {
                      const active = tier === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTier(t)}
                          className={`py-2 px-1 text-[9px] font-mono uppercase tracking-wider border transition-all ${
                            active
                              ? isLightTheme 
                                ? "bg-[#8e6f20] border-[#8e6f20] text-white" 
                                : "bg-[#f2ca50] border-[#f2ca50] text-[#3c2f00]"
                              : isLightTheme
                                ? "bg-[#f4efe9] border-[#786c5f]/15 text-[#786c5f] hover:border-[#786c5f]/40"
                                : "bg-white/5 border-[#99907c]/10 text-[#99907c] hover:border-[#99907c]/30"
                          }`}
                        >
                          {t.split(" ")[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Audio and notification preferences */}
                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Volume2 size={14} className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"} />
                      <span className="text-xs font-serif font-light">Ambient Audio Level</span>
                    </div>
                    <span className="text-[10px] font-mono font-medium">{audioLevel}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={audioLevel}
                    onChange={(e) => setAudioLevel(Number(e.target.value))}
                    className="w-full accent-[#d4af37] bg-white/10"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center space-x-2">
                      <Globe size={14} className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"} />
                      <span className="text-xs font-serif font-light">Automatic Sync (IST Zone)</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={notifications}
                      onChange={() => setNotifications(!notifications)}
                      className="accent-[#d4af37] h-3.5 w-3.5"
                    />
                  </div>
                </div>

                {/* Privacy & Encryption indicator */}
                <div className={`p-3 border flex items-center space-x-3 text-[10px] font-mono leading-relaxed ${
                  isLightTheme ? "bg-[#f4efe9] border-[#786c5f]/15 text-[#786c5f]" : "bg-white/5 border-[#99907c]/10 text-[#99907c]"
                }`}>
                  <Shield size={14} className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"} />
                  <span>Sovereign Identity profile encrypted with AES-256 level 5 security.</span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-6 mt-6 border-t border-white/5 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className={`flex-1 py-2.5 text-[10px] font-mono uppercase tracking-widest border transition-colors ${
                    isLightTheme
                      ? "border-[#786c5f]/30 text-[#786c5f] hover:bg-[#786c5f]/5"
                      : "border-[#99907c]/20 text-[#99907c] hover:bg-white/5"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className={`flex-1 py-2.5 text-[10px] font-mono uppercase font-semibold tracking-widest transition-all text-center flex items-center justify-center space-x-1.5 ${
                    isLightTheme
                      ? "bg-[#8e6f20] text-white hover:bg-[#725818]"
                      : "bg-[#f2ca50] text-[#3c2f00] hover:bg-[#d4af37]"
                  }`}
                >
                  {saved ? (
                    <>
                      <Check size={12} />
                      <span>Saved</span>
                    </>
                  ) : (
                    <span>Save Preference</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
