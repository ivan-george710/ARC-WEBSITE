import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { ATTRIBUTION_KEYS, campaignLabel, CONSENT_VERSION, validateBeta } from "@/lib/beta/validation";

const MAX_BODY = 4096;

function reply(status: number, body: object) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...(status === 429 && { "Retry-After": "600" }) },
  });
}

async function readSubmission(request: Request): Promise<Record<string, unknown> | null> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });

  let length = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BODY) {
        void reader.cancel().catch(() => {});
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    const parsed = JSON.parse(body + decoder.decode());
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (request.headers.get("sec-fetch-site") === "cross-site"
    || (origin && origin !== (process.env.ARC_BETA_ORIGIN || new URL(request.url).origin))) {
    return reply(403, { registered: false });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply(415, { registered: false });
  }

  const input = await readSubmission(request);
  if (!input || input.website) return reply(400, { registered: false });

  const { name, email, errors } = validateBeta(input);
  if (Object.keys(errors).length) return reply(400, { registered: false, errors });

  const base = process.env.ARC_SUPABASE_URL;
  const secret = process.env.ARC_SUPABASE_SECRET_KEY;
  const salt = process.env.ARC_BETA_RATE_SECRET;
  if (!base || !secret || !salt || salt.length < 32) {
    console.error("[ARC beta] registration configuration unavailable");
    return reply(503, { registered: false });
  }

  const ipHeader = process.env.ARC_BETA_TRUSTED_IP_HEADER || (process.env.VERCEL === "1" ? "x-vercel-forwarded-for" : "");
  const ip = ipHeader ? request.headers.get(ipHeader)?.trim() : undefined;
  const bucket = createHmac("sha256", salt).update(ip && isIP(ip) ? ip : "shared").digest("hex");
  const attribution = Object.fromEntries(ATTRIBUTION_KEYS.map((key) => [`p_${key}`, campaignLabel(input[key])]));

  try {
    const url = new URL("/rest/v1/rpc/register_arc_beta", base);
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        apikey: secret,
        "Content-Type": "application/json",
        ...(secret.startsWith("eyJ") && { Authorization: `Bearer ${secret}` }),
      },
      body: JSON.stringify({
        p_full_name: name,
        p_email: email,
        p_consent_version: CONSENT_VERSION,
        p_rate_key: bucket,
        ...attribution,
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(7000),
    });

    if (upstream.ok) {
      const result = await upstream.json();
      if (result === "registered") return reply(200, { registered: true });
      if (result === "limited") return reply(429, { registered: false });
    }
    console.error("[ARC beta] storage rejected registration", upstream.status);
  } catch {
    console.error("[ARC beta] storage request failed");
  }

  return reply(503, { registered: false });
}
