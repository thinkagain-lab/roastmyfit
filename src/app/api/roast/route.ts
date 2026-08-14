import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomUUID,
} from "crypto";
import { NextResponse } from "next/server";
import { generateRoast } from "@/lib/groq";
import { approxDataUrlBytes, isValidImageDataUrl } from "@/lib/image";
import type { RoastPayload } from "@/lib/types";

export const runtime = "nodejs";

/** Cap decoded image payload (~3.5MB) so requests stay within serverless limits. */
const MAX_IMAGE_BYTES = 3.5 * 1024 * 1024;

type TokenPayload = {
  id: string;
  roast: RoastPayload;
  exp: number;
};

function keyBytes() {
  const material =
    process.env.ROAST_TOKEN_SECRET || process.env.GROQ_API_KEY || "roast-my-fit-dev-secret";
  return createHash("sha256").update(material).digest();
}

function sealToken(payload: TokenPayload): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyBytes(), iv);
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64url");
}

function openToken(token: string): TokenPayload | null {
  try {
    const buf = Buffer.from(token, "base64url");
    if (buf.length < 29) return null;
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const encrypted = buf.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", keyBytes(), iv);
    decipher.setAuthTag(tag);
    const plaintext = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    const parsed = JSON.parse(plaintext.toString("utf8")) as TokenPayload;
    if (!parsed?.id || !parsed?.roast || !parsed?.exp) return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      image?: string;
      action?: "tease" | "unlock";
      roastId?: string;
      unlockToken?: string;
    };

    const action = body.action ?? "tease";

    if (action === "unlock") {
      const token = body.unlockToken;
      if (!token) {
        return NextResponse.json(
          { error: "Missing unlock token. Generate a new roast first." },
          { status: 400 }
        );
      }
      const parsed = openToken(token);
      if (!parsed || (body.roastId && body.roastId !== parsed.id)) {
        return NextResponse.json(
          { error: "Roast session expired. Generate a new roast first." },
          { status: 404 }
        );
      }
      return NextResponse.json({
        id: parsed.id,
        unlocked: true,
        ...parsed.roast,
      });
    }

    const image =
      typeof body.image === "string" ? body.image.trim() : "";

    if (!image || !isValidImageDataUrl(image)) {
      return NextResponse.json(
        { error: "Upload a fit photo to get roasted." },
        { status: 400 }
      );
    }

    if (approxDataUrlBytes(image) > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image too large. Try a smaller photo." },
        { status: 413 }
      );
    }

    const payload = await generateRoast({ imageDataUrl: image });
    const id = randomUUID();
    const unlockToken = sealToken({
      id,
      roast: payload,
      exp: Date.now() + 1000 * 60 * 60,
    });

    return NextResponse.json({
      id,
      teaser: payload.teaser,
      vibeTag: payload.vibeTag,
      locked: true,
      mock: payload.mock ?? false,
      unlockToken,
    });
  } catch {
    return NextResponse.json(
      { error: "Roast engine tripped. Try again in a sec." },
      { status: 500 }
    );
  }
}
