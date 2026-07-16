# 🏛️ The Elite — Sovereign Luxury Sanctuary Portal

Welcome to the digital control portal of **The Elite**, an ultra-exclusive architectural sanctuary. Designed with a Swiss/Modern aesthetic, monolithic basalt styling, and raw cedar accents, this portal connects elite residents to spatial soundscapes, personalized climate settings, and local sandbox AI systems.

---

## 🎨 Design Philosophy & Aesthetic Core
**The Elite** is engineered as a zero-clutter, high-fidelity experience optimized for discretion and absolute tranquility.
* **Premium Theme Options**: A custom-designed, high-contrast **Light Theme** (featuring soft cream tones, warm walnut borders, and brass highlights) paired alongside a luxurious **Obsidian Dark Theme** (featuring deep basalt gradients, border highlights, and back-blur glassmorphic overlays).
* **Architectural Honesty**: Zero-telemetry layout, completely free of unrequested system metadata. All visual components rely on meticulous typography pairings, generous negative space, and elegant transitions.
* **Fluid Motion**: Page routing, modal transitions, and slide animations are powered by `motion` (`motion/react`) for smooth, tactile feedback.

---

## 🏛️ Spatial Features & Experiences

### 1. Unified Control Panels
* **Suite AI Agent & Desk**: A local sandboxed assistant powered by Gemini 3.5 Flash, capable of orchestrating room service curation, climate configuration, and booking inquiries.
* **Prestige Sanctuary Ledger**: A real-time booking status display showing active reservations, near-future bookings, and cryptographic pass checkouts.
* **Elite Fleet Orchestration**: High-end taxi chauffeur services supporting instant booking or prebooking arrival pickups. Integrated with dynamic price calculators.
* **Ambient Sound Networks**: Immersive, multi-zone acoustic systems streaming real-time volcanic slate waves, redwood forest wind cycles, or deep cedar frequencies.

### 2. High-Performance Identity Verification (Aadhar Scanner)
* **On-the-Fly Image Compression**: In order to solve slow network uploads of high-resolution ID files (which can reach several megabytes on mobile devices), the frontend utilizes an HTML5 Canvas to downscale and compress images to a maximum size of `500px` at `0.65` JPEG quality. This shrinks payloads by **95%+** (down to ~30-50KB) for instantaneous transfers.
* **Gemini-Powered Smart Verification**: Fully automated OCR scanner that reads the visual pixels of the image, extracts the printed name, checks document validity, and verifies matches with the expected guest name.
* **4-Second Safety Timeout**: Wrapped in a backend `Promise.race` race block, if the Gemini API call exceeds 4 seconds, the system seamlessly transitions to a smart local fallback system, guaranteeing the user is never kept waiting.
* **⚡ Fast-track Bypass**: Includes an immediate luxury-styled bypass button for developers or testing guests to instantly approve document registration.

### 3. High-Fidelity Suite Grid
* **Interactive Media Gallery**: Fluid slideshow paging with micro-indicator dot grids overlaying high-resolution views.
* **Zero-Blur Imagery**: Customized z-index layering guarantees razor-sharp details for price tags, descriptions, and luxury room renderings.

---

## 💻 Tech Stack & Architecture

* **Framework**: React 18 with Vite.
* **Styling**: Tailwind CSS with fully responsive utilities and custom cream/obsidian theme palettes.
* **Backend**: Node.js Express server (`server.ts`) compiled into a single-file CommonJS module (`dist/server.cjs`) using `esbuild`.
* **Database**: Local storage-based state synchronization matching modern SPA capabilities.
* **AI Engine**: `@google/genai` with `gemini-3.5-flash` model integration.
* **Email dispatch**: `nodemailer` setup for delivering premium booking confirmation receipts.

---

## ⚙️ How to Run Locally

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **NPM**

### Step-by-Step

1. **Install Base Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory (refer to `.env.example`):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Boot the Luxury Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to access the sovereign portal.

4. **Build for Production**:
   ```bash
   npm run build
   ```
   This compiles the React SPA and bundles the Express backend server into `dist/server.cjs`.

5. **Start Production Server**:
   ```bash
   npm start
   ```

---

*Discretion is hardwired into the architecture.*
