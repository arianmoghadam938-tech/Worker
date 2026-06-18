// ===================================================
// ChatABM - Cloudflare Worker
// ساخته آرین بنایان مقدم
// ===================================================

const GEMINI_API_KEY = "AQ.Ab8RN6LQr5udwLQQL0IKN3ltG5PFN3blR-mw8FWAyZNx5x1XeQ"; // کلیدت رو اینجا بذار
const MODEL = "gemini-2.0-flash";

export default {
  async fetch(request) {

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (request.method !== "POST") {
      return json({ error: "فقط POST قبول میشه" }, 405);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "JSON نامعتبر" }, 400);
    }

    const { system, messages } = body;
    if (!messages || !Array.isArray(messages)) {
      return json({ error: "messages الزامیه" }, 400);
    }

    const geminiBody = {
      system_instruction: { parts: [{ text: system || "" }] },
      contents: messages,
      generationConfig: { maxOutputTokens: 1500, temperature: 0.9 },
    };

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(geminiBody),
        }
      );

      const data = await res.json();

      if (data.error) {
        return json({ error: data.error.message }, 500);
      }

      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "پاسخی دریافت نشد.";
      return json({ reply });

    } catch (err) {
      return json({ error: "خطا در اتصال به Gemini: " + err.message }, 500);
    }
  },
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
