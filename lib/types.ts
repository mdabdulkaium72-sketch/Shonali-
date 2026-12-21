export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  country: string | null;
  city: string | null;
  language: string | null;
  hero_points: number;
  created_at?: string | null;
}

export type ProblemStatus = "open" | "in_progress" | "solved" | string;

export interface Problem {
  id: string;
  user_id: string | null;
  title: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  latitude: number | null;
  longitude: number | null;
  country: string | null;
  city: string | null;
  status: ProblemStatus;
  ai_diagnosis: string | null;
  upvotes: number;
  created_at?: string | null;
}

export interface Solution {
  id: string;
  problem_id: string;
  user_id: string | null;
  country: string | null;
  title: string;
  description: string | null;
  steps: string[] | string | null;
  verified: boolean;
  created_at?: string | null;
}

export interface Grant {
  id: string;
  provider: string;
  title: string;
  description: string | null;
  amount_min: number | null;
  amount_max: number | null;
  categories: string[] | null;
  countries: string[] | null;
  deadline: string | null;
  apply_url: string | null;
  created_at?: string | null;
}

export interface ScanResult {
  title: string;
  category: string;
  severity: "low" | "medium" | "high" | "critical" | string;
  diagnosis: string;
  steps: string[];
  estimated_cost: string;
  safety_warnings: string[];
}
