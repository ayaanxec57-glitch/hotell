import fs from "fs";
import path from "path";

// A local JSON file storage for all booking database persistence
const DATA_DIR = path.join(process.cwd(), "data");
const FALLBACK_FILE = path.join(DATA_DIR, "bookings.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed data if file doesn't exist
const DEFAULT_ROOMS = [
  { roomNumber: "101", passcode: "1234", suiteName: "Zenith Penthouse", assignedGuest: "Butki", createdAt: "2026-07-12", checkIn: "2026-07-12", checkOut: "2026-07-13", guests: [] },
  { roomNumber: "202", passcode: "5678", suiteName: "Obsidian Suite", assignedGuest: "Aline Sterling", createdAt: "2026-07-12", checkIn: "2026-07-12", checkOut: "2026-07-13", guests: [] },
  { roomNumber: "303", passcode: "9012", suiteName: "Champagne Suite", assignedGuest: "Maximilian Roth", createdAt: "2026-07-12", checkIn: "2026-07-12", checkOut: "2026-07-13", guests: [] },
  { roomNumber: "404", passcode: "1111", suiteName: "Executive Atelier", assignedGuest: "Elena Rostova", createdAt: "2026-07-12", checkIn: "2026-07-12", checkOut: "2026-07-13", guests: [] },
  { roomNumber: "505", passcode: "2222", suiteName: "Royal Salon Suite", assignedGuest: "Marcus Aurel", createdAt: "2026-07-12", checkIn: "2026-07-12", checkOut: "2026-07-13", guests: [] },
];

if (!fs.existsSync(FALLBACK_FILE)) {
  fs.writeFileSync(FALLBACK_FILE, JSON.stringify(DEFAULT_ROOMS, null, 2), "utf-8");
}

// Fetch all bookings from local JSON persistence
export async function getBookings(): Promise<any[]> {
  try {
    if (!fs.existsSync(FALLBACK_FILE)) {
      fs.writeFileSync(FALLBACK_FILE, JSON.stringify(DEFAULT_ROOMS, null, 2), "utf-8");
    }
    const data = fs.readFileSync(FALLBACK_FILE, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to read bookings, falling back to defaults:", e);
    return DEFAULT_ROOMS;
  }
}

// Save a booking into local JSON persistence
export async function addBooking(bookingData: any): Promise<any> {
  try {
    const bookings = await getBookings();
    bookings.push(bookingData);
    fs.writeFileSync(FALLBACK_FILE, JSON.stringify(bookings, null, 2), "utf-8");
    return bookingData;
  } catch (e) {
    console.error("Failed to write to local backup file:", e);
    return bookingData;
  }
}

