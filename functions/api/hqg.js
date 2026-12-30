/* /api/hqg ב-Cloudflare Pages — אותו קוד כמו ב-Vercel (api/hqg.js), דרך cf/adapt.js */
import h from '../../api/hqg.js';
import { wrap } from '../../cf/adapt.js';
export var onRequest = wrap(h);
