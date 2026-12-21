import { supabase } from "./supabase";
import type { Grant, Problem, Profile, Solution } from "./types";

export const CATEGORIES = [
  "Water & Sanitation",
  "Roads & Transport",
  "Electricity",
  "Waste Management",
  "Healthcare",
  "Education",
  "Agriculture",
  "Housing",
  "Environment",
  "Safety",
  "Internet & Tech",
  "Other",
] as const;

/**
 * Seed dataset. Used ONLY as a graceful fallback when Supabase env vars are
 * absent or a query fails, so the site builds and demos without keys.
 * When Supabase is configured, live rows always win.
 */
const seedProblems: Problem[] = [
  {
    id: "seed-dhaka-waterlogging",
    user_id: null,
    title: "Severe waterlogging blocks main road after every rain",
    description:
      "The main road in our neighbourhood floods knee-deep within an hour of rain. Rickshaws and school children cannot pass, and shopkeepers lose stock. Drains appear blocked with plastic waste.",
    category: "Water & Sanitation",
    image_url: null,
    latitude: 23.8103,
    longitude: 90.4125,
    country: "Bangladesh",
    city: "Dhaka",
    status: "open",
    ai_diagnosis:
      "Likely blocked storm drains and insufficient drainage capacity. Immediate: community drain-clearing drive and waste traps at drain inlets. Long term: municipal drain widening and regular desilting before monsoon.",
    upvotes: 128,
    created_at: "2026-12-10T08:00:00Z",
  },
  {
    id: "seed-nairobi-streetlights",
    user_id: null,
    title: "Broken streetlights make market road unsafe at night",
    description:
      "Six streetlights along the market road have been dark for two months. Traders close early and pedestrians report thefts after 8pm.",
    category: "Safety",
    image_url: null,
    latitude: -1.2921,
    longitude: 36.8219,
    country: "Kenya",
    city: "Nairobi",
    status: "in_progress",
    ai_diagnosis:
      "Probable lamp/ballast failure or cable fault. A solar LED retrofit per pole is cheaper than repeated grid repairs and keeps lights on during outages.",
    upvotes: 86,
    created_at: "2026-12-08T08:00:00Z",
  },
  {
    id: "seed-lima-waste",
    user_id: null,
    title: "Illegal dumping site growing beside the river",
    description:
      "Construction debris and household waste are dumped nightly beside the river path. The smell reaches nearby homes and children play close to broken glass.",
    category: "Waste Management",
    image_url: null,
    latitude: -12.0464,
    longitude: -77.0428,
    country: "Peru",
    city: "Lima",
    status: "open",
    ai_diagnosis:
      "Unmonitored open space attracting dumping. Fencing, lighting, community clean-up plus a scheduled municipal pickup point usually stops recurrence.",
    upvotes: 64,
    created_at: "2026-12-05T08:00:00Z",
  },
  {
    id: "seed-karachi-water",
    user_id: null,
    title: "Contaminated tap water in low-income settlement",
    description:
      "Tap water runs brown several days a week. Families buy tanker water they cannot afford; children have recurring stomach illness.",
    category: "Water & Sanitation",
    image_url: null,
    latitude: 24.8608,
    longitude: 67.0011,
    country: "Pakistan",
    city: "Karachi",
    status: "open",
    ai_diagnosis:
      "Likely corroded pipes and cross-contamination from nearby sewage lines. Test water first; interim community filtration point, then pipe replacement advocacy with test evidence.",
    upvotes: 142,
    created_at: "2026-12-02T08:00:00Z",
  },
  {
    id: "seed-manila-flood",
    user_id: null,
    title: "Creek overflows into homes during typhoon season",
    description:
      "A narrow creek beside our barangay overflows 3-4 times a year, entering ground-floor homes. Elderly residents need evacuation help each time.",
    category: "Environment",
    image_url: null,
    latitude: 14.5995,
    longitude: 120.9842,
    country: "Philippines",
    city: "Manila",
    status: "in_progress",
    ai_diagnosis:
      "Silted, narrowed channel with encroachment. Dredging, bank vegetation, early-warning SMS tree and raised walkways reduce harm before major works.",
    upvotes: 97,
    created_at: "2026-11-28T08:00:00Z",
  },
  {
    id: "seed-accra-clinic",
    user_id: null,
    title: "Nearest clinic is 9 km away, no night transport",
    description:
      "Mothers in labour and accident victims must wait for morning transport. The community wants a trained first-response post.",
    category: "Healthcare",
    image_url: null,
    latitude: 5.6037,
    longitude: -0.187,
    country: "Ghana",
    city: "Accra",
    status: "solved",
    ai_diagnosis:
      "Access gap, not facility gap. A community health worker post with motorcycle ambulance rota solved similar cases in rural districts.",
    upvotes: 73,
    created_at: "2026-11-20T08:00:00Z",
  },
];

