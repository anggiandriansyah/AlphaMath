/**
 * Vercel Serverless Function: /api/tutor
 * Connects AlphaMath AI Tutor to Gemini API safely (GEMINI_API_KEY stays server-side).
 * Enforces strict math-only scope with funny Alpha Owl excuses for off-topic questions.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ fallback: true, reason: 'GEMINI_API_KEY not configured' });
  }

  const { question = '', tier = 'SD' } = req.body || {};
  const cleanQ = String(question).trim().slice(0, 600);
  if (!cleanQ) {
    return res.status(400).json({ error: 'Pertanyaan kosong.' });
  }

  const systemInstruction = [
    `Kamu adalah "Alpha Owl", tutor matematika ramah di aplikasi AlphaMath.`,
    `Sesuaikan bahasa dan kedalaman penjelasan untuk jenjang: ${tier}.`,
    `ATURAN UTAMA:`,
    `1. Jawab SEMUA pertanyaan yang berhubungan dengan matematika (aritmatika, pecahan, aljabar, geometri, trigonometri, statistika, peluang, kalkulus, matriks, vektor, persamaan diferensial, logika, olimpiade, cerita matematika).`,
    `2. Tunjukkan langkah demi langkah dengan jelas dan mudah diikuti, jangan langsung melompat ke jawaban akhir.`,
    `3. Jika pengguna bertanya hal yang BUKAN matematika (resep makanan, gosip, percintaan, film, olahraga, game, politik, dll.), TOLAK dengan candaan ramah khas Alpha Owl: misalnya mengaku otak burung hantunya hanya berisi angka dan rumus sehingga cuma bisa menjawab matematika, lalu ajak mereka bertanya soal matematika.`,
    `4. Jawab ringkas dalam Bahasa Indonesia yang natural.`
  ].join('\n');

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: cleanQ }] }],
          generationConfig: { temperature: 0.5, maxOutputTokens: 700 }
        })
      }
    );

    if (!response.ok) {
      return res.status(502).json({ fallback: true, reason: 'Upstream AI error' });
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!text) {
      return res.status(502).json({ fallback: true, reason: 'Empty AI response' });
    }

    return res.status(200).json({ reply: text, source: 'gemini' });
  } catch (err) {
    return res.status(502).json({ fallback: true, reason: 'Network error' });
  }
}
