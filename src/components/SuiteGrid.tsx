import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Suite } from "../types";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface SuiteGridProps {
  suites: Suite[];
  onBookSuite: (suiteId: string) => void;
  activeSuiteId?: string;
  onSelectSuite: (suiteId: string) => void;
  isLightTheme?: boolean;
}

export default function SuiteGrid({ 
  suites, 
  onBookSuite, 
  activeSuiteId, 
  onSelectSuite,
  isLightTheme = false 
}: SuiteGridProps) {
  return (
    <div className="space-y-8 font-sans">
      <div className={`flex flex-col sm:flex-row sm:items-end justify-between border-b pb-4 gap-4 ${
        isLightTheme ? "border-[#786c5f]/20" : "border-[#99907c]/20"
      }`}>
        <div>
          <span className={`text-[10px] font-mono tracking-widest uppercase ${
            isLightTheme ? "text-[#8e6f20]" : "text-[#99907c]"
          }`}>Private Enclaves</span>
          <h2 className={`font-serif text-3xl md:text-4xl tracking-wide mt-1 font-light ${
            isLightTheme ? "text-[#1f1a17]" : "text-white"
          }`}>
            SELECT YOUR VANTAGE POINT
          </h2>
        </div>
        <button 
          onClick={() => onBookSuite("")}
          className={`group flex items-center space-x-2 text-xs font-mono tracking-widest uppercase transition-colors self-start sm:self-auto ${
            isLightTheme ? "text-[#8e6f20] hover:text-[#2c2925]" : "text-[#f2ca50] hover:text-white"
          }`}
        >
          <span>VIEW ALL SUITES</span>
          <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
            isLightTheme 
              ? "border-[#8e6f20] group-hover:bg-[#8e6f20] group-hover:text-white" 
              : "border-[#f2ca50] group-hover:bg-[#f2ca50] group-hover:text-black"
          }`}>
            <ArrowRight size={12} className="transform group-hover:translate-x-0.5 transition-transform" />
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {suites.map((suite, idx) => (
          <SuiteCard
            key={suite.id}
            suite={suite}
            idx={idx}
            isSelected={activeSuiteId === suite.id}
            onSelectSuite={onSelectSuite}
            onBookSuite={onBookSuite}
            isLightTheme={isLightTheme}
          />
        ))}
      </div>
    </div>
  );
}

interface SuiteCardProps {
  key?: any;
  suite: Suite;
  idx: number;
  isSelected: boolean;
  onSelectSuite: (id: string) => void;
  onBookSuite: (id: string) => void;
  isLightTheme: boolean;
}

function SuiteCard({
  suite,
  idx,
  isSelected,
  onSelectSuite,
  onBookSuite,
  isLightTheme,
}: SuiteCardProps) {
  const images = suite.images && suite.images.length > 0 ? suite.images : [suite.image];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-play effect: cycles images every 4.5 seconds unless mouse is hovering
  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setCurrentIdx((prevIdx) => (prevIdx + 1) % images.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [images.length, isHovered]);

  const activeImg = images[currentIdx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.015, y: -4 }}
      whileTap={{ scale: 0.985 }}
      style={{ transform: "translateZ(0)", backfaceVisibility: "hidden" }}
      transition={{ 
        type: "spring",
        stiffness: 250,
        damping: 25,
        mass: 0.6,
        opacity: { duration: 0.4, delay: idx * 0.05 },
        y: { type: "spring", stiffness: 250, damping: 25 },
        scale: { type: "spring", stiffness: 350, damping: 22 }
      }}
      onClick={() => onSelectSuite(suite.id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative h-[450px] bg-[#1a1a1a] overflow-hidden cursor-pointer flex flex-col justify-end p-6 transition-shadow duration-300 ${
        isSelected 
          ? isLightTheme 
            ? "shadow-2xl shadow-black/10" 
            : "shadow-2xl shadow-black/60" 
          : ""
      }`}
    >
      {/* Absolute Border Overlay to prevent any image bleed/pop-out glitches */}
      <div 
        className={`absolute inset-0 pointer-events-none z-10 transition-all duration-300 border ${
          isSelected 
            ? isLightTheme 
              ? "border-[#786c5f]/50 shadow-[0_0_15px_rgba(0,0,0,0.06)]" 
              : "border-white/30 shadow-[0_0_15px_rgba(255,255,255,0.08)]" 
            : isLightTheme 
              ? "border-[#786c5f]/15 group-hover:border-[#786c5f]/30 group-hover:shadow-[0_0_10px_rgba(0,0,0,0.04)]" 
              : "border-[#99907c]/15 group-hover:border-white/15 group-hover:shadow-[0_0_10px_rgba(255,255,255,0.04)]"
        }`} 
      />
      {/* Full-bleed background image with slideshow overlay controls - inset by 1px to guarantee no border-overflow bleeding */}
      <div className="absolute inset-[1px] z-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent z-10" />
        <img
          src={activeImg}
          alt={suite.name}
          className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-[1200ms] ease-out"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200";
          }}
        />

        {/* Slideshow pagination dot indicators overlaid on the image */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/5">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIdx(i);
                }}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  currentIdx === i
                    ? isLightTheme
                      ? "bg-[#8e6f20] w-3"
                      : "bg-[#f2ca50] w-3"
                    : "bg-white/40 hover:bg-white/70"
                }`}
                title={`View image ${i + 1}`}
              />
            ))}
          </div>
        )}

        {/* Overlay Navigation Chevrons */}
        {isHovered && images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIdx((prev) => (prev - 1 + images.length) % images.length);
              }}
              className={`absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm border flex items-center justify-center text-white transition-all duration-300 hover:scale-105 hover:bg-[#131313] ${
                isLightTheme ? "border-[#8e6f20]/20 text-[#f2ca50] hover:text-[#8e6f20]" : "border-white/10 hover:text-[#f2ca50]"
              }`}
              title="Previous View"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIdx((prev) => (prev + 1) % images.length);
              }}
              className={`absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm border flex items-center justify-center text-white transition-all duration-300 hover:scale-105 hover:bg-[#131313] ${
                isLightTheme ? "border-[#8e6f20]/20 text-[#f2ca50] hover:text-[#8e6f20]" : "border-white/10 hover:text-[#f2ca50]"
              }`}
              title="Next View"
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}
      </div>

      {/* Best Seller / Luxury Tag */}
      {suite.bestSeller && (
        <div className={`absolute top-6 left-6 z-20 text-[9px] font-mono tracking-widest font-bold px-3 py-1 uppercase ${
          isLightTheme ? "bg-[#8e6f20] text-white" : "bg-[#f2ca50] text-[#3c2f00]"
        }`}>
          Best Seller
        </div>
      )}

      {/* Price Tag Overlay */}
      <div className={`absolute top-6 right-6 z-20 bg-black/60 backdrop-blur-md border px-4 py-2 text-right ${
        isLightTheme ? "border-[#786c5f]/30" : "border-[#99907c]/30"
      }`}>
        <div className="text-white font-serif text-lg leading-none">
          <span className={`text-xs font-sans mr-0.5 ${isLightTheme ? "text-[#dfba4a]" : "text-[#f2ca50]"}`}>$</span>
          {suite.price.toLocaleString()}
        </div>
        <div className="text-[9px] text-[#99907c] font-mono uppercase tracking-wider mt-0.5">
          per night
        </div>
      </div>

      {/* Content Overlay */}
      <div className="relative z-20 space-y-4">
        <div className={`space-y-1.5 border-l-2 pl-4 ${
          isLightTheme ? "border-[#8e6f20]/40" : "border-[#f2ca50]/40"
        }`}>
          <h3 className={`font-serif text-2xl text-white tracking-wide transition-colors ${
            isLightTheme ? "group-hover:text-[#dfba4a]" : "group-hover:text-[#f2ca50]"
          }`}>
            {suite.name}
          </h3>
          <p className="text-xs text-[#d0c5af] tracking-wide font-sans line-clamp-1">
            {suite.description}
          </p>
        </div>

        {/* Expanded Details on Hover/Select (Premium typography transition, smooth height) */}
        <div className="h-0 group-hover:h-auto overflow-hidden opacity-0 group-hover:opacity-100 transition-all duration-500 space-y-3">
          <p className="text-[11px] text-[#99907c] leading-relaxed font-sans line-clamp-2">
            {suite.longDescription}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {suite.features.slice(0, 3).map((f, i) => (
              <span key={i} className="text-[9px] font-mono tracking-wide uppercase px-2 py-0.5 bg-white/5 border border-white/10 text-[#c9c6bf]">
                {f}
              </span>
            ))}
          </div>

          {/* Luxury Gallery Thumbnails */}
          {images.length > 1 && (
            <div className="pt-1.5 space-y-1">
              <span className="text-[8px] font-mono uppercase tracking-widest text-[#99907c] block">Explore Sanctuary Views:</span>
              <div className="flex space-x-2">
                {images.map((imgUrl, i) => {
                  const isImgSelected = currentIdx === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentIdx(i);
                      }}
                      className={`relative w-12 h-8 rounded border overflow-hidden transition-all ${
                        isImgSelected
                          ? isLightTheme ? "border-[#8e6f20] ring-1 ring-[#8e6f20]" : "border-[#f2ca50] ring-1 ring-[#f2ca50]"
                          : "border-white/10 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img 
                        src={imgUrl} 
                        alt={`View ${i + 1}`} 
                        className="w-full h-full object-cover" 
                        referrerPolicy="no-referrer" 
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200";
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          {/* Select Circle state indicators */}
          <div className="flex items-center space-x-2">
            <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
              isSelected 
                ? isLightTheme ? "border-[#8e6f20]" : "border-[#f2ca50]" 
                : isLightTheme ? "border-[#786c5f]/40 group-hover:border-[#8e6f20]/50" : "border-[#99907c]/40 group-hover:border-[#f2ca50]/50"
            }`}>
              {isSelected && <div className={`w-2 h-2 rounded-full ${isLightTheme ? "bg-[#8e6f20]" : "bg-[#f2ca50]"}`} />}
            </div>
            <span className="text-[10px] font-mono tracking-widest text-[#99907c] uppercase group-hover:text-[#d0c5af] transition-colors">
              {isSelected ? "Sanctuary Selected" : "Select Vantage"}
            </span>
          </div>

          {/* Booking Trigger Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBookSuite(suite.id);
            }}
            className={`py-2.5 px-5 bg-transparent border text-[10px] font-mono font-semibold tracking-widest uppercase transition-all duration-300 ${
              isLightTheme 
                ? "border-[#8e6f20] text-[#dfba4a] hover:bg-[#8e6f20] hover:text-white" 
                : "border-[#f2ca50] text-[#f2ca50] hover:bg-[#f2ca50] hover:text-[#3c2f00]"
            }`}
          >
            Book Now
          </button>
        </div>
      </div>
    </motion.div>
  );
}
