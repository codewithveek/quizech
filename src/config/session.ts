import { env } from "./env";

export const SESSION_TTL_SECONDS = env.SESSION_TTL_MINUTES * 60;
