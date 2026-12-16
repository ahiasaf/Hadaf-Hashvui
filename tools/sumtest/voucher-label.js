/* Original voucher wording, through the real text layering and list renderer. */
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=resolve(__dirname,'..','..');
const ctx={document:{addEventListener(){}},addEventListener(){}};
ctx.window=ctx;
vm.createContext(ctx);
for (const f of ['data.js','textedit.js','sum.js']) vm.runInContext(readFileSync(resolve(root,f),'utf8'),ctx,{filename:f});
let n=0;
function ck(v,w){ assert.ok(v,w); console.log('ok '+w); n++; }
const k='ui.sumVdGot', stale={[k]:'קיבל פרס'}, custom={[k]:'מסומן שנמסר'};
const set=s=>ctx.TX.layer(...s);
ctx.SUMX.L=[['S-A','אלמוני', 'demo','ט 1',4],['S-B','פלוני','demo','ט 1',4]];
ctx.SUMX.V={'S-A':true};
const label=()=>ctx.sumListHtml().match(/<em class="sx-vdl">(.*?)<\/em>/g)||[];
ck(ctx.UI.sumVdGot==='קיבל שובר','the default wording is restored');
set([stale,{}]); ck(ctx.UI.sumVdGot==='קיבל שובר','cached published obsolete wording cannot restore itself');
set([{},stale]); ck(ctx.UI.sumVdGot==='קיבל שובר','obsolete local draft cannot restore itself');
set([custom,stale]); ck(ctx.UI.sumVdGot===custom[k],'a custom published wording still takes effect');
set([stale,custom]); ck(ctx.UI.sumVdGot===custom[k],'a custom draft still takes effect');
set([stale,stale]); ck(label().length===1&&label()[0].includes('קיבל שובר'),'the real list labels only the voucher-marked synthetic row');
ck(ctx.sumPool().length===2&&ctx.SUMX.V['S-A']&&!ctx.SUMX.V['S-B'],'display wording leaves voucher flags and eligible pool intact');
console.log('OK '+n);
