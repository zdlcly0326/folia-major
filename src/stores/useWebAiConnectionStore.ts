// Web build AI connection: stored in this browser, sent with each request to our own worker routes.
export interface WebAiConnection { apiUrl: string; apiKey: string; model: string; temperature: string; providerPreset: string; }
const KEY = 'folia-web-ai-connection';
export const readWebAiConnection = (): WebAiConnection | null => {
  try { const raw = localStorage.getItem(KEY); if (!raw) return null; const p = JSON.parse(raw);
    if (!p?.apiKey) return null;
    return { apiUrl: p.apiUrl||'', apiKey: p.apiKey, model: p.model||'', temperature: p.temperature||'0.7', providerPreset: p.providerPreset||'' };
  } catch { return null; }
};
export const saveWebAiConnection = (c: WebAiConnection) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} };
export const clearWebAiConnection = () => { try { localStorage.removeItem(KEY); } catch {} };
