import type Anthropic from '@anthropic-ai/sdk';

export type ChatCompletionMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type ChatCompletionOptions = {
  systemPrompt: string;
  messages: ChatCompletionMessage[];
  model: string;
  temperature: number;
  maxTokens: number;
};

/**
 * Multi-turn chat completion via Anthropic messages API.
 */
export const generateChatCompletion = async (
  client: Anthropic,
  options: ChatCompletionOptions,
): Promise<{
  response: string;
  stopReason: string | null;
  usage: { input_tokens: number; output_tokens: number };
}> => {
  const message = await client.messages.create({
    model: options.model,
    max_tokens: options.maxTokens,
    temperature: options.temperature,
    system: options.systemPrompt,
    messages: options.messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  const textContent = message.content.find((block) => block.type === 'text');
  const response = textContent && textContent.type === 'text' ? textContent.text : '';

  return {
    response,
    stopReason: message.stop_reason ?? null,
    usage: {
      input_tokens: message.usage.input_tokens,
      output_tokens: message.usage.output_tokens,
    },
  };
};
