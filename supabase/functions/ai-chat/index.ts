// Supabase Edge Function: authenticated server-side AI proxy.
// Configure OPENAI_API_KEY and OPENAI_MODEL as Supabase function secrets.
// Supabase gateway JWT verification must remain enabled.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") ?? "https://lessmindload.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });

  const apiKey = Deno.env.get("OPENAI_API_KEY");
  const model = Deno.env.get("OPENAI_MODEL");
  if (!apiKey || !model) {
    return Response.json({ error: "AI service is not configured." }, { status: 503, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 12000) {
      return Response.json({ error: "Message must contain 1–12000 characters." }, { status: 400, headers: corsHeaders });
    }

    // Do not accept client-supplied system prompts, tools, or arbitrary context.
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        instructions: "Du bist der Unterrichtsassistent von LESS MINDLOAD TEACH. Unterstütze die Lehrkraft fachlich und didaktisch, antworte auf Deutsch, kennzeichne Unsicherheiten und erfinde keine Lehrplanvorgaben. Du darfst keine Änderungen an der Unterrichtsplanung behaupten oder durchführen. Schlage Änderungen nur als Entwurf vor. Fordere keine personenbezogenen Schülerdaten an.",
        input: message,
        max_output_tokens: 1200,
        store: false,
      }),
    });

    const payload = await response.json();
    if (!response.ok) {
      return Response.json({ error: "AI provider request failed.", detail: payload?.error?.message ?? "Unknown provider error." }, { status: 502, headers: corsHeaders });
    }

    const text = (payload.output ?? [])
      .flatMap((item: { content?: Array<{ type?: string; text?: string }> }) => item.content ?? [])
      .filter((item: { type?: string }) => item.type === "output_text")
      .map((item: { text?: string }) => item.text ?? "")
      .join("\n");

    return Response.json({ text, usage: payload.usage ?? null }, { headers: corsHeaders });
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400, headers: corsHeaders });
  }
});
