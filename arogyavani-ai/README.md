# ArogyaVani — South India Real AI Health Voicebot

Production-ready Next.js 15 + TypeScript full-stack app with:
- **Real Gemini 2.5 Flash Vision + Conversational AI** (`/api/chat`): Reads ANY uploaded prescription or blood test report photo and answers open-ended doubts in **English, Hindi, Kannada, Tamil, Malayalam, Telugu, and Urdu**.
- **Real Natural Indian Voice** (`/api/speak`): Connects to **Sarvam AI Bulbul v2** (`sarvam.ai`) for natural Indian regional voices, with automatic browser TTS fallback.
- **Live GPS Reverse-Geocoding** (`/api/location`): Auto-detects exact area, city, and South Indian state to load the right 2026 government health scheme (`AB-ArK`, `CMCHIS`, `KASP`, `Dr. NTR Vaidya Seva`, `Rajiv Aarogyasri`).

## Quick Start (2 Minutes)
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and paste your free `GEMINI_API_KEY` (from `https://aistudio.google.com/apikey`) and optional `SARVAM_API_KEY` (from `https://dashboard.sarvam.ai/`):
   ```bash
   cp .env.example .env.local
   ```
3. Run locally:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (or push to GitHub and deploy free on Vercel!).
