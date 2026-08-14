import Groq from "groq-sdk";
import { getMockRoast } from "./mock-roasts";
import type { RoastPayload } from "./types";

/** Current Groq multimodal model with image input (see console.groq.com/docs/vision). */
export const GROQ_VISION_MODEL = "qwen/qwen3.6-27b";

const SYSTEM_PROMPT = `You are "Roast My Fit" — a savage but playful GenZ fashion critic.
You are given a photo of someone's outfit. Look at the clothes, colors, proportions, footwear, accessories, and overall vibe.
Roast the outfit. Be witty, punchy, meme-fluent. Never be hateful, racist, ableist, or body-shaming. Roast clothes/styling choices only — never the person's body, face, or identity.

Respond with ONLY a single JSON object (no markdown fences, no extra text) shaped exactly like:
{"teaser":"one short savage line max 12 words","fullRoast":"2-4 sentences of full roast based on what you see","dripScore":72,"styleTips":["tip1","tip2","tip3"],"vibeTag":"VIBE LABEL"}`;

/** Strip Qwen thinking blocks then pull the JSON object. */
function extractJsonObject(raw: string): string {
  const withoutThink = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .replace(/```json|```/gi, "")
    .trim();
  const start = withoutThink.indexOf("{");
  const end = withoutThink.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return withoutThink;
  return withoutThink.slice(start, end + 1);
}

function parseRoastJson(raw: string): RoastPayload | null {
  try {
    const data = JSON.parse(extractJsonObject(raw)) as Partial<RoastPayload>;
    if (
      typeof data.teaser !== "string" ||
      typeof data.fullRoast !== "string" ||
      typeof data.dripScore !== "number" ||
      !Array.isArray(data.styleTips) ||
      typeof data.vibeTag !== "string"
    ) {
      return null;
    }
    return {
      teaser: data.teaser.trim(),
      fullRoast: data.fullRoast.trim(),
      dripScore: Math.min(100, Math.max(0, Math.round(data.dripScore))),
      styleTips: data.styleTips.map(String).slice(0, 5),
      vibeTag: data.vibeTag.trim().toUpperCase(),
      mock: false,
    };
  } catch {
    return null;
  }
}

function mockSeedFromImage(imageDataUrl: string): string {
  return `photo:${imageDataUrl.length}:${imageDataUrl.slice(0, 96)}`;
}

export type GenerateRoastInput = {
  imageDataUrl: string;
};

export async function generateRoast({
  imageDataUrl,
}: GenerateRoastInput): Promise<RoastPayload> {
  const seed = mockSeedFromImage(imageDataUrl);
  const apiKey = process.env.GROQ_API_KEY?.trim();

  if (!apiKey) {
    console.warn("[roast] GROQ_API_KEY missing — using offline mock");
    return getMockRoast(seed);
  }

  try {
    const groq = new Groq({ apiKey });
    // reasoning_effort: "none" disables Qwen think-tags that ate the JSON payload.
    const completion = await groq.chat.completions.create({
      model: GROQ_VISION_MODEL,
      temperature: 0.7,
      max_completion_tokens: 900,
      reasoning_effort: "none",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Roast this fit photo. Base every detail on what you actually see. Output JSON only — no markdown.",
            },
            {
              type: "image_url",
              image_url: { url: imageDataUrl },
            },
          ],
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const parsed = parseRoastJson(content);
    if (parsed) return parsed;
    console.warn(
      "[roast] Groq returned unparseable JSON — falling back to mock. Raw:",
      content.slice(0, 600)
    );
    return getMockRoast(seed);
  } catch (err) {
    console.error("[roast] Groq vision call failed — falling back to mock:", err);
    return getMockRoast(seed);
  }
}
