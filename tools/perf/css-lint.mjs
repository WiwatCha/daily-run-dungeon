// CSS performance lint (plan step 2, TUM 12 Dec: "fix the heat for good, so it never comes back").
// Counts @keyframes that animate properties the GPU cannot animate on its own (filter, box-shadow, text-shadow, width, height,
// top/left/right/bottom, margin, padding, background*, stroke-dashoffset...). Each of those repaints or re-lays out every frame
// while it runs, which is what keeps a phone hot. Only transform and opacity are free.
// The count may never go UP: tools/perf/css-lint.json holds the allowed number per file (a ratchet). Fix one, then run
//   node tools/perf/css-lint.mjs --update     to lower the allowance.
//   node tools/perf/css-lint.mjs --list       to print every offending keyframes block.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),A=process.argv.slice(2),LIM=path.join(ROOT,'tools/perf/css-lint.json');
const files=['index.html',...fs.readdirSync(path.join(ROOT,'css')).filter(f=>f.endsWith('.css')&&f!=='battle-hud.css').map(f=>'css/'+f)];
const BAD=/(^|[;{\s])(filter|backdrop-filter|box-shadow|text-shadow|width|height|top|left|right|bottom|margin[a-z-]*|padding[a-z-]*|background[a-z-]*|stroke-dashoffset|border[a-z-]*|font-size|letter-spacing|clip-path|inset)\s*:/;
const kfs=src=>{const out=[];const re=/@keyframes\s+([\w-]+)\s*\{/g;let m;while((m=re.exec(src))){let i=re.lastIndex,d=1;while(i<src.length&&d){if(src[i]==='{')d++;else if(src[i]==='}')d--;i++}out.push({name:m[1],body:src.slice(re.lastIndex,i-1)})}return out};
const now={},list=[];
for(const f of files){const src=fs.readFileSync(path.join(ROOT,f),'utf8');const bad=kfs(src).filter(k=>BAD.test(k.body));now[f]=bad.length;for(const k of bad)list.push(`${f}: @keyframes ${k.name} -> ${(k.body.match(BAD)||[])[2]}`)}
if(A.includes('--list'))console.log(list.join('\n'));
if(A.includes('--update')||!fs.existsSync(LIM)){fs.writeFileSync(LIM,JSON.stringify(now,null,1)+'\n');console.log('css-lint: allowance written',JSON.stringify(now));process.exit(0)}
const lim=JSON.parse(fs.readFileSync(LIM,'utf8'));let bad=0;
for(const f of files){const a=lim[f]??0;if(now[f]>a){bad++;console.error(`css-lint: ${f} has ${now[f]} paint/layout keyframes (allowed ${a}). Animate transform/opacity instead, or see --list.`)}}
const tot=Object.values(now).reduce((a,b)=>a+b,0),tl=Object.values(lim).reduce((a,b)=>a+b,0);
console.log(`css-lint: ${tot} paint/layout keyframes (allowance ${tl})${tot<tl?' · lower it with --update':''}`);process.exit(bad?1:0);
