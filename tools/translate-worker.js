// Pośrednik tłumaczeń dla BotHanzi (Cloudflare Worker). Trzyma klucz DeepL w sekretach Cloudflare,
// więc klucza nie ma ani w repozytorium, ani w aplikacji. Instrukcja: docs/TLUMACZ.md.
//
// Zmienne w Cloudflare (Settings → Variables and Secrets):
//   DEEPL_KEY        (Secret) klucz DeepL API; darmowy kończy się na ":fx"
//   ROOM_CODE        (Secret) kod parowania z aplikacji (Ustawienia → Synchronizacja), myślniki nie mają znaczenia
//   ALLOWED_ORIGINS  (Text)   adres aplikacji, np. https://asikubstudio.github.io (kilka: po przecinku)
//
// Zapytanie: POST { text: "zdanie", to: "ZH" | "PL" } z nagłówkiem X-Room: <kod parowania>.
// Odpowiedź:  { text: "tłumaczenie" } albo { error: "..." }.

const norm = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const MAX_CHARS = 500;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : allowed[0] || 'null',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Room',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: okOrigin ? 204 : 403, headers: cors });
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    if (!okOrigin) return json({ error: 'origin' }, 403);
    if (!env.ROOM_CODE || norm(req.headers.get('X-Room')) !== norm(env.ROOM_CODE)) return json({ error: 'room' }, 403);
    if (!env.DEEPL_KEY) return json({ error: 'config' }, 500);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'json' }, 400); }
    const text = String(body?.text || '').trim().slice(0, MAX_CHARS);
    if (!text) return json({ error: 'empty' }, 400);
    const toPl = String(body?.to || 'ZH').toUpperCase() === 'PL';

    const host = env.DEEPL_KEY.trim().endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
    let r;
    try {
      r = await fetch(`https://${host}/v2/translate`, {
        method: 'POST',
        headers: { Authorization: `DeepL-Auth-Key ${env.DEEPL_KEY.trim()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: [text], source_lang: toPl ? 'ZH' : 'PL', target_lang: toPl ? 'PL' : 'ZH-HANS' }),
      });
    } catch {
      return json({ error: 'network' }, 502);
    }
    if (r.status === 456) return json({ error: 'quota' }, 429); // wyczerpany miesięczny limit znaków
    if (!r.ok) return json({ error: 'deepl', status: r.status }, 502);
    const d = await r.json();
    return json({ text: d?.translations?.[0]?.text || '' });
  },
};
