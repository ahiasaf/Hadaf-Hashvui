/* /api/erev ב-Cloudflare Pages — אותו קוד כמו ב-Vercel (api/erev.js), דרך cf/adapt.js */
import h from '../../api/erev.js';
import { wrap } from '../../cf/adapt.js';
export var onRequest = wrap(h);
