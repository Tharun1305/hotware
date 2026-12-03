import { BaseAdapter } from '../BaseAdapter';
import { ProviderDomain } from '../types';

export class GeminiAIAdapter extends BaseAdapter {
  readonly domain: ProviderDomain = 'gemini_ai';
  readonly providerId = 'google-gemini-api';
  readonly providerName = 'Google Gemini Generative AI';
  readonly requiresApiKey = true;
  readonly sourceAttribution = 'Google Gemini 1.5 & Flash Models via Generative Language API';

  protected isApiKeyConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
  }

  protected async pingProvider(): Promise<boolean> {
    const key = process.env.GEMINI_API_KEY?.trim();
    if (!key) return false;

    // Fast probe to models list
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}&pageSize=1`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    return res.ok;
  }
}
