import { Suite, Slide } from "./types";

export const suites: Suite[] = [
  {
    id: "zenith",
    name: "Penthouse — Zenith",
    description: "Panoramic City Views & Private AI Butler",
    longDescription: "The absolute pinnacle of our estate. Pushing the boundaries of physical luxury, the Zenith Penthouse features double-height ceilings, a private floating infinity-edge plunge pool, a rotating custom brass fireplace, and dedicated predictive AI systems that dynamically adjust illumination, biophilia, and sleep biometrics. A private AI Butler is permanently assigned to fulfill your unspoken requirements.",
    price: 2450,
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200",
    images: [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200",
      "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=1200",
      "https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=1200"
    ],
    features: [
      "24/7 Dedicated Private AI Butler",
      "Floating Infinity Plunge Pool",
      "Dynamic Biometric Sleep System"
    ],
    bestSeller: true
  },
  {
    id: "obsidian",
    name: "Suite 101 — Obsidian",
    description: "Monolithic Design & Spa Bath",
    longDescription: "A sanctuary carved directly from dark basalt. The Obsidian Suite is designed for absolute grounding. It features monolithic architectural forms, an integrated volcanic steam cave, and a therapeutic hot pool lined with black silica. Every element is refined to absorb excess light and noise, creating a pristine canvas for neurological restoration.",
    price: 1200,
    image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=1200",
    images: [
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=1200",
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?q=80&w=1200",
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=1200"
    ],
    features: [
      "Volcanic Mud Hot Pool",
      "Monolithic Basalt Architecture",
      "Acoustic Noise-Absorbing Walls",
      "Sub-sensory Volcanic Steam Cave"
    ]
  },
  {
    id: "champagne",
    name: "Suite 202 — Champagne",
    description: "Private Champagne Vault & Glass Façade",
    longDescription: "Bathed in warm golden tones and brushed brass. The Champagne Suite features floor-to-ceiling retractable glass looking out over the private estate vineyards. Includes an integrated temperature-controlled champagne vault curated with historic vintages, a custom gold-leaf freestanding bath, and automated smart-shading that matches the daylight trajectory.",
    price: 1500,
    image: "https://images.unsplash.com/photo-1611891487122-2075b9624421?q=80&w=1200",
    images: [
      "https://images.unsplash.com/photo-1611891487122-2075b9624421?q=80&w=1200",
      "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?q=80&w=1200",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200"
    ],
    features: [
      "Retractable Glass Walls",
      "Private Champagne Vault Access",
      "Brushed Brass & Gold Leaf Bath",
      "Automated Solar Shading Track"
    ]
  },
  {
    id: "atelier",
    name: "Executive Atelier — Focus",
    description: "Focus-Driven & Library Access",
    longDescription: "Engineered specifically for creative synthesis and intellectual pursuit. The Executive Atelier balances deep walnut bookshelves with a solid obsidian workspace. Outfitted with high-fidelity spatial audio, an analog turntable with a curated record collection, and sensory control triggers that can fully black out the space to eliminate external distraction.",
    price: 950,
    image: "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?q=80&w=1200",
    images: [
      "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?q=80&w=1200",
      "https://images.unsplash.com/photo-1508333706533-1ab43ecb1606?q=80&w=1200",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1200"
    ],
    features: [
      "Curated Antique Library Walls",
      "Solid Obsidian Work desk",
      "High-Fidelity Spatial Audio System",
      "Neurological Focus Lighting Modes"
    ]
  },
  {
    id: "royal",
    name: "Royal Salon — Prestige",
    description: "Spacious Social Lounge & Integrated Sound",
    longDescription: "The crown jewel for elite entertaining. The Royal Salon Suite features an expansive 120-square-meter social lounge, a private wet bar stocked with rare whiskeys and fine spirits, a modular dining setup, and a private basalt terrace. Fully integrated with an invisible spatial sound network, this suite bends to accommodate intimate gatherings or grand celebrations.",
    price: 1850,
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200",
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1200",
      "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200"
    ],
    features: [
      "120m² Entertaining Lounge",
      "Fully Curated Premium Wet Bar",
      "Basalt Fireplace Terrace",
      "Invisible Spatial Audio Matrix"
    ]
  }
];

export const slides: Slide[] = [
  {
    id: "slide1",
    title: "Your AI-Enhanced Sanctuary",
    subtitle: "EXPERIENCE THE FUTURE",
    description: "Where predictive technology aligns with timeless architecture to anticipate your breathing patterns, sleep cycles, and comfort.",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1200",
    features: ["Pre-emptive Air Flow", "Biometric Lighting Grid", "Acoustic Shielding"],
    architecturalVibe: "High-Contrast Modernism"
  },
  {
    id: "slide2",
    title: "Neuro-Acoustic Grounding",
    subtitle: "THE OBSIDIAN ARCH",
    description: "A dark sensory-deprivation environment structured from light-absorbing basalt rock, engineered to quiet neurological noise.",
    image: "https://images.unsplash.com/photo-1540518614846-7eded433c457?q=80&w=1200",
    features: ["Zero-Decibel Shielding", "Basalt Thermal Pools", "Volcanic Steam Chambers"],
    architecturalVibe: "Monolithic Luxury Noir"
  },
  {
    id: "slide3",
    title: "Solar-Responsive Sanctuaries",
    subtitle: "CHAMPAGNE VINEYARDS",
    description: "retractable floor-to-ceiling glass pavilions that pivot dynamically based on the sun's location to preserve ideal illumination.",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200",
    features: ["Pivoting Retractable Glass", "Private Champagne Vaults", "Dynamic Solar Shading"],
    architecturalVibe: "Brass & Golden Minimalism"
  },
  {
    id: "slide4",
    title: "Cognitive Focus & Synthesis",
    subtitle: "THE ATELIER LIBRARY",
    description: "A sanctuary of books, walnut bookshelves, and solid obsidian workspaces designed for executive focus and analog music immersion.",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200",
    features: ["Analog Turntable Vault", "Solid Obsidian Workstations", "Adaptive Focus Frequencies"],
    architecturalVibe: "Intellectual Walnut Editorial"
  }
];
