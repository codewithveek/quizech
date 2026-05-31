import { Redis } from "@upstash/redis";
import { env } from "../../config/env";
import { SESSION_TTL_SECONDS } from "../../config/session";
import type {
  CachedSessionMeta,
  GeneratedQuestion,
  PersistedAnswerRecord,
} from "../../types";

interface SessionSnapshot {
  meta: CachedSessionMeta;
  questions: GeneratedQuestion[];
  records: PersistedAnswerRecord[];
}

interface SessionStore {
  get(sessionId: string): Promise<SessionSnapshot | null>;
  set(snapshot: SessionSnapshot): Promise<void>;
}

const memoryStore = new Map<
  string,
  { snapshot: SessionSnapshot; expiresAt: number }
>();

function getStorageKey(sessionId: string) {
  return `quiz:session:${sessionId}:state`;
}

class MemorySessionStore implements SessionStore {
  async get(sessionId: string): Promise<SessionSnapshot | null> {
    const record = memoryStore.get(sessionId);
    if (!record) {
      return null;
    }

    if (record.expiresAt < Date.now()) {
      memoryStore.delete(sessionId);
      return null;
    }

    return record.snapshot;
  }

  async set(snapshot: SessionSnapshot): Promise<void> {
    memoryStore.set(snapshot.meta.sessionId, {
      snapshot,
      expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
    });
  }
}

class UpstashSessionStore implements SessionStore {
  constructor(private readonly redis: Redis) {}

  async get(sessionId: string): Promise<SessionSnapshot | null> {
    const payload = await this.redis.get<SessionSnapshot>(
      getStorageKey(sessionId)
    );
    return payload ?? null;
  }

  async set(snapshot: SessionSnapshot): Promise<void> {
    await this.redis.set(getStorageKey(snapshot.meta.sessionId), snapshot, {
      ex: SESSION_TTL_SECONDS,
    });
  }
}

function createStore(): SessionStore {
  if (!env.isRedisConfigured) {
    return new MemorySessionStore();
  }

  const redis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL!,
    token: env.UPSTASH_REDIS_REST_TOKEN!,
  });

  return new UpstashSessionStore(redis);
}

const store = createStore();

export async function createCachedSession(
  snapshot: SessionSnapshot
): Promise<void> {
  await store.set(snapshot);
}

export async function getCachedSession(
  sessionId: string
): Promise<SessionSnapshot | null> {
  return store.get(sessionId);
}

export async function updateCachedSession(
  sessionId: string,
  updater: (snapshot: SessionSnapshot) => SessionSnapshot
): Promise<SessionSnapshot | null> {
  const current = await store.get(sessionId);
  if (!current) {
    return null;
  }

  const next = updater(current);
  await store.set(next);
  return next;
}
