"use client";

import React, { useRef, useState } from "react";
import {
  Camera,
  HeartPulse,
  LocateFixed,
  MapPin,
  Mic,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
  X
} from "lucide-react";
import { LANGUAGES, SOUTH_STATES, StateScheme } from "@/lib/southIndiaSchemes";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  imagePreview?: string;
}

export default function ArogyaVaniPage() {
  const [stateId, setStateId] = useState<StateScheme["id"]>("KA");
  const [langCode, setLangCode] = useState<string>("en-IN");
  const [locationLabel, setLocationLabel] = useState<string>("Bengaluru, Karnataka");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Namaste! Tap the mic to speak, snap a photo of any prescription or lab report, or ask about free government health schemes in South India."
    }
  ]);
  const [input, setInput] = useState<string>("");
  const [pendingImg, setPendingImg] = useState<{ base64: string; mime: string; preview: string } | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeState = SOUTH_STATES[stateId];
  const activeLang = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];

  async function detectGps() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setCoords({ lat, lng });
      try {
        const res = await fetch(`/api/location?lat=${lat}&lng=${lng}`);
        const data = await res.json();
        if (data.stateId && SOUTH_STATES[data.stateId as StateScheme["id"]]) {
          const st = SOUTH_STATES[data.stateId as StateScheme["id"]];
          setStateId(st.id);
          setLangCode(st.defaultLang);
          setLocationLabel(data.label || `${st.hubCity}, ${st.name}`);
        }
      } catch {
        setLocationLabel(`${lat.toFixed(2)}, ${lng.toFixed(2)}`);
      }
    });
  }

  function stopVoice() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }

  async function playVoice(text: string, targetLangCode: string) {
    stopVoice();
    setIsSpeaking(true);
    try {
      const res = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, langCode: targetLangCode })
      });
      const data = await res.json();
      if (data.audioBase64) {
        const audio = new Audio(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
        audioRef.current = audio;
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => setIsSpeaking(false);
        await audio.play();
        return;
      }
    } catch {
      // Fall through to browser TTS
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = targetLangCode;
      utter.rate = 0.96;
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    } else {
      setIsSpeaking(false);
    }
  }

  function startMic() {
    if (isSpeaking) {
      stopVoice();
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onstart: () => void;
        onend: () => void;
        onerror: () => void;
        onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onstart: () => void;
        onend: () => void;
        onerror: () => void;
        onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
      };
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) return;

    const rec = new SpeechRec();
    rec.lang = langCode;
    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);
    rec.onerror = () => setIsListening(false);
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) sendMessage(transcript);
    };
    rec.start();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.split(",")[1] || "";
      setPendingImg({ base64, mime: file.type || "image/jpeg", preview: result });
    };
    reader.readAsDataURL(file);
  }

  async function sendMessage(overrideText?: string) {
    const textToSend = (overrideText ?? input).trim();
    if (!textToSend && !pendingImg) return;
    if (loading) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      role: "user",
      text: textToSend || "Explain this prescription / report photo",
      imagePreview: pendingImg?.preview
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    const imgPayload = pendingImg;
    setPendingImg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          imageBase64: imgPayload?.base64,
          imageMimeType: imgPayload?.mime,
          stateId,
          languageLabel: activeLang.label,
          locationName: locationLabel
        })
      });
      const data = await res.json();
      const botText = data.reply || data.error || "Something went wrong.";
      setMessages((prev) => [...prev, { id: String(Date.now() + 1), role: "assistant", text: botText }]);
      if (autoSpeak && data.reply) {
        playVoice(data.reply, langCode);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: String(Date.now() + 1), role: "assistant", text: "Network error. Check your GEMINI_API_KEY in .env.local." }
      ]);
    } finally {
      setLoading(false);
    }
  }

  const mapsUrl = (query: string) => {
    const lat = coords ? coords.lat : activeState.coords[0];
    const lng = coords ? coords.lng : activeState.coords[1];
    return `https://www.google.com/maps/search/${encodeURIComponent(`${query} near ${locationLabel}`)}/@${lat},${lng},13z`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090C0B] text-zinc-100">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#090C0B]/85 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center">
              <HeartPulse className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-display font-bold text-sm sm:text-base tracking-tight text-white">ArogyaVani</h1>
              <p className="text-[11px] text-zinc-400">{locationLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={detectGps}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-zinc-200 transition"
            >
              <LocateFixed className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">GPS</span>
            </button>

            <select
              value={langCode}
              onChange={(e) => setLangCode(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-100 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-zinc-900 text-white">
                  {l.native}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-xs font-semibold text-emerald-300 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{activeState.id} Scheme</span>
            </button>
          </div>
        </div>
      </header>

      {/* Collapsible South India State Scheme Drawer */}
      {drawerOpen && (
        <div className="border-b border-white/10 bg-[#0F1513]">
          <div className="max-w-3xl mx-auto px-4 py-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {Object.values(SOUTH_STATES).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setStateId(st.id);
                      setLangCode(st.defaultLang);
                      setLocationLabel(`${st.hubCity}, ${st.name}`);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                      st.id === stateId
                        ? "bg-emerald-500 text-zinc-950"
                        : "bg-white/5 text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    {st.name}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-sm sm:text-base text-white">{activeState.schemeName}</h2>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                  {activeState.coverShort}
                </span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">{activeState.eligibility}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                <a
                  href={`tel:${activeState.helpline}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-bold"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Call {activeState.helpline}
                </a>
                <a
                  href={mapsUrl("Jan Aushadhi Kendra")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-zinc-100 text-xs font-medium"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  Jan Aushadhi Nearby
                </a>
                <a
                  href={mapsUrl(`${activeState.schemeName} hospital`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-zinc-100 text-xs font-medium"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  Empanelled Hospitals
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Conversational Stage */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 flex flex-col gap-4">
        <div className="flex-1 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                  m.role === "user"
                    ? "bg-emerald-600 text-white rounded-br-sm"
                    : "bg-white/[0.05] border border-white/10 text-zinc-100 rounded-bl-sm"
                }`}
              >
                {m.imagePreview && (
                  <img src={m.imagePreview} alt="Uploaded report" className="max-h-48 rounded-xl border border-white/15" />
                )}
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.role === "assistant" && (
                  <button
                    type="button"
                    onClick={() => playVoice(m.text, langCode)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Listen in {activeLang.native}
                  </button>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-emerald-400 px-2">
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>Analyzing with Gemini AI...</span>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Chat + Camera + Voice Orb Bar */}
      <footer className="sticky bottom-0 border-t border-white/10 bg-[#090C0B]/95 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 py-3 space-y-2.5">
          {pendingImg && (
            <div className="flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/10">
              <img src={pendingImg.preview} alt="Preview" className="w-12 h-12 rounded-lg object-cover" />
              <span className="text-xs text-zinc-300 flex-1">Prescription / report ready for Gemini Vision</span>
              <button type="button" onClick={() => setPendingImg(null)} className="text-zinc-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 transition"
              title="Upload Prescription or Report Photo"
            >
              <Camera className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={startMic}
              className={`p-3 rounded-2xl border transition ${
                isListening
                  ? "bg-rose-500 border-rose-400 text-white animate-pulse"
                  : isSpeaking
                  ? "bg-emerald-500 border-emerald-400 text-zinc-950"
                  : "bg-emerald-500/15 border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25"
              }`}
              title="Speak to AI Voicebot"
            >
              {isSpeaking ? <Square className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex-1 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask anything in ${activeLang.native} or upload a report...`}
                className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
              />
              <button
                type="submit"
                disabled={loading}
                className="p-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold transition"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => {
                  setAutoSpeak(e.target.checked);
                  if (!e.target.checked) stopVoice();
                }}
                className="accent-emerald-500"
              />
              Auto-speak replies ({activeLang.native})
            </label>
            <span>Powered by Gemini 2.5 Flash Vision + Sarvam Indian Voice</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
