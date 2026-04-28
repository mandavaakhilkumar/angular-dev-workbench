import { Injectable, signal } from '@angular/core';

const API_URL = '/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

@Injectable({ providedIn: 'root' })
export class ClaudeService {
  readonly apiKey = signal<string>(localStorage.getItem('adw_api_key') ?? '');

  setApiKey(key: string): void {
    localStorage.setItem('adw_api_key', key);
    this.apiKey.set(key);
  }

  async *stream(systemPrompt: string, userMessage: string): AsyncGenerator<string> {
    const key = this.apiKey();
    if (!key) throw new Error('No API key — click "API Key" in the header to add yours.');

    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4096,
        stream: true,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
      throw new Error(err?.error?.message ?? `HTTP ${res.status}`);
    }

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        for (const line of decoder.decode(value, { stream: true }).split('\n')) {
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6).trim();
          if (!raw || raw === '[DONE]') continue;
          try {
            const evt = JSON.parse(raw) as { choices?: { delta?: { content?: string } }[] };
            const text = evt.choices?.[0]?.delta?.content;
            if (text) yield text;
          } catch { /* skip malformed SSE chunk */ }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}
