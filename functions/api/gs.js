/* /api/gs ב-Cloudflare Pages — אותו קוד כמו ב-Vercel (api/gs.js), דרך cf/adapt.js */
import h from '../../api/gs.js';
import { wrap } from '../../cf/adapt.js';
export var onRequest = wrap(h);