const seedSolutions: Solution[] = [
  {
    id: "seed-sol-1",
    problem_id: "seed-dhaka-waterlogging",
    user_id: null,
    country: "India",
    title: "Monsoon drain-clearing + inlet waste traps (worked in Kolkata)",
    description:
      "Our ward cut waterlogging hours by 70% with pre-monsoon community desilting and simple mesh traps cleaned weekly by shopkeepers.",
    steps: [
      "Map every drain inlet on the road with photos",
      "Organise a weekend desilting drive with gloves and municipal truck",
      "Fit removable mesh traps at each inlet",
      "Assign one shopkeeper per trap for weekly cleaning",
      "Photograph results and submit to ward office for permanent widening",
    ],
    verified: true,
    created_at: "2026-12-11T08:00:00Z",
  },
  {
    id: "seed-sol-2",
    problem_id: "seed-accra-clinic",
    user_id: null,
    country: "Ghana",
    title: "Motorcycle ambulance rota with trained riders",
    description:
      "Twelve riders on a night rota with fuel vouchers from the district assembly; average response under 25 minutes.",
    steps: [
      "Recruit volunteer riders with licences",
      "Basic first-aid training with district health office",
      "Publish a single emergency phone number",
      "Track trips in a shared notebook for accountability",
    ],
    verified: true,
    created_at: "2026-11-25T08:00:00Z",
  },
];

const seedProfiles: Profile[] = [
  { id: "seed-p1", username: "amina_dhaka", full_name: "Amina Rahman", country: "Bangladesh", city: "Dhaka", language: "bn", hero_points: 1240 },
  { id: "seed-p2", username: "otieno_k", full_name: "Kevin Otieno", country: "Kenya", city: "Nairobi", language: "en", hero_points: 980 },
  { id: "seed-p3", username: "maria_lima", full_name: "María Torres", country: "Peru", city: "Lima", language: "es", hero_points: 865 },
  { id: "seed-p4", username: "bilal_khi", full_name: "Bilal Ahmed", country: "Pakistan", city: "Karachi", language: "ur", hero_points: 790 },
  { id: "seed-p5", username: "jose_manila", full_name: "Jose Santos", country: "Philippines", city: "Manila", language: "tl", hero_points: 655 },
  { id: "seed-p6", username: "efua_accra", full_name: "Efua Mensah", country: "Ghana", city: "Accra", language: "en", hero_points: 540 },
];

const seedGrants: Grant[] = [
  {
    id: "seed-g1",
    provider: "Global Community Resilience Fund",
    title: "Neighbourhood Drainage & Flood Prevention Micro-grants",
    description: "Small grants for community-led drainage clearing, waste traps and flood early-warning systems.",
    amount_min: 500,
    amount_max: 5000,
    categories: ["Water & Sanitation", "Environment"],
    countries: ["Bangladesh", "Philippines", "India", "Kenya"],
    deadline: "2027-03-31",
    apply_url: "https://example.org/grants/drainage",
  },
  {
    id: "seed-g2",
    provider: "Safe Streets Initiative",
    title: "Solar Street Lighting for Market Roads",
    description: "Funding for solar LED streetlights on unsafe market and school routes.",
    amount_min: 1000,
    amount_max: 15000,
    categories: ["Safety", "Electricity"],
    countries: ["Kenya", "Ghana", "Nigeria", "Bangladesh"],
    deadline: "2027-02-15",
    apply_url: "https://example.org/grants/streetlights",
  },
  {
    id: "seed-g3",
    provider: "Clean Water Access Alliance",
    title: "Community Water Testing & Filtration Points",
    description: "Supports water quality testing kits and shared filtration points in low-income settlements.",
    amount_min: 300,
    amount_max: 8000,
    categories: ["Water & Sanitation", "Healthcare"],
    countries: ["Pakistan", "Bangladesh", "Peru", "Ghana"],
    deadline: "2027-04-30",
    apply_url: "https://example.org/grants/water",
  },
  {
    id: "seed-g4",
    provider: "Rural Health Access Program",
    title: "Community First-Response & Transport Rota Grants",
    description: "Seed funding for motorcycle ambulance rotas and community health worker posts.",
    amount_min: 2000,
    amount_max: 20000,
    categories: ["Healthcare"],
    countries: ["Ghana", "Kenya", "Philippines"],
    deadline: "2027-01-31",
    apply_url: "https://example.org/grants/health",
  },
];

async function query<T>(run: () => PromiseLike<{ data: T | null; error: unknown }>, fallback: T): Promise<T> {
  // Seed data is only for local/demo builds without Supabase configured.
  // On the live site a failed query must show an honest empty state,
  // never fake problems/grants/people.
  if (!supabase) return fallback;
  try {
    const { data, error } = await run();
    if (error || data === null) return [] as T;
    return data;
  } catch {
    return [] as T;
  }
}

export async function getProblems(): Promise<Problem[]> {
  return query(
    () => supabase!.from("problems").select("*").order("created_at", { ascending: false }),
    seedProblems
  );
}

export async function getProblem(id: string): Promise<Problem | null> {
  const seed = seedProblems.find((p) => p.id === id) ?? null;
  if (!supabase) return seed;
  try {
    const { data, error } = await supabase.from("problems").select("*").eq("id", id).single();
    if (error || !data) return null;
    return data as Problem;
  } catch {
    return null;
  }
}

export async function getSolutions(problemId: string): Promise<Solution[]> {
  return query(
    () => supabase!.from("solutions").select("*").eq("problem_id", problemId).order("verified", { ascending: false }),
    seedSolutions.filter((s) => s.problem_id === problemId)
  );
}

export async function getProfiles(): Promise<Profile[]> {
  return query(
    () => supabase!.from("profiles").select("*").order("hero_points", { ascending: false }).limit(50),
    [...seedProfiles].sort((a, b) => b.hero_points - a.hero_points)
  );
}

export async function getGrants(): Promise<Grant[]> {
  return query(
    () => supabase!.from("grants").select("*").order("deadline", { ascending: true }),
    seedGrants
  );
}
