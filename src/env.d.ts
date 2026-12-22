/// <reference types="astro/client" />
/// <reference path="../worker-configuration.d.ts" />

import type { Runtime } from '@astrojs/cloudflare';

export interface WorkerRuntimeEnv {
  DB?: D1Database;
  SESSION?: KVNamespace;
  AUTO_PUBLISH?: string;
  GRIEVANCE_EMAIL?: string;
  PUBLIC_TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  ADMIN_TOKEN?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

declare global {
  namespace App {
    interface Locals extends Runtime<WorkerRuntimeEnv> {}
  }
}
