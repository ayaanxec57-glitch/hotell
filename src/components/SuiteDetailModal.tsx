import React, { useState } from "react";
import { motion } from "motion/react";
import { X, Calendar, Sparkles, Compass, Shield, Heart } from "lucide-react";
import { Suite } from "../types";

interface SuiteDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  suite: Suite | undefined;
  onBookNow: (suiteId: string) => void;
  isLightTheme?: boolean;
}

export default function SuiteDetailModal({
  isOpen,
  onClose,
  suite,
  onBookNow,
  isLightTheme = false
}: SuiteDetailModalProps) {
  if (!isOpen || !suite) return null;

  const images = suite.images && suite.images.length > 0 ? suite.images : [suite.image];
  const [activeImg, setActiveImg] = useState(images[0]);

  const textColor = isLightTheme ? "text-[#2c2925]" : "text-[#e5e2e1]";
  const textMuted = isLightTheme ? "text-[#786c5f]" : "text-[#99907c]";
  const bgCard = isLightTheme ? "bg-[#faf8f5]" : "bg-[#0f0f0f]";
  const bgOverlay = isLightTheme ? "bg-white/95" : "bg-[#070707]/95";
  const borderCol = isLightTheme ? "border-[#786c5f]/15" : "border-[#99907c]/10";
  const textGold = isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]";
  const bgGold = isLightTheme ? "bg-[#8e6f20]" : "bg-[#f2ca50]";
  const hoverGold = isLightTheme ? "hover:bg-[#715818]" : "hover:bg-[#dfba4a]";

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden flex items-center justify-center p-0 md:p-6 lg:p-12">
      {/* Immersive backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/90 backdrop-blur-md z-0"
      />

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.4 }}
        className={`relative z-10 w-full h-full md:h-auto md:max-w-6xl md:rounded-lg overflow-hidden border flex flex-col md:flex-row ${bgCard} ${borderCol} shadow-2xl`}
      >
        {/* Left / Top: Full Display Hero Image */}
        <div className="relative w-full md:w-3/5 h-[40vh] md:h-[80vh] flex flex-col justify-between overflow-hidden bg-black shrink-0">
          <img
            src={activeImg}
            alt={suite.name}
            className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/40 z-10" />

          {/* Top navigation controls over image */}
          <div className="relative z-20 p-6 flex justify-between items-start">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#dfba4a] uppercase bg-black/50 backdrop-blur-md px-3 py-1.5 border border-white/10 rounded-sm">
              {suite.bestSeller ? "★ Premiere Enclave" : "Sovereign Sanctuary"}
            </span>
          </div>

          {/* Bottom title display over image */}
          <div className="relative z-20 p-6 md:p-10 text-white space-y-2 mt-auto">
            <span className="text-[9px] font-mono tracking-[0.3em] uppercase text-[#f2ca50]">
              The Ultimate Comfort
            </span>
            <h1 className="font-serif text-3xl md:text-5xl tracking-wide font-light">
              {suite.name}
            </h1>
            <p className="text-xs text-gray-300 font-sans max-w-lg leading-relaxed font-light">
              {suite.description}
            </p>
          </div>

          {/* Gallery selector at the bottom left */}
          {images.length > 1 && (
            <div className="absolute bottom-6 right-6 z-20 flex gap-2">
              {images.map((imgUrl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImg(imgUrl)}
                  className={`w-12 h-12 rounded border overflow-hidden transition-all duration-300 relative ${
                    activeImg === imgUrl 
                      ? "border-[#f2ca50] scale-105" 
                      : "border-white/20 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img 
                    src={imgUrl} 
                    alt="Thumbnail" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer" 
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200";
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right / Bottom: Details & Booking Panel */}
        <div className={`w-full md:w-2/5 p-6 md:p-10 flex flex-col justify-between overflow-y-auto max-h-[60vh] md:max-h-[80vh] ${bgCard}`}>
          {/* Header */}
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <span className={`text-[9px] font-mono tracking-widest uppercase ${textMuted}`}>
                  Enclave Signature Vibe
                </span>
                <p className={`font-serif text-lg tracking-wide ${textColor} mt-0.5`}>
                  {suite.id === "zenith" ? "Architectural Avant-Garde" : "Basalt & Golden Opulence"}
                </p>
              </div>
              <button
                onClick={onClose}
                className={`p-2 rounded-full border transition-colors ${
                  isLightTheme 
                    ? "border-[#786c5f]/20 hover:bg-[#786c5f]/10 text-black" 
                    : "border-white/10 hover:bg-white/5 text-white"
                }`}
                title="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* Price section */}
            <div className={`p-4 border rounded-sm flex items-center justify-between ${borderCol} bg-black/5`}>
              <div className="text-left">
                <span className={`text-[9px] font-mono tracking-widest uppercase block ${textMuted}`}>
                  Luxury Rate
                </span>
                <span className="text-[9px] text-[#99907c] font-sans">All-Inclusive Luxury Amenities Included</span>
              </div>
              <div className="text-right">
                <p className={`font-serif text-2xl font-bold ${textGold}`}>
                  ${suite.price.toLocaleString()}
                </p>
                <span className={`text-[8.5px] font-mono tracking-wider uppercase ${textMuted}`}>
                  per night
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <span className={`text-[10px] font-mono tracking-widest uppercase block ${textMuted}`}>
                Sanctuary Overview
              </span>
              <p className={`text-xs leading-relaxed font-light ${textColor}`}>
                {suite.longDescription}
              </p>
            </div>

            {/* Features list */}
            <div className="space-y-3 pt-2">
              <span className={`text-[10px] font-mono tracking-widest uppercase block ${textMuted}`}>
                Sovereign Privileges & Features
              </span>
              <div className="grid grid-cols-1 gap-2.5">
                {suite.features.map((feature, i) => (
                  <div key={i} className={`flex items-start gap-2.5 text-xs font-sans ${textColor}`}>
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${bgGold}`} />
                    <span className="font-light leading-snug">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Premium assurances */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-dashed border-[#99907c]/20">
              <div className="flex items-center gap-2">
                <Shield size={14} className={textGold} />
                <span className="text-[9.5px] font-mono uppercase tracking-wider text-gray-400">Secure Vault Access</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles size={14} className={textGold} />
                <span className="text-[9.5px] font-mono uppercase tracking-wider text-gray-400">AI Adaptive Comfort</span>
              </div>
            </div>
          </div>

          {/* Booking Action section */}
          <div className="pt-8 mt-6 border-t border-[#99907c]/10 space-y-3">
            <button
              onClick={() => onBookNow(suite.id)}
              className={`w-full py-3 px-6 text-xs font-mono font-bold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 rounded-sm shadow-lg ${bgGold} hover:scale-[1.01] text-black ${hoverGold}`}
            >
              <Calendar size={14} />
              <span>Instantly Book This Enclave</span>
            </button>
            <p className="text-[8px] font-mono tracking-wider text-center uppercase text-[#99907c]">
              ✓ No Pre-payment required • Secure with Identity Validation
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
