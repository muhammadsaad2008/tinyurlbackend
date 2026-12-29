import "dotenv/config";
import { randomUUID, createPublicKey, createVerify } from "node:crypto";
import User from "../models/user.js";
import { signJWT } from "../utils/jwt.js";
import { hashPassword } from "../utils/bcrypt.js";

const PUBLIC_KEYS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

let cachedKeys = { keys: [], expiresAt: 0 };

const fetchPublicKeys = async (forceRefresh = false) => {
  if (!forceRefresh && cachedKeys.keys.length && Date.now() < cachedKeys.expiresAt) {
    return cachedKeys.keys;
  }
  const response = await fetch(PUBLIC_KEYS_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch Firebase public keys (${response.status})`);
  }
  const { keys } = await response.json();
  const maxAge = Number((response.headers.get("cache-control") || "").match(/max-age=(\d+)/)?.[1] || 3600);
  cachedKeys = { keys, expiresAt: Date.now() + maxAge * 1000 };
  return keys;
};

const decodeSegment = (segment) => JSON.parse(Buffer.from(segment, "base64url").toString("utf8"));

const verifyFirebaseIdToken = async (idToken) => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("FIREBASE_PROJECT_ID is not configured");
  if (typeof idToken !== "string") throw new Error("Missing ID token");

  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("Malformed ID token");
  const [headerPart, payloadPart, signaturePart] = parts;

  const header = decodeSegment(headerPart);
  const payload = decodeSegment(payloadPart);
  if (header.alg !== "RS256") throw new Error("Unsupported token algorithm");

  const findByKid = (keys) => keys.find((key) => key.kid === header.kid);
  const jwk = findByKid(await fetchPublicKeys()) || findByKid(await fetchPublicKeys(true));
  if (!jwk) throw new Error("Unknown token signing key");

  const verifier = createVerify("RSA-SHA256");
  verifier.update(`${headerPart}.${payloadPart}`);
  verifier.end();
  const signatureValid = verifier.verify(
    createPublicKey({ key: jwk, format: "jwk" }),
    Buffer.from(signaturePart, "base64url"),
  );
  if (!signatureValid) throw new Error("Invalid token signature");

  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) throw new Error("Invalid token audience");
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) throw new Error("Invalid token issuer");
  if (typeof payload.exp !== "number" || payload.exp <= now) throw new Error("Token expired");
  if (typeof payload.iat !== "number" || payload.iat > now + 60) throw new Error("Token issued in the future");
  if (!payload.sub) throw new Error("Token has no subject");

  return payload;
};

export const firebaseLogin = async (req, res) => {
  try {
    const { sub: uid } = await verifyFirebaseIdToken(req.body?.idToken);
    const username = `firebase:${uid}`;
    const user =
      (await User.findOne({ username })) ||
      (await User.create({ username, password: await hashPassword(randomUUID()) }));
    res.json({ token: signJWT({ username, id: user._id }) });
  } catch (err) {
    console.log("[v0] Firebase login failed:", err.message);
    res.status(401).json({ error: "Social Login failed" });
  }
};
