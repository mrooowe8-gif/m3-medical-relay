export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }

    try {
      const body = await request.json();
      const apiKey = env.GEMINI_API_KEY;

      if (!apiKey) {
        return new Response(JSON.stringify({ error: "Missing GEMINI_API_KEY secret" }), {
          status: 500,
          headers: { ...cors, "Content-Type": "application/json" }
        });
      }

      const model = "gemini-3.5-flash-lite";
      const host = ["generativelanguage", "googleapis", "com"].join(".");
      const geminiUrl = `https://${host}/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const payload = body.payload ? { ...body.payload } : { ...body };

      payload.generationConfig = {
        ...(payload.generationConfig || {}),
        maxOutputTokens: 2048,
        temperature: 0.4,
        responseMimeType: "application/json"
      };

      const geminiResponse = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await geminiResponse.json();

      return new Response(JSON.stringify(data), {
        status: geminiResponse.status,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};
