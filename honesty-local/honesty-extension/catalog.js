// All Honesty named AIs + cloud consoles + major AI web platforms + local model UIs
export const AI_CATALOG = [
  // Core 14 from Honesty Local
  { name: "Claude",       provider: "Anthropic",   hosts: ["claude.ai", "console.anthropic.com", "platform.claude.com"] },
  { name: "ChatGPT",      provider: "OpenAI",      hosts: ["chatgpt.com", "chat.openai.com", "platform.openai.com", "sora.com"] },
  { name: "Copilot",      provider: "Microsoft",   hosts: ["copilot.microsoft.com", "m365.cloud.microsoft"], pathPrefixes: [{ host: "github.com", prefix: "/copilot" }] },
  { name: "Grok",         provider: "xAI",         hosts: ["grok.com", "console.x.ai"], pathPrefixes: [{ host: "x.com", prefix: "/i/grok" }] },
  { name: "Gemini",       provider: "Google",      hosts: ["gemini.google.com", "aistudio.google.com", "notebooklm.google.com", "labs.google"] },
  { name: "Perplexity",   provider: "Perplexity",  hosts: ["perplexity.ai"] },
  { name: "Mistral",      provider: "Mistral",     hosts: ["chat.mistral.ai", "console.mistral.ai", "mistral.ai"] },
  { name: "Cursor",       provider: "Cursor",      hosts: ["cursor.com", "cursor.sh"] },
  { name: "Windsurf",     provider: "Windsurf",    hosts: ["windsurf.com"] },
  { name: "Codeium",      provider: "Codeium",     hosts: ["codeium.com"] },
  { name: "Continue",     provider: "Continue",    hosts: ["continue.dev", "hub.continue.dev"] },
  { name: "Aider",        provider: "Aider",       hosts: ["aider.chat"] },
  { name: "Ollama",       provider: "Local",       hosts: ["ollama.com"], localPorts: ["11434"] },
  { name: "LM Studio",    provider: "Local",       hosts: ["lmstudio.ai"], localPorts: ["1234"] },

  // Cloud providers & model benches referenced in Honesty
  { name: "NVIDIA NIM",   provider: "NVIDIA",      hosts: ["build.nvidia.com", "integrate.api.nvidia.com", "ngc.nvidia.com"], localPorts: ["8000", "8001"] },
  { name: "AWS Bedrock",  provider: "AWS",         hosts: ["console.aws.amazon.com"], pathContains: ["bedrock"] },
  { name: "Vertex AI",    provider: "Google",      hosts: ["console.cloud.google.com"], pathContains: ["vertex-ai"] },
  { name: "Azure AI",     provider: "Microsoft",   hosts: ["ai.azure.com", "oai.azure.com"] },

  // Other major AI web systems & routers
  { name: "DeepSeek",     provider: "DeepSeek",    hosts: ["chat.deepseek.com", "platform.deepseek.com"] },
  { name: "Meta AI",      provider: "Meta",        hosts: ["meta.ai"] },
  { name: "Qwen",         provider: "Alibaba",     hosts: ["chat.qwen.ai", "qwenlm.ai"] },
  { name: "Kimi",         provider: "Moonshot",    hosts: ["kimi.com", "kimi.moonshot.cn"] },
  { name: "Hugging Face", provider: "HuggingFace", hosts: ["huggingface.co"] },
  { name: "OpenRouter",   provider: "OpenRouter",  hosts: ["openrouter.ai"] },
  { name: "Poe",          provider: "Poe",         hosts: ["poe.com"] },
  { name: "Groq",         provider: "Groq",        hosts: ["console.groq.com", "groq.com"] },
  { name: "Together",     provider: "Together",    hosts: ["api.together.ai", "together.ai"] },
  { name: "Fireworks",    provider: "Fireworks",   hosts: ["fireworks.ai"] },
  { name: "Cohere",       provider: "Cohere",      hosts: ["coral.cohere.com", "dashboard.cohere.com"] },
  { name: "Replit",       provider: "Replit",      hosts: ["replit.com"] },
  { name: "v0",           provider: "Vercel",      hosts: ["v0.dev", "v0.app"] },
  { name: "Bolt",         provider: "StackBlitz",  hosts: ["bolt.new"] },
  { name: "Lovable",      provider: "Lovable",     hosts: ["lovable.dev"] },
  { name: "Manus",        provider: "Manus",       hosts: ["manus.im"] },
  { name: "Devin",        provider: "Cognition",   hosts: ["app.devin.ai", "devin.ai"] },
  { name: "Character.AI", provider: "Character",   hosts: ["character.ai"] },
  { name: "Open WebUI",   provider: "Local",       hosts: [], localPorts: ["3000", "8080"] }
];

function hostMatches(hostname, target) {
  return hostname === target || hostname.endsWith("." + target);
}

export function matchTabUrl(rawUrl) {
  if (!rawUrl) return null;
  let u;
  try {
    u = new URL(rawUrl);
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;

  const host = u.hostname.toLowerCase();
  const path = (u.pathname + u.search + u.hash).toLowerCase();
  const isLoopback = host === "127.0.0.1" || host === "localhost";

  for (const entry of AI_CATALOG) {
    if (entry.pathContains) {
      const hostOk = entry.hosts.some((h) => hostMatches(host, h));
      if (hostOk && entry.pathContains.some((p) => path.includes(p))) {
        return { name: entry.name, provider: entry.provider, host };
      }
      continue;
    }
    if (entry.hosts?.some((h) => hostMatches(host, h))) {
      return { name: entry.name, provider: entry.provider, host };
    }
    if (entry.pathPrefixes?.some((p) => hostMatches(host, p.host) && u.pathname.toLowerCase().startsWith(p.prefix))) {
      return { name: entry.name, provider: entry.provider, host: `${host}${entry.pathPrefixes[0].prefix}` };
    }
    if (isLoopback && entry.localPorts?.includes(u.port)) {
      return { name: entry.name, provider: entry.provider, host: `${host}:${u.port}` };
    }
  }
  return null;
}
