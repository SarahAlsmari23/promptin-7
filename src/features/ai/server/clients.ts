import "server-only";

import Groq from "groq-sdk";
import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";

import {
  getGeminiApiKey,
  getGeminiModel,
  getGroqApiKey,
  getGroqModel,
  getOpenAiApiKey,
} from "@/features/ai/config/provider-config";
import { invalidKeyError } from "@/features/ai/utils/errors";

export function createGroqClient() {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw invalidKeyError("groq");
  }
  return new Groq({ apiKey });
}

export function createGeminiClient() {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw invalidKeyError("gemini");
  }
  return new GoogleGenerativeAI(apiKey);
}

/** Future / dormant — not registered in the live product. */
export function createOpenAIClient() {
  const apiKey = getOpenAiApiKey();
  if (!apiKey) {
    throw invalidKeyError("openai");
  }
  return new OpenAI({ apiKey });
}

export function groqModelName() {
  return getGroqModel();
}

export function geminiModelName() {
  return getGeminiModel();
}

export function openAiModelName() {
  return process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
}
