/* /api/pts ב-Cloudflare Pages — אותו קוד כמו ב-Vercel (api/pts.js), דרך cf/adapt.js */
import h from '../../api/pts.js';
import { wrap } from '../../cf/adapt.js';
export var onRequest = wrap(h);
