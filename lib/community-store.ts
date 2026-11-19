import fs from "fs";
import path from "path";

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  date: string; // e.g. "2026-11-25"
  time: string; // e.g. "6:00 PM EST"
  location: string; // e.g. "BrainHatch Discord / Room A"
  link?: string;
  category: "Study Jam" | "Exam Review" | "Workshop" | "Q&A" | "Social";
  createdAt: string;
}

export interface CommunityResource {
  id: string;
  title: string;
  description: string;
  url: string;
  category: "Cheat Sheet" | "Study Guide" | "Practice Test" | "Notes" | "Tool";
  authorName?: string;
  createdAt: string;
}

export interface CommunityNewsletter {
  title: string;
  issue: string;
  date: string;
  content: string;
  highlights: string[];
  authorName: string;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const EVENTS_FILE = path.join(DATA_DIR, "community-events.json");
const RESOURCES_FILE = path.join(DATA_DIR, "community-resources.json");
const NEWSLETTER_FILE = path.join(DATA_DIR, "community-newsletter.json");

const DEFAULT_EVENTS: CommunityEvent[] = [
  {
    id: "evt-1",
    title: "Midterm Cram & Study Jam",
    description: "Collaborative study session for STEM subjects. Jump into voice rooms with fellow students and tutors.",
    date: "This Friday",
    time: "6:00 PM - 8:30 PM EST",
    location: "BrainHatch Virtual Lounge",
    link: "/study-groups",
    category: "Study Jam",
    createdAt: new Date().toISOString(),
  },
  {
    id: "evt-2",
    title: "AP Calculus / Algebra Review",
    description: "Tutor-led live walkthrough solving tricky calculus and integration problems with Q&A.",
    date: "Sunday",
    time: "4:00 PM - 5:30 PM EST",
    location: "Tutoring Room 1",
    link: "/tutoring",
    category: "Exam Review",
    createdAt: new Date().toISOString(),
  },
  {
    id: "evt-3",
    title: "Python & Web Dev Office Hours",
    description: "Bring your coding projects, get help debugging, or learn how to deploy full-stack apps.",
    date: "Next Tuesday",
    time: "7:00 PM - 8:00 PM EST",
    location: "Coding Study Group",
    link: "/study-groups",
    category: "Workshop",
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_RESOURCES: CommunityResource[] = [
  {
    id: "res-1",
    title: "Calculus & Limits Quick Reference",
    description: "A compact 2-page cheat sheet summarizing limit laws, derivatives, and integral formulas.",
    url: "https://tutorial.math.lamar.edu/pdf/Calculus_Cheat_Sheet_All.pdf",
    category: "Cheat Sheet",
    authorName: "BrainHatch Team",
    createdAt: new Date().toISOString(),
  },
  {
    id: "res-2",
    title: "Active Recall & Spaced Repetition Guide",
    description: "How to master exams in half the study time using flashcard algorithms and blurting methods.",
    url: "https://en.wikipedia.org/wiki/Spaced_repetition",
    category: "Study Guide",
    authorName: "Alex (Tutor)",
    createdAt: new Date().toISOString(),
  },
  {
    id: "res-3",
    title: "Organic Chemistry Reaction Maps",
    description: "Visual roadmap of SN1, SN2, E1, and E2 reaction mechanisms with tips and pitfalls.",
    url: "https://www.masterorganicchemistry.com/reactions-map/",
    category: "Notes",
    authorName: "Elena",
    createdAt: new Date().toISOString(),
  },
  {
    id: "res-4",
    title: "Python Data Structures & Algorithms Kit",
    description: "Curated collection of must-know coding patterns, Big-O complexities, and sample solutions.",
    url: "https://github.com/trekhleb/javascript-algorithms",
    category: "Tool",
    authorName: "Dev Team",
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_NEWSLETTER: CommunityNewsletter = {
  title: "Welcome to the Revamped BrainHatch Hub! 🚀",
  issue: "Volume 1 • Spring Semester",
  date: "Updated Recently",
  content: "We redesigned BrainHatch to be your go-to community for learning together. Whether you are prepping for exams, celebrating your accomplishments, or looking for group study partners, this space is built for you.",
  highlights: [
    "🎉 Community Forum: Share your study milestones, big wins, and questions directly on the home feed.",
    "👥 Study Groups: Create and join public study rooms with dedicated group chats.",
    "🎓 Verified Tutoring: Connect with tutors for 1-on-1 guidance across math, science, and coding.",
    "📁 Curated Study Bank: Free downloadable resources and upcoming study jams every week.",
  ],
  authorName: "BrainHatch Team",
  updatedAt: new Date().toISOString(),
};

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readCommunityEvents(): CommunityEvent[] {
  try {
    ensureDir();
    if (!fs.existsSync(EVENTS_FILE)) {
      fs.writeFileSync(EVENTS_FILE, JSON.stringify(DEFAULT_EVENTS, null, 2));
      return DEFAULT_EVENTS;
    }
    const raw = fs.readFileSync(EVENTS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading events file:", e);
    return DEFAULT_EVENTS;
  }
}

export function writeCommunityEvents(events: CommunityEvent[]): void {
  try {
    ensureDir();
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2));
  } catch (e) {
    console.error("Error writing events file:", e);
  }
}

export function readCommunityResources(): CommunityResource[] {
  try {
    ensureDir();
    if (!fs.existsSync(RESOURCES_FILE)) {
      fs.writeFileSync(RESOURCES_FILE, JSON.stringify(DEFAULT_RESOURCES, null, 2));
      return DEFAULT_RESOURCES;
    }
    const raw = fs.readFileSync(RESOURCES_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading resources file:", e);
    return DEFAULT_RESOURCES;
  }
}

export function writeCommunityResources(resources: CommunityResource[]): void {
  try {
    ensureDir();
    fs.writeFileSync(RESOURCES_FILE, JSON.stringify(resources, null, 2));
  } catch (e) {
    console.error("Error writing resources file:", e);
  }
}

export function readCommunityNewsletter(): CommunityNewsletter {
  try {
    ensureDir();
    if (!fs.existsSync(NEWSLETTER_FILE)) {
      fs.writeFileSync(NEWSLETTER_FILE, JSON.stringify(DEFAULT_NEWSLETTER, null, 2));
      return DEFAULT_NEWSLETTER;
    }
    const raw = fs.readFileSync(NEWSLETTER_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    console.error("Error reading newsletter file:", e);
    return DEFAULT_NEWSLETTER;
  }
}

export function writeCommunityNewsletter(newsletter: CommunityNewsletter): void {
  try {
    ensureDir();
    fs.writeFileSync(NEWSLETTER_FILE, JSON.stringify(newsletter, null, 2));
  } catch (e) {
    console.error("Error writing newsletter file:", e);
  }
}
