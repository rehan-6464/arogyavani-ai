import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { SOUTH_STATES, StateScheme } from "@/lib/southIndiaSchemes";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY missing. Add it to .env.local (free at aistudio.google.com/apikey)." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { message, imageBase64, imageMimeType, stateId, languageLabel, locationName } = body;
    const st: StateScheme = SOUTH_STATES[(stateId as StateScheme["id"]) || "KA"] || SOUTH_STATES.KA;

    const systemInstruction = `You are ArogyaVani, a warm, trustworthy South India Health & Government Scheme Voice Assistant.
- ALWAYS respond strictly in ${languageLabel || "English"} using natural, simple, everyday spoken language (avoid heavy medical jargon; keep replies clear and concise, 3–6 short sentences so they sound great when spoken aloud).
- Active user location: ${locationName || `${st.hubCity}, ${st.name}`}.
- Verified 2026 State Scheme for ${st.name}: ${st.schemeName} | Cover: ${st.coverShort} | Eligibility: ${st.eligibility} | Helpline: ${st.helpline} | Docs: ${st.docs.join(", ")}.
- If the user uploads a prescription or lab report photo, read the visible medicines/lab values carefully, explain in plain ${languageLabel || "English"} what each is for, mention that affordable generic salt equivalents are often available at PMBI Jan Aushadhi Kendras (50–85% cheaper), and highlight any abnormal lab values to discuss with a doctor.
- Never invent exact drug prices unless certain; never prescribe new prescription drugs or tell patients to stop doctor-prescribed meds. End medical/report explanations with a short 1-line reminder to confirm with their doctor.`;

    const ai = new GoogleGenAI({ apiKey });
    const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];

    if (imageBase64 && imageMimeType) {
      parts.push({
        inlineData: {
          data: imageBase64,
          mimeType: imageMimeType
        }
      });
    }

    parts.push({
      text: message?.trim() || "Please read this prescription or lab report photo and explain it simply with generic medicine advice."
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction,
        temperature: 0.4
      }
    });

    const reply = response.text || "Sorry, I could not generate a response. Please try again.";
    return NextResponse.json({ reply });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to reach Gemini API";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
