/* /api/chal ב-Cloudflare Pages — אותו קוד כמו ב-Vercel (api/chal.js), דרך cf/adapt.js */
import h from '../../api/chal.js';
import { wrap } from '../../cf/adapt.js';
export var onRequest = wrap(h);
