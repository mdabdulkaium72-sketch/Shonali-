import { NextRequest, NextResponse } from "next/server";
import { CATEGORIES } from "@/lib/data";
import type { ScanResult } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = "gemini-3.5-flash-lite";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status });
}

function buildPrompt(description: string, category: string, country: string, city: string, language: string) {
  const bangla = language === "bn";
  return [
    "You are Shonali, an AI assistant that diagnoses hyperlocal community problems anywhere in the world",
    "(water, roads, waste, electricity, health access, safety, etc.) and proposes practical, low-cost,",
    "community-led solutions, drawing on what has worked in similar places globally.",
    "",
    `User description: ${description || "(none provided — rely on the photo)"}`,
    category ? `User-selected category: ${category}` : "",
    country || city ? `Location: ${[city, country].filter(Boolean).join(", ")}` : "",
    "",
    bangla
      ? "IMPORTANT: Write the title, diagnosis, steps, estimated_cost and safety_warnings in Bangla (বাংলা script), in simple everyday language. Keep \"category\" and \"severity\" exactly as the English enum values specified below — do not translate them."
      : "Write the title, diagnosis, steps, estimated_cost and safety_warnings in English. Keep \"category\" and \"severity\" exactly as the English enum values specified below.",
    "Analyse the photo (if any) and description. Respond with ONLY a JSON object, no markdown fences,",
    "with exactly these keys:",
    `{"title": "short problem title (max 80 chars)",`,
    ` "category": one of ${JSON.stringify(CATEGORIES)},`,
    ` "severity": "low" | "medium" | "high" | "critical",`,
    ` "diagnosis": "2-4 sentences: likely root cause and who is affected",`,
    ` "steps": ["4-7 concrete, ordered, low-cost action steps a community can take"],`,
    ` "estimated_cost": "rough cost range in USD for the community-level fix, e.g. '$200-$800'",`,
    ` "safety_warnings": ["any safety risks to avoid while fixing this"]}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function parseScanResult(text: string): ScanResult | null {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    const raw = JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    const steps = Array.isArray(raw.steps) ? raw.steps.map(String) : [];
    const warnings = Array.isArray(raw.safety_warnings) ? raw.safety_warnings.map(String) : [];
    if (!raw.diagnosis || steps.length === 0) return null;
    return {
      title: String(raw.title ?? "Community problem report").slice(0, 120),
      category: String(raw.category ?? "Other"),
      severity: String(raw.severity ?? "medium"),
      diagnosis: String(raw.diagnosis),
      steps,
      estimated_cost: String(raw.estimated_cost ?? "Varies by location"),
      safety_warnings: warnings,
    };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return fail(
      503,
      "AI Scanner is not configured yet. Add GEMINI_API_KEY to .env.local (get a free key at https://aistudio.google.com/apikey) and restart the server."
    );
  }

  let description = "";
  let category = "";
  let country = "";
  let city = "";
  let language = "bn";
  let imageBase64: string | null = null;
  let imageMime = "image/jpeg";

  try {
    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      description = String(form.get("description") ?? "");
      category = String(form.get("category") ?? "");
      country = String(form.get("country") ?? "");
      city = String(form.get("city") ?? "");
      language = String(form.get("language") ?? "bn");
      const image = form.get("image");
      if (image instanceof File && image.size > 0) {
        if (image.size > MAX_IMAGE_BYTES) return fail(413, "Image is too large (max 8 MB).");
        if (!image.type.startsWith("image/")) return fail(400, "Uploaded file must be an image.");
        imageMime = image.type;
        imageBase64 = Buffer.from(await image.arrayBuffer()).toString("base64");
      }
    } else {
      const body = (await req.json()) as Record<string, unknown>;
      description = String(body.description ?? "");
      category = String(body.category ?? "");
      country = String(body.country ?? "");
      city = String(body.city ?? "");
      language = String(body.language ?? "bn");
      if (typeof body.imageBase64 === "string" && body.imageBase64) {
        imageBase64 = body.imageBase64.replace(/^data:[^;]+;base64,/, "");
        imageMime = String(body.imageMime ?? "image/jpeg");
        if (imageBase64.length > MAX_IMAGE_BYTES * 1.4) return fail(413, "Image is too large (max 8 MB).");
      }
    }
  } catch {
    return fail(400, "Could not read the request. Send multipart form data or JSON.");
  }

  if (!description.trim() && !imageBase64) {
    return fail(400, "Add a photo, a description, or both so the AI can diagnose the problem.");
  }

  const parts: Record<string, unknown>[] = [
    { text: buildPrompt(description.trim(), category, country, city, language) },
  ];
  if (imageBase64) {
    parts.push({ inline_data: { mime_type: imageMime, data: imageBase64 } });
  }

  let geminiRes: Response;
  try {
    geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 1024, responseMimeType: "application/json" },
        }),
      }
    );
  } catch {
    return fail(502, "Could not reach the Gemini API. Check your connection and try again.");
  }

  if (!geminiRes.ok) {
    const detail = await geminiRes.text().catch(() => "");
    console.error("Gemini API error", geminiRes.status, detail.slice(0, 500));
    if (geminiRes.status === 400) return fail(400, "Gemini rejected the request — the image may be unsupported. Try a JPG/PNG photo.");
    if (geminiRes.status === 403) return fail(503, "Gemini API key was rejected. Check GEMINI_API_KEY in .env.local.");
    if (geminiRes.status === 429) return fail(429, "Gemini rate limit reached. Wait a minute and try again.");
    return fail(502, `Gemini API error (${geminiRes.status}). Please try again.`);
  }

  const data = (await geminiRes.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  const result = parseScanResult(text);
  if (!result) {
    return fail(502, "The AI returned an unreadable diagnosis. Please try again with a clearer photo or description.");
  }

  return NextResponse.json({ ok: true, result });
}
