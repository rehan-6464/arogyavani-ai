import { NextRequest, NextResponse } from "next/server";

const SARVAM_LANG_MAP: Record<string, string> = {
  "en-IN": "en-IN",
  "hi-IN": "hi-IN",
  "kn-IN": "kn-IN",
  "ta-IN": "ta-IN",
  "ml-IN": "ml-IN",
  "te-IN": "te-IN",
  "ur-IN": "hi-IN"
};

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.SARVAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ fallback: true, reason: "No SARVAM_API_KEY configured" });
    }

    const { text, langCode } = await req.json();
    if (!text) return NextResponse.json({ error: "No text provided" }, { status: 400 });

    const targetLang = SARVAM_LANG_MAP[langCode] || "en-IN";
    const clipped = String(text).slice(0, 490);

    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey
      },
      body: JSON.stringify({
        inputs: [clipped],
        target_language_code: targetLang,
        speaker: "anushka",
        model: "bulbul:v2",
        enable_preprocessing: true
      })
    });

    if (!res.ok) {
      return NextResponse.json({ fallback: true, reason: `Sarvam TTS error ${res.status}` });
    }

    const data = await res.json();
    const audioBase64 = data?.audios?.[0];
    if (!audioBase64) {
      return NextResponse.json({ fallback: true, reason: "Empty audio response" });
    }

    return NextResponse.json({ audioBase64, mimeType: "audio/wav" });
  } catch {
    return NextResponse.json({ fallback: true, reason: "TTS network fallback" });
  }
}
