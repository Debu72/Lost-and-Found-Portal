import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
] as const;

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured in .env.local." },
      { status: 500 },
    );
  }

  let body: { messages?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  if (messages.length === 0) {
    return NextResponse.json(
      { error: "Please provide at least one message." },
      { status: 400 },
    );
  }

  // Load recent live items from Supabase so the assistant can help search them
  let itemsContext = "No live items available right now.";
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("items")
      .select("title, type, category, location, item_date, status")
      .order("created_at", { ascending: false })
      .limit(25);

    if (!error && data && data.length > 0) {
      itemsContext = data
        .map(
          (item) =>
            `- [${String(item.type).toUpperCase()} | ${item.status}] ${item.title} (${item.category}) at ${item.location} (${item.item_date || "Recently"})`,
        )
        .join("\n");
    }
  } catch {
    // Continue even if Supabase lookup fails
  }

  const systemInstruction = [
    "You are FindIt AI, a helpful, concise campus Lost & Found assistant.",
    "Help students search reported lost/found items, draft clear lost/found descriptions, and follow safe handover practices (meet in public campus spots like the Main Library front desk, Student Union, or Campus Security).",
    "Keep replies brief, clear, and practical.",
    "",
    "Current items in the FindIt database:",
    itemsContext,
  ].join("\n");

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content || "") }],
  }));

  let lastError = "Failed to reach Gemini API.";

  for (const model of GEMINI_MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          apiKey,
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents,
            generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 512,
            },
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        lastError = data?.error?.message || `Gemini API error (${response.status})`;
        if ([404, 429, 500, 503].includes(response.status)) continue;
        return NextResponse.json({ error: lastError }, { status: response.status });
      }

      const reply =
        data?.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text || "")
          .join("")
          .trim() || "Sorry, I could not generate a response right now.";

      return NextResponse.json({ reply });
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error calling Gemini.";
    }
  }

  return NextResponse.json({ error: lastError }, { status: 502 });
}
