import OpenAI from "openai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { transcript } = req.body;
  if (!transcript) {
    return res.status(400).json({ error: "Transcript is required" });
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `
            You are a meme copywriter. Given a short transcript, produce 3 meme captions:
            1 sarcastic
            1 wholesome
            1 deadpan
            Keep each under 12 words, short and punchy.
            Output JSON: [{tone:"sarcastic", caption:"..."}, ...]
            Transcript: "${transcript}"
          `
        }
      ],
      temperature: 0.8
    });

    const text = completion.choices[0].message.content;
    res.status(200).json({ captions: JSON.parse(text) });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate captions" });
  }
}
