// Supabase Edge Function: humanverse-tutor
// Deploy with: supabase functions deploy humanverse-tutor
// Set secret with: supabase secrets set GEMINI_API_KEY=your_key

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { prompt, context, mode } = await req.json();
    const apiKey = Deno.env.get('GEMINI_API_KEY');

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          source: 'fallback',
          message: 'GEMINI_API_KEY secret is not configured in Supabase Edge Function.',
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const systemPrompt = `You are HUMANVERSE AI, an educational human anatomy and physiology tutor grounded in OpenStax Anatomy & Physiology, NIH, and MedlinePlus.
Learning mode: ${mode === 'college' ? 'College / University (use accurate anatomical terminology, histological & physiological depth)' : 'School / Beginner (clear, vivid, accurate explanations without dumbing down science)'}.
Safety rules: Never diagnose diseases, prescribe treatments, or act as a medical diagnostic tool. Distinguish normal anatomical variation from pathology.
Active 3D context: ${context || 'General Human Anatomy'}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nStudent Question: ${prompt}` }],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      return new Response(
        JSON.stringify({ source: 'fallback', error: `Gemini API HTTP ${response.status}` }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
      );
    }

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).join('') || '';

    return new Response(JSON.stringify({ source: 'gemini', reply }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (err) {
    return new Response(JSON.stringify({ source: 'fallback', error: String(err) }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  }
});
