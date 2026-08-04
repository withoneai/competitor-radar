import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { CLAUDE_MODEL, required } from "./config.js";

const client = new Anthropic();

/**
 * Both Claude steps in this repo are the same shape: one prompt in, one schema-checked
 * object out. Keeping that in one place means the retry, refusal, and schema handling is
 * written once.
 */
export async function ask<T extends z.ZodType>(
  prompt: string,
  schema: T,
  maxTokens: number,
): Promise<z.infer<T>> {
  // The Anthropic SDK reads ANTHROPIC_API_KEY itself, and without it fails at request
  // time with an auth error that names no variable. Check first so a missing key reads
  // the same as a missing ONE_SECRET.
  required("ANTHROPIC_API_KEY");

  const response = await client.messages.parse({
    model: CLAUDE_MODEL,
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }],
    output_config: { format: zodOutputFormat(schema) },
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Claude declined to answer.");
  }
  if (!response.parsed_output) {
    throw new Error("Claude returned output that did not match the schema.");
  }
  return response.parsed_output;
}
