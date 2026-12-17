// Handles the contact form. Everything else on the site is a static file.
// CONTACT_TO (where messages go) is a secret in the Cloudflare dashboard. Never write it in this public repo.
interface Message { to: string; from: { email: string; name: string }; replyTo: { email: string; name: string }; subject: string; text: string }
export interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  EMAIL?: { send: (message: Message) => Promise<unknown> };
  LIMIT?: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
  CONTACT_TO?: string;
}

const FROM = { email: 'contact@gointocybersecurity.com', name: 'Go Into Cybersecurity' };
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/;
const json = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const text = (value: unknown) => (typeof value === 'string' ? value : '');
const line = (value: unknown, max: number) => text(value).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

async function contact(request: Request, env: Env): Promise<Response> {
  if (request.method === 'GET') return json(200, { ready: Boolean(env.CONTACT_TO && env.EMAIL) });
  if (request.method !== 'POST') return json(405, { error: 'method' });
  if (request.headers.get('origin') !== new URL(request.url).origin) return json(403, { error: 'origin' });
  if (Number(request.headers.get('content-length') ?? 0) > 20000) return json(413, { error: 'size' });

  let data: unknown;
  try { data = await request.json(); } catch { return json(400, { error: 'format' }); }
  if (!isRecord(data)) return json(400, { error: 'format' });
  const name = line(data['name'], 100);
  const email = line(data['email'], 200);
  const topic = line(data['topic'], 80);
  const message = text(data['message']).trim().slice(0, 5000);

  // Bots fill the hidden field or submit within two seconds. Tell them it worked and send nothing.
  if (data['website'] || !(Number(data['seconds']) >= 2)) return json(200, { ok: true });
  if (!name || message.length < 10 || !EMAIL.test(email)) return json(400, { error: 'fields' });

  if (env.LIMIT) {
    const { success } = await env.LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'none' });
    if (!success) return json(429, { error: 'limit' });
  }
  if (!env.CONTACT_TO || !env.EMAIL) return json(503, { error: 'setup' });

  try {
    await env.EMAIL.send({
      to: env.CONTACT_TO, from: FROM, replyTo: { email, name },
      subject: `[Go Into Cybersecurity] ${topic || 'Message'} from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nAbout: ${topic}\n\n${message}\n\n--\nSent from the contact form at gointocybersecurity.com. Reply to this email to answer them.`,
    });
  } catch (error) {
    console.error('contact form send failed', error instanceof Error ? error.message : error);
    return json(502, { error: 'send' });
  }
  return json(200, { ok: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return new URL(request.url).pathname.replace(/\/$/, '') === '/api/contact' ? contact(request, env) : env.ASSETS.fetch(request);
  },
};
