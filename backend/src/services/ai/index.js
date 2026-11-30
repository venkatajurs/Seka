import { MockAIProvider } from './mockProvider.js';
import { OpenRouterProvider } from './openRouterProvider.js';

let activeProvider = null;

export function getAIProvider() {
  const isDemoMode = process.env.DEMO_MODE === 'true';
  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
  const modelName = (process.env.OPENROUTER_MODEL || 'google/gemma-4-26b-a4b-it:free').trim();
  const baseUrl = (process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1').trim();

  // 1. If DEMO_MODE=true -> deterministic mock provider
  if (isDemoMode) {
    if (!activeProvider || activeProvider.id !== 'mock') {
      activeProvider = new MockAIProvider();
    }
    return activeProvider;
  }

  // 2. If OPENROUTER_API_KEY is absent or empty -> mock provider
  if (!apiKey) {
    if (!activeProvider || activeProvider.id !== 'mock') {
      activeProvider = new MockAIProvider();
    }
    return activeProvider;
  }

  // 3. Otherwise instantiate OpenRouter provider
  if (!activeProvider || activeProvider.id !== 'openrouter' || activeProvider.modelName !== modelName || activeProvider.baseUrl !== baseUrl) {
    activeProvider = new OpenRouterProvider(apiKey, modelName, baseUrl);
  }

  return activeProvider;
}

export function isLiveAIActive() {
  const isDemoMode = process.env.DEMO_MODE === 'true';
  if (isDemoMode) return false;
  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
  return Boolean(apiKey);
}
