// צילום כל עמוד שנבנה ברוחב הסריקה — לבדיקה מול הסריקה (check.py). node shot.js <html> <out-dir> '[["key",רוחב],...]'
const {chromium}=require('playwright');
(async()=>{const [html,dir,list]=process.argv.slice(2);const b=await chromium.launch();
for(const [id,cw] of JSON.parse(list)){const p=await b.newPage({viewport:{width:900,height:2400},deviceScaleFactor:+(process.env.TZ_SS||1)});
await p.goto('file://'+html+'?fixw='+cw+'#'+encodeURIComponent(id));
await p.addStyleTag({content:'.wrap{display:block!important}.head,.more{display:none}.band{max-width:none}'});
await p.setViewportSize({width:cw+140,height:2400});await p.waitForTimeout(1500);
const o=await p.evaluate(()=>{const r=document.getElementById('daf').getBoundingClientRect();return [r.left,r.top,r.height]});
await p.screenshot({path:dir+'/ren_'+id+'.png',clip:{x:o[0],y:o[1],width:cw,height:o[2]}});
// מקום כל מילה בעמוד המצויר — לסימון הקטעים (app.py): השורה, והמלבן של כל מילה, יחסית לדף
const wd=await p.evaluate(()=>{const R=document.getElementById('daf').getBoundingClientRect();const f=r=>[r.left-R.left,r.top-R.top,r.right-R.left,r.bottom-R.top];
return [...document.querySelectorAll('#daf .ln')].map(e=>({k:e.className.replace(/.*\bk([grt])\b.*/,'$1'),box:f(e.getBoundingClientRect()),w:[...e.querySelectorAll('i')].map(i=>f(i.getBoundingClientRect()))}))});
require('fs').writeFileSync(dir+'/ren_'+id+'.words.json',JSON.stringify(wd));await p.close()}
await b.close()})();
