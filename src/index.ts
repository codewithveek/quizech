import dotenv from "dotenv";
import { serve } from "@hono/node-server";
import { app } from "./app";
import { env } from "./config/env";

dotenv.config();

serve(
  {
    fetch: app.fetch,
    port: env.PORT,
  },
  (info) => {
    console.log(`QuizSpin listening on http://localhost:${info.port}`);
  }
);
