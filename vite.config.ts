import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'humanverse-gemini-dev-proxy',
        configureServer(server) {
          server.middlewares.use('/api/tutor', async (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end(JSON.stringify({ error: 'Method not allowed' }));
              return;
            }
            let body = '';
            req.on('data', (chunk) => {
              body += chunk;
            });
            req.on('end', async () => {
              res.setHeader('Content-Type', 'application/json');
              const apiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY;
              if (!apiKey) {
                res.statusCode = 200;
                res.end(
                  JSON.stringify({
                    source: 'fallback',
                    message: 'GEMINI_API_KEY is not configured on the server; using local scientific knowledge base.',
                  })
                );
                return;
              }
              try {
                const parsed = JSON.parse(body || '{}');
                const systemPrompt =
                  parsed.systemPrompt ||
                  'You are HUMANVERSE AI, an accurate, educational anatomy tutor grounded in OpenStax Anatomy & Physiology, NIH, and MedlinePlus. Never diagnose diseases or recommend personal treatments. Tailor depth to the requested learning mode (school or college).';
                const contents = [
                  {
                    role: 'user',
                    parts: [{ text: `${systemPrompt}\n\nContext: ${parsed.context || 'General Anatomy'}\nStudent question: ${parsed.prompt || ''}` }],
                  },
                ];
                const geminiRes = await fetch(
                  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
                  {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contents }),
                  }
                );
                if (!geminiRes.ok) {
                  res.statusCode = 200;
                  res.end(JSON.stringify({ source: 'fallback', error: `Gemini HTTP ${geminiRes.status}` }));
                  return;
                }
                const data = await geminiRes.json();
                const reply =
                  data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).join('') ||
                  '';
                res.statusCode = 200;
                res.end(JSON.stringify({ source: 'gemini', reply }));
              } catch (err) {
                res.statusCode = 200;
                res.end(JSON.stringify({ source: 'fallback', error: String(err) }));
              }
            });
          });
        },
      },
    ],
    build: {
      chunkSizeWarningLimit: 1200,
    },
  };
});
