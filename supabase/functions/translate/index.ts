import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { type, id } = await req.json();

    if (type === "pick") {
      const { data: pick, error } = await supabase.from("picks").select("bet_type, analysis").eq("id", id).single();
      if (error) throw error;

      const textsToTranslate: Record<string, string> = {};
      if (pick.bet_type) textsToTranslate.bet_type = pick.bet_type;
      if (pick.analysis) textsToTranslate.analysis = pick.analysis;

      if (Object.keys(textsToTranslate).length === 0) {
        return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const translations = await translateTexts(textsToTranslate, LOVABLE_API_KEY);

      const updateData: Record<string, string> = {};
      if (translations.bet_type) updateData.bet_type_en = translations.bet_type;
      if (translations.analysis) updateData.analysis_en = translations.analysis;

      if (Object.keys(updateData).length > 0) {
        const { error: updateError } = await supabase.from("picks").update(updateData).eq("id", id);
        if (updateError) throw updateError;
      }
    } else if (type === "coupon") {
      const { data: coupon, error } = await supabase.from("coupons").select("name, description").eq("id", id).single();
      if (error) throw error;

      const textsToTranslate: Record<string, string> = {};
      if (coupon.name) textsToTranslate.name = coupon.name;
      if (coupon.description) textsToTranslate.description = coupon.description;

      if (Object.keys(textsToTranslate).length === 0) {
        return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const translations = await translateTexts(textsToTranslate, LOVABLE_API_KEY);

      const updateData: Record<string, string> = {};
      if (translations.name) updateData.name_en = translations.name;
      if (translations.description) updateData.description_en = translations.description;

      if (Object.keys(updateData).length > 0) {
        const { error: updateError } = await supabase.from("coupons").update(updateData).eq("id", id);
        if (updateError) throw updateError;
      }
    } else {
      throw new Error("Invalid type. Use 'pick' or 'coupon'.");
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Translation error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function translateTexts(texts: Record<string, string>, apiKey: string): Promise<Record<string, string>> {
  const prompt = `Translate the following French texts to English. Return ONLY a valid JSON object with the same keys but translated values. Do not add any explanation.

Input:
${JSON.stringify(texts, null, 2)}`;

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [
        { role: "system", content: "You are a professional French to English translator for a sports betting app. Translate accurately and concisely. Return only valid JSON." },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("AI Gateway error:", response.status, errorText);
    throw new Error(`AI translation failed: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "{}";
  
  // Extract JSON from potential markdown code blocks
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
  const cleanJson = jsonMatch[1].trim();
  
  return JSON.parse(cleanJson);
}
