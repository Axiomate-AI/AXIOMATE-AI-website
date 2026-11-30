export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GROQ_API_KEY is not configured on server' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const systemPrompt =
      "You are the assistant for Axiomate AI, which builds WhatsApp and AI voice workflow systems for clinics and real-estate teams. Every reply must stay at India's broad, national market level only. Never name, compare, rank, or imply any specific city, state, union territory, district, metro, or neighbourhood in India or elsewhere. If the user mentions a place, do not repeat that place name. Answer only with all-India patterns. Do not give city-level or state-level prices, demand, regulations, or examples. Keep answers concise, practical, and in plain language.";

    const incomingMessages = Array.isArray(body.messages)
      ? body.messages
      : body.message
        ? [{ role: 'user', content: String(body.message) }]
        : [];

    const messages = incomingMessages.some((m) => m.role === 'system')
      ? incomingMessages
      : [{ role: 'system', content: systemPrompt }, ...incomingMessages];

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages,
        temperature: 0.5,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Groq API request failed',
      });
    }

    const reply = data?.choices?.[0]?.message?.content || '';
    return res.status(200).json({
      reply,
      message: reply,
      choices: data.choices,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}
