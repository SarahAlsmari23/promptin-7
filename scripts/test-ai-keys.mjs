import { readFileSync } from "node:fs";
import Groq from "groq-sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Minimal .env.local loader (avoids adding a dotenv dependency just for this test script)
for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq === -1) continue;
  const key = trimmed.slice(0, eq).trim();
  const value = trimmed.slice(eq + 1).trim();
  if (!(key in process.env)) process.env[key] = value;
}

const results = {};

// --- Groq ---
try {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.1-8b-instant",
    messages: [{ role: "user", content: "Reply with the single word: pong" }],
    max_tokens: 10,
  });
  results.groq = {
    ok: true,
    reply: completion.choices[0]?.message?.content,
  };
} catch (error) {
  results.groq = {
    ok: false,
    status: error?.status,
    message: error?.message,
    code: error?.code,
  };
}

// --- Gemini ---
try {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: process.env.GOOGLE_GEMINI_MODEL || "gemini-3.1-flash-lite",
  });
  const result = await model.generateContent("Reply with the single word: pong");
  results.gemini = {
    ok: true,
    reply: result.response.text(),
  };
} catch (error) {
  results.gemini = {
    ok: false,
    status: error?.status,
    message: error?.message,
  };
}

console.log(JSON.stringify(results, null, 2));
