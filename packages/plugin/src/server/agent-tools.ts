import type { PaseoApi } from "@getpaseo/client";
import type { z } from "zod";
import type { PluginHookAgent } from "./lifecycle.js";

/** Identifies one call of an agent tool. */
export interface AgentToolCall {
  /** Unique id Paseo assigned to this call. */
  id: string;
  /**
   * The agent's turn when Paseo received the call, or `null` when it arrived outside a turn. It stays
   * the same when the call outlives that turn.
   */
  turnId: string | null;
  /** The provider's id for this tool call, or `null` when its transport does not report one. */
  providerCallId: string | null;
}

export interface AgentToolContext {
  agent: PluginHookAgent;
  paseo: PaseoApi;
  signal: AbortSignal;
  call: AgentToolCall;
}

export interface AgentToolResult {
  text?: string;
  structuredContent?: unknown;
  isError?: boolean;
}

export interface AgentToolDefinition {
  name: string;
  title?: string;
  description: string;
  input: z.ZodType;
  execute(input: unknown, context: AgentToolContext): AgentToolResult | Promise<AgentToolResult>;
}

export function defineAgentTool<Input extends z.ZodType>(tool: {
  name: string;
  title?: string;
  description: string;
  input: Input;
  execute(
    input: z.output<Input>,
    context: AgentToolContext,
  ): AgentToolResult | Promise<AgentToolResult>;
}): AgentToolDefinition {
  if (!/^[a-z][a-z0-9_]*$/.test(tool.name) || tool.name.length > 64) {
    throw new Error(`Invalid agent tool name: ${tool.name}`);
  }
  return tool;
}
