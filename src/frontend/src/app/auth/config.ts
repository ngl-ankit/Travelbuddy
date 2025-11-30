import { z } from "zod";

const configSchema = z.object({
  projectId: z.string().default(""),
  jwksUrl: z.string().default(""),
  publishableClientKey: z.string().default(""),
  handlerUrl: z.string().default('auth')
});

type StackAuthExtensionConfig = z.infer<typeof configSchema>;

// This is set by vite.config.ts
declare const __STACK_AUTH_CONFIG__: string;

let parsedConfig: StackAuthExtensionConfig | null = null;
try {
  const parsed = JSON.parse(__STACK_AUTH_CONFIG__);
  parsedConfig = configSchema.parse(parsed);
  // Check if this is actually configured (has projectId)
  if (!parsedConfig.projectId) {
    parsedConfig = null;
  }
} catch (e) {
  parsedConfig = null;
}

export const config = parsedConfig || configSchema.parse({});
