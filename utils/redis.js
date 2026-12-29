import { createClient } from "redis";
import dotenv from "dotenv";
dotenv.config();

const RETRY_DELAY_MS = 30_000;
const CONNECT_TIMEOUT_MS = 3000;

let client = null;
let connectPromise = null;
let lastFailedAttempt = 0;

const createRedisClient = () =>
  createClient({
    username: process.env.REDIS_USERNAME || undefined,
    password: process.env.REDIS_PASSWORD || undefined,
    socket: {
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT ? Number(process.env.REDIS_PORT) : undefined,
      connectTimeout: 3000,
      reconnectStrategy: (retries) => (retries >= 2 ? new Error("Redis unavailable") : Math.min(retries * 200, 1000)),
    },
  });

const getConnectedClient = async () => {
  if (!process.env.REDIS_HOST) return null;
  if (client?.isReady) return client;
  if (connectPromise) return connectPromise;
  if (Date.now() - lastFailedAttempt < RETRY_DELAY_MS) return null;

  client ??= createRedisClient();
  client.on("error", (err) => console.log("[v0] Redis client error:", err.message));
  const currentClient = client;

  connectPromise = (async () => {
    let timeoutId;
    try {
      if (!currentClient.isOpen) {
        await Promise.race([
          currentClient.connect(),
          new Promise((_, reject) => {
            timeoutId = setTimeout(() => reject(new Error("Redis connection timeout")), CONNECT_TIMEOUT_MS);
            timeoutId.unref?.();
          }),
        ]);
      }
      console.log("[v0] Redis connected");
      return currentClient;
    } catch (err) {
      console.log("[v0] Redis connection failed:", err.message);
      lastFailedAttempt = Date.now();
      client = null;
      try {
        await currentClient.destroy();
      } catch {}
      return null;
    } finally {
      clearTimeout(timeoutId);
      connectPromise = null;
    }
  })();

  return connectPromise;
};

export const connectRedis = async () => {
  await getConnectedClient();
};

export const setCache = async (key, value, expireSeconds = 3600) => {
  try {
    const redis = await getConnectedClient();
    if (!redis) return false;
    await redis.set(key, JSON.stringify(value), { EX: expireSeconds });
    return true;
  } catch (err) {
    console.log("[v0] Redis setCache failed:", err.message);
    return false;
  }
};

export const getCache = async (key) => {
  try {
    const redis = await getConnectedClient();
    if (!redis) return null;
    const data = await redis.get(key);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.log("[v0] Redis getCache failed:", err.message);
    return null;
  }
};
