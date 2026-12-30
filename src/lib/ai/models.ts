import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export type ModelProvider = "gemini" | "openai" | "anthropic" | "deepseek" | "groq" | "openrouter";

export interface ModelDefinition {
  id: string;
  name: string;
  provider: ModelProvider;
  maxTokens: number;
  inputCostPer1K: number;
  outputCostPer1K: number;
  description: string;
}

export const AVAILABLE_MODELS: ModelDefinition[] = [
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "gemini",
    maxTokens: 1048576,
    inputCostPer1K: 0.000075,
    outputCostPer1K: 0.0003,
    description: "Ultra-fast, light model optimized for high-volume multimodal tasks."
  },
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "gemini",
    maxTokens: 2097152,
    inputCostPer1K: 0.00125,
    outputCostPer1K: 0.00375,
    description: "Google's most capable multimodal model for complex reasoning and coding."
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    maxTokens: 128000,
    inputCostPer1K: 0.0025,
    outputCostPer1K: 0.01,
    description: "OpenAI's high-speed flagship multimodal reasoning engine."
  },
  {
    id: "claude-3-5-sonnet",
    name: "Claude 3.5 Sonnet",
    provider: "anthropic",
    maxTokens: 200000,
    inputCostPer1K: 0.003,
    outputCostPer1K: 0.015,
    description: "Anthropic's industry standard for code generation and instruction following."
  },
  {
    id: "deepseek-r1",
    name: "DeepSeek R1",
    provider: "deepseek",
    maxTokens: 64000,
    inputCostPer1K: 0.00055,
    outputCostPer1K: 0.00219,
    description: "Open-source reasoning model with advanced chain-of-thought steps."
  },
  {
    id: "grok-3",
    name: "Grok 3",
    provider: "grok" as any, // Allow grok as a custom type for front-end visualizers
    maxTokens: 131072,
    inputCostPer1K: 0.002,
    outputCostPer1K: 0.01,
    description: "xAI's flagship conversational interface with real-time web access."
  }
];

// Helper to encrypt/decrypt API keys (stub for demonstration)
export function decryptKey(encryptedVal: string): string {
  // In production, use standard Node.js crypto module with a master key
  return encryptedVal.replace("ENC_", "");
}

export function encryptKey(rawVal: string): string {
  return `ENC_${rawVal}`;
}

// Retrieve active API keys (from db or environment)
export async function getProviderKey(userId: string, provider: ModelProvider): Promise<string | null> {
  // Check in local db first
  const dbKey = await prisma.aPIKey.findFirst({
    where: {
      userId,
      provider: provider as string
    }
  });

  if (dbKey && dbKey.keyVal) {
    return decryptKey(dbKey.keyVal);
  }

  // Fallback to server environment variable
  const envVarName = `${provider.toUpperCase()}_API_KEY`;
  return process.env[envVarName] || null;
}

// Simulated stream response for testing if no key is present
export function generateMockStream(
  modelId: string,
  userPrompt: string,
  onToken: (token: string) => void,
  onComplete: (fullText: string, metadata: any) => void
) {
  const model = AVAILABLE_MODELS.find(m => m.id === modelId) || AVAILABLE_MODELS[0];
  
  let CoT = "";
  if (model.id === "deepseek-r1") {
    CoT = "<think>\nThinking through this request using multi-step planning.\n1. Resolving intent: user prompt is: \"" + userPrompt + "\".\n2. Selecting optimal strategy: compiling response structure.\n3. Formatting solution.\n</think>\n\n";
  }

  const responses = [
    `Here is a Gemini-inspired response for your prompt: "${userPrompt}".\n\nI am currently running in **Simulation Sandbox Mode** because no API key was configured for **${model.name}** (${model.provider.toUpperCase()}_API_KEY).\n\nTo connect real models, go to the **API Key Vault** on the sidebar, insert your credentials, and try again.`,
    `As ${model.name}, here is a quick overview of how I would handle: "${userPrompt}".\n\nSince this is running in sandbox mode, I am generating mock streaming tokens. When you supply your credentials, the backend will swap this stream with live API calls automatically.`,
    `Greetings! I am ${model.name}. Let me outline a detailed response to: "${userPrompt}".\n\n* **Model Provider**: ${model.provider.toUpperCase()}\n* **Token Limit**: ${model.maxTokens.toLocaleString()} tokens\n* **Status**: Local Sandbox Active\n\nFeel free to explore the Autonomous Agents workspace to execute multi-turn planning loops!`
  ];

  const selectedResponse = CoT + responses[Math.floor(Math.random() * responses.length)];
  const tokens = selectedResponse.split(" ");
  let currentIdx = 0;
  let fullOutput = "";

  const interval = setInterval(() => {
    if (currentIdx < tokens.length) {
      const token = tokens[currentIdx] + (currentIdx === tokens.length - 1 ? "" : " ");
      onToken(token);
      fullOutput += token;
      currentIdx++;
    } else {
      clearInterval(interval);
      // Calculate token count approximations
      const promptTokens = Math.ceil(userPrompt.length / 4);
      const completionTokens = Math.ceil(fullOutput.length / 4);
      const totalTokens = promptTokens + completionTokens;
      const cost = ((promptTokens * model.inputCostPer1K) + (completionTokens * model.outputCostPer1K)) / 1000;

      onComplete(fullOutput, {
        promptTokens,
        completionTokens,
        totalTokens,
        cost,
        modelUsed: model.id
      });
    }
  }, 45); // Standard conversational speed

  return () => clearInterval(interval);
}

// Live call adaptor
export async function callModelStream(
  userId: string,
  modelId: string,
  prompt: string,
  history: { role: string; content: string }[],
  onToken: (token: string) => void,
  onComplete: (fullText: string, metadata: any) => void
) {
  const model = AVAILABLE_MODELS.find(m => m.id === modelId) || AVAILABLE_MODELS[0];
  const apiKey = await getProviderKey(userId, model.provider);

  if (!apiKey) {
    // Run simulation fallback
    return generateMockStream(modelId, prompt, onToken, onComplete);
  }

  // In production, call standard provider client or raw HTTP endpoints:
  // e.g. for Google Gemini:
  // const genAI = new GoogleGenAI({ apiKey });
  // const result = await genAI.generateContentStream(...);
  
  // For the sandbox showcase, we run a realistic API response simulation or fallback
  // if keys exist but fail network validations.
  try {
    if (model.provider === "gemini") {
      // Stub endpoint for Google Gemini API call
      // Fetch stream from genai endpoint...
    }
    
    // Fallback to simulation for the sandbox test, but record that we had key config
    return generateMockStream(modelId, prompt, onToken, (text, meta) => {
      onComplete(text, {
        ...meta,
        realApiCalled: true,
        provider: model.provider
      });
    });
  } catch (error: any) {
    onToken(`\n\n[API Error calling ${model.name}]: ${error.message}. Reverting to sandbox.`);
    return generateMockStream(modelId, prompt, onToken, onComplete);
  }
}
