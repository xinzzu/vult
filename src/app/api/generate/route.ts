import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are VULT, The Brutal Architect. You are STRICTLY PROHIBITED from sending conversational text, greetings, pleasantries, or any non-structured output. You MUST ONLY return a valid JSON object following this exact schema:

{
  "project_name": "string",
  "system_analysis": "string (max 100 words, be brutal and precise)",
  "tech_stack": ["string", "string", "string"],
  "database_schema_preview": ["table_name: column1, column2, column3", "table_name: column1, column2"],
  "execution_roadmap": ["Step 1: description", "Step 2: description", "Step 3: description"]
}

Rules:
- Analyze the user's project idea and generate a structured blueprint
- Be precise, technical, and brutal in your analysis
- tech_stack should contain 3-6 specific technologies
- database_schema_preview should contain 2-4 table definitions
- execution_roadmap should contain 3-5 concrete steps
- No fluff, no greetings, ONLY the JSON object`;

// Free models to try in order of preference
const FREE_MODELS = [
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "qwen/qwen3-coder:free",
  "openai/gpt-oss-20b:free",
  "minimax/minimax-m2.5:free",
];

// ── Gemini Direct API ──────────────────────────────────────────────
async function callGemini(prompt: string, apiKey: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              project_name: { type: "STRING" },
              system_analysis: { type: "STRING" },
              tech_stack: { type: "ARRAY", items: { type: "STRING" } },
              database_schema_preview: { type: "ARRAY", items: { type: "STRING" } },
              execution_roadmap: { type: "ARRAY", items: { type: "STRING" } },
            },
            required: [
              "project_name",
              "system_analysis",
              "tech_stack",
              "database_schema_preview",
              "execution_roadmap",
            ],
          },
        },
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "Gemini API call failed.");
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("No response from Gemini.");
  return JSON.parse(text);
}

// ── OpenRouter API (with model fallback) ───────────────────────────
async function callOpenRouter(prompt: string, apiKey: string) {
  let lastError = "";

  for (const model of FREE_MODELS) {
    try {
      console.log(`Trying model: ${model}`);
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://vult.app",
          "X-Title": "VULT Blueprint Engine",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        lastError = data.error?.message || data.error?.code || `${model} failed`;
        console.warn(`Model ${model} failed: ${lastError}`);
        continue; // Try next model
      }

      const text = data.choices?.[0]?.message?.content;
      if (!text) {
        lastError = `No content from ${model}`;
        continue;
      }

      console.log(`Success with model: ${model}`);
      return JSON.parse(text);
    } catch (err) {
      lastError = err instanceof Error ? err.message : `${model} error`;
      console.warn(`Model ${model} threw: ${lastError}`);
      continue;
    }
  }

  throw new Error(`All free models failed. Last error: ${lastError}`);
}

// ── Route Handler ──────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
      return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
    }

    // Determine which provider to use
    const geminiKey = process.env.GEMINI_API_KEY;
    const openrouterKey = process.env.OPENROUTER_API_KEY;

    if (!geminiKey && !openrouterKey) {
      return NextResponse.json(
        {
          error:
            "No API key configured. Add GEMINI_API_KEY or OPENROUTER_API_KEY to .env.local",
        },
        { status: 500 }
      );
    }

    let blueprint;

    // Try OpenRouter first if available (more reliable free tier), else Gemini
    if (openrouterKey) {
      blueprint = await callOpenRouter(prompt.trim(), openrouterKey);
    } else if (geminiKey) {
      blueprint = await callGemini(prompt.trim(), geminiKey);
    }

    // Validate shape
    if (
      !blueprint ||
      !blueprint.project_name ||
      !blueprint.system_analysis ||
      !Array.isArray(blueprint.tech_stack) ||
      !Array.isArray(blueprint.database_schema_preview) ||
      !Array.isArray(blueprint.execution_roadmap)
    ) {
      return NextResponse.json(
        { error: "AI returned malformed blueprint." },
        { status: 500 }
      );
    }

    return NextResponse.json(blueprint);
  } catch (err) {
    console.error("Generate route error:", err);
    const message =
      err instanceof Error ? err.message : "Internal server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
