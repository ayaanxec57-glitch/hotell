import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Crown, Layers } from "lucide-react";
import { Slide } from "../types";

interface SlideshowProps {
  slides: Slide[];
  onOpenBooking: () => void;
  isLightTheme?: boolean;
}

export default function Slideshow({ slides, onOpenBooking, isLightTheme = false }: SlideshowProps) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto transition slides unless hovered
  useEffect(() => {
    if (!isHovered) {
      timerRef.current = setInterval(() => {
        setDirection(1);
        setCurrent((prev) => (prev + 1) % slides.length);
      }, 7000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isHovered, slides.length]);

  const handlePrev = () => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const slideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      scale: 1.08,
    }),
    center: {
      opacity: 1,
      scale: 1,
      transition: {
        opacity: { duration: 1.2, ease: "easeInOut" },
        scale: { duration: 10, ease: "easeOut" }, // Slow Ken Burns effect
      },
    },
    exit: {
      opacity: 0,
      scale: 0.96,
      transition: {
        opacity: { duration: 0.8, ease: "easeInOut" },
      },
    },
  };

  const activeSlide = slides[current];

  return (
    <div 
      className="relative w-full h-full bg-[#0d0d0d] overflow-hidden select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Slides Content */}
      <div className="absolute inset-0 w-full h-full z-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={current}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 w-full h-full"
          >
            {/* Cinematic dark/light gradient overlay to support text readability */}
            <div className={`absolute inset-0 z-10 transition-colors duration-500 ${
              isLightTheme 
                ? "bg-gradient-to-t from-[#fbf9f6] via-transparent to-transparent" 
                : "bg-gradient-to-t from-[#0d0d0d] via-[#0d0d0d]/15 to-transparent"
            }`} />
            
            <img
              src={activeSlide.image}
              alt={activeSlide.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200";
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Decorative Brand Metadata Badges (always visible for visual luxury, floating elegantly) */}
      <div className="absolute top-28 left-8 right-8 z-10 flex justify-between items-start pointer-events-none">
        <motion.div 
          key={`sub-${current}`}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className={`px-3 py-1 border text-[9px] font-mono tracking-[0.2em] uppercase transition-colors duration-300 ${
            isLightTheme 
              ? "bg-[#f4efe9]/80 backdrop-blur-md border-[#786c5f]/30 text-[#8e6f20]" 
              : "bg-black/40 backdrop-blur-md border-[#99907c]/30 text-[#f2ca50]"
          }`}
        >
          {activeSlide.subtitle}
        </motion.div>
        <motion.div 
          key={`vibe-${current}`}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className={`px-3 py-1 border text-[9px] font-mono tracking-[0.2em] uppercase transition-colors duration-300 flex items-center space-x-1.5 ${
            isLightTheme 
              ? "bg-[#f4efe9]/80 backdrop-blur-md border-[#786c5f]/30 text-[#2c2925]" 
              : "bg-black/40 backdrop-blur-md border-[#99907c]/30 text-white"
          }`}
        >
          <Layers size={10} className={isLightTheme ? "text-[#8e6f20]" : "text-[#f2ca50]"} />
          <span>{activeSlide.architecturalVibe}</span>
        </motion.div>
      </div>


      {/* Slide Description and floating hints removed to keep imagery clean */}

      {/* Manual Navigation Controls (Micro-refined arrows) */}
      <button
        onClick={handlePrev}
        className={`absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 border transition-all duration-300 ${
          isLightTheme 
            ? "bg-[#fbf9f6]/80 backdrop-blur-md border-[#786c5f]/20 text-[#2c2925] hover:border-[#8e6f20] hover:text-[#8e6f20]" 
            : "bg-[#131313]/60 backdrop-blur-md border-[#99907c]/20 text-[#e5e2e1] hover:border-[#f2ca50] hover:text-[#f2ca50]"
        }`}
        aria-label="Previous Slide"
      >
        <ChevronLeft size={16} />
      </button>
      <button
        onClick={handleNext}
        className={`absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 border transition-all duration-300 ${
          isLightTheme 
            ? "bg-[#fbf9f6]/80 backdrop-blur-md border-[#786c5f]/20 text-[#2c2925] hover:border-[#8e6f20] hover:text-[#8e6f20]" 
            : "bg-[#131313]/60 backdrop-blur-md border-[#99907c]/20 text-[#e5e2e1] hover:border-[#f2ca50] hover:text-[#f2ca50]"
        }`}
        aria-label="Next Slide"
      >
        <ChevronRight size={16} />
      </button>

      {/* Dynamic Slide Indicators (Dotted lines) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-1.5">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-[2px] transition-all duration-500 ${
              current === idx 
                ? isLightTheme ? "w-8 bg-[#8e6f20]" : "w-8 bg-[#f2ca50]" 
                : isLightTheme ? "w-2 bg-[#786c5f]/40 hover:bg-[#786c5f]" : "w-2 bg-white/30 hover:bg-white/60"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
