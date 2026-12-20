// Retired-system guard (20 Dec 2026). TUM: "หาทางป้องกันไม่ให้ไปทำงานผิดพลาด แก้งานระบบเก่าที่ไม่ได้ใช้แล้ว แบบนี้อีก".
// Why: PR 232 "fixed" the card fight (?hoard=0) that players no longer see, because tools/layout/check.mjs still opened it.
// This guard fails when:
//   1. a check/test tool opens a retired screen (?hoard=0, or the card-fight scene helpers toFight/mockFight/toReward/toDefeat)
//      outside the LEGACY_TOOLS list below (those are known old tools; do not add to the list, move them to Star Hoard instead);
//   2. the branch changes a file in RETIRED (card-fight-only code) and no commit message on the branch says "retired-ok: <reason>".
//      Write retired-ok only when TUM asked for that change (e.g. deleting the old code).
// Usage: node tools/guard/retired.mjs [base]   (base defaults to origin/main; CI passes the PR base)
// Keep this list and AGENTS.md "Current game vs retired" in step.
import fs from 'node:fs';import path from 'node:path';import {execSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
// Card fight only: no function in these files runs in a Star Hoard run (Chrome coverage, 20 Dec: explore, fights, crew, rest, boss, menus).
export const RETIRED=['js/src/05-mult.js','js/src/35-link-core.js','js/src/38-ult-sfx.js','js/src/39g-wild-tap.js',
 'js/src/39h-builds.js','js/src/39n-hud4.js','js/src/39o-parry-energy.js','js/src/39q-turn-sum.js','js/src/39r-mult.js'];
// Mixed files: mostly card fight, but some functions are still live (e.g. bark/barkShow in 30-combat-live.js show after a fight).
// A change here is allowed, but say in the commit which Star Hoard screen it is for.
export const MIXED=['js/src/30-combat-live.js','js/src/10-combat-rules.js','js/src/36-zodiac-ui.js','js/src/37-swap-od.js','js/src/39c-foe-variety.js','js/src/39e-fight-clarity.js','js/src/39g-fight-v2.js'/* v2Callout is live */];
const LEGACY_TOOLS=['tools/layout/scenes.mjs','tools/layout/mock-compare.mjs','tools/layout/aaa-shots.mjs','tools/perf/budget.mjs','tools/playtest/beat-audit.mjs','tools/playtest/hit-cue-audit.mjs','tools/guard/retired.mjs'];
const err=[],warn=[];
// 1. tools must not open retired screens
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.name==='node_modules'||e.name==='out'?[]:e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
for(const f of walk(path.join(ROOT,'tools')).filter(f=>/\.(mjs|js|cjs|sh|py)$/.test(f)||path.basename(f)==='pre-push')){const rel=path.relative(ROOT,f).split(path.sep).join('/');if(LEGACY_TOOLS.includes(rel))continue;
 const s=fs.readFileSync(f,'utf8');if(/hoard=0/.test(s))err.push(`${rel} opens ?hoard=0 (retired card fight). Measure the Star Hoard screens instead (tools/layout/scenes.mjs toExplore/startHoardFight).`);
 if(/\b(toFight|mockFight|toReward|toDefeat)\b/.test(s))err.push(`${rel} uses a card-fight scene helper (toFight/mockFight/toReward/toDefeat). Use toExplore/startHoardFight/winHoardFight.`)}
// 2. changes to retired files need "retired-ok:"
const base=process.argv[2]||'origin/main';let files=[],msgs='';
try{const mb=execSync(`git merge-base ${base} HEAD`,{cwd:ROOT}).toString().trim();files=execSync(`git diff --name-only ${mb} HEAD`,{cwd:ROOT}).toString().split('\n').filter(Boolean);msgs=execSync(`git log --format=%B ${mb}..HEAD`,{cwd:ROOT}).toString()}catch(e){warn.push(`could not diff against ${base} (${e.message.split('\n')[0]}); only the tools scan ran`)}
const ok=/retired-ok:/i.test(msgs);
for(const f of files){if(RETIRED.includes(f)&&!ok)err.push(`${f} is retired card-fight code (players never run it). Fix the Star Hoard screen instead, or if TUM asked for this change add "retired-ok: <reason>" to a commit message.`);
 if(MIXED.includes(f))warn.push(`${f} is mostly retired card-fight code: make sure the changed lines run in Star Hoard (play the default build, no ?hoard=0).`)}
warn.forEach(w=>console.log('note: '+w));
if(err.length){console.error('Retired-system guard FAILED:\n - '+err.join('\n - ')+'\nSee AGENTS.md "Current game vs retired".');process.exit(1)}
console.log(`retired guard OK (${files.length} changed files checked${ok?', retired-ok given':''})`);
