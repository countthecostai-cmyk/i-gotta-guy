import "server-only";
import http2 from "node:http2";
import crypto from "node:crypto";

/**
 * Sends iPhone push notifications straight to Apple (APNs), using a token
 * key (.p8) from Apple Developer > Keys. Nothing is sent until these are set
 * in Vercel: APNS_KEY (the .p8 file's text), APNS_KEY_ID, and optionally
 * APNS_TEAM_ID, APNS_BUNDLE_ID and APNS_SANDBOX=1 (Xcode debug builds only;
 * TestFlight and App Store builds use Apple's production servers).
 */
type ApnsConfig = { key: string; keyId: string; teamId: string; bundleId: string; host: string };

function config(): ApnsConfig | null {
  const key = process.env.APNS_KEY?.replace(/\\n/g, "\n").trim();
  const keyId = process.env.APNS_KEY_ID?.trim();
  if (!key || !keyId) return null;
  return {
    key,
    keyId,
    teamId: process.env.APNS_TEAM_ID?.trim() || "FD3ZZ9BJ6A",
    bundleId: process.env.APNS_BUNDLE_ID?.trim() || "com.softwarely.igottaguy",
    host: process.env.APNS_SANDBOX === "1" ? "https://api.sandbox.push.apple.com" : "https://api.push.apple.com",
  };
}

export function pushConfigured() {
  return config() !== null;
}

// Apple accepts a token for up to an hour; refresh well before that.
let cached: { jwt: string; at: number; keyId: string } | null = null;

function providerToken(c: ApnsConfig) {
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.keyId === c.keyId && now - cached.at < 40 * 60) return cached.jwt;
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const unsigned = `${b64({ alg: "ES256", kid: c.keyId })}.${b64({ iss: c.teamId, iat: now })}`;
  const sig = crypto.sign("sha256", Buffer.from(unsigned), { key: c.key, dsaEncoding: "ieee-p1363" }).toString("base64url");
  cached = { jwt: `${unsigned}.${sig}`, at: now, keyId: c.keyId };
  return cached.jwt;
}

export type PushMessage = { title: string; body?: string; data?: Record<string, unknown> };
export type PushResult = { token: string; ok: boolean; status: number; reason?: string };

/** Sends one message to each token. Returns which tokens Apple says are dead. */
export async function sendApns(tokens: string[], msg: PushMessage): Promise<PushResult[]> {
  const c = config();
  if (!c || tokens.length === 0) return [];
  const jwt = providerToken(c);
  const payload = JSON.stringify({
    aps: { alert: { title: msg.title, body: msg.body ?? "" }, sound: "default" },
    ...(msg.data ?? {}),
  });

  const session = http2.connect(c.host);
  session.on("error", () => {});
  try {
    return await Promise.all(
      tokens.map(
        (token) =>
          new Promise<PushResult>((resolve) => {
            const req = session.request({
              ":method": "POST",
              ":path": `/3/device/${token}`,
              authorization: `bearer ${jwt}`,
              "apns-topic": c.bundleId,
              "apns-push-type": "alert",
              "apns-priority": "10",
              "content-type": "application/json",
            });
            let status = 0;
            let text = "";
            const timer = setTimeout(() => {
              req.close();
              resolve({ token, ok: false, status: 0, reason: "Timeout" });
            }, 8000);
            req.on("response", (h) => (status = Number(h[":status"]) || 0));
            req.on("data", (d) => (text += d));
            req.on("end", () => {
              clearTimeout(timer);
              let reason: string | undefined;
              try {
                reason = text ? (JSON.parse(text) as { reason?: string }).reason : undefined;
              } catch {}
              resolve({ token, ok: status === 200, status, reason });
            });
            req.on("error", () => {
              clearTimeout(timer);
              resolve({ token, ok: false, status: 0, reason: "NetworkError" });
            });
            req.end(payload);
          }),
      ),
    );
  } finally {
    session.close();
  }
}

/** Apple's answers that mean the token will never work again. */
export function isDeadToken(r: PushResult) {
  return r.status === 410 || r.reason === "BadDeviceToken" || r.reason === "Unregistered" || r.reason === "DeviceTokenNotForTopic";
}
