// The only server code of the web version. The game itself is plain files, which Cloudflare sends without coming here.
import { progress } from './progress.js';
export default { fetch: (q, env) => new URL(q.url).pathname === '/api/progress' ? progress(q, env) : new Response('Not found', { status: 404 }) };
