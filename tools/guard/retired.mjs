// Retired-system guard (20 Dec 2026). TUM: "หาทางป้องกันไม่ให้ไปทำงานผิดพลาด แก้งานระบบเก่าที่ไม่ได้ใช้แล้ว แบบนี้อีก".
// Why: PR 232 "fixed" the card fight (?hoard=0) that players no longer see, because tools/layout/check.mjs still opened it.
// This guard fails when:
//   1. a check/test tool opens a retired screen (?hoard=0, or the card-fight scene helpers toFight/mockFight/toReward/toDefeat)
//      (the card-fight helpers no longer exist; measure Star Hoard with toExplore/startHoardFight/winHoardFight);
//   2. the branch adds back a file in RETIRED (deleted card-fight code/tools) and no commit message on the branch says
//      "retired-ok: <reason>". Write retired-ok only when TUM asked for that change.
// Usage: node tools/guard/retired.mjs [base]   (base defaults to origin/main; CI passes the PR base)
// Keep this list and AGENTS.md "Current game vs retired" in step.
import fs from 'node:fs';import path from 'node:path';import {execSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
// The card fight was removed from the game on 20 Dec 2026 (TUM: back it up somewhere separate, then take it out).
// Backup: branch archive/card-fight (main at v20261220a, the last build that still had ?hoard=0). Restore = read it there.
// These paths were deleted with it. Adding any of them back needs "retired-ok: <reason>" in a commit message (only when TUM asks).
export const RETIRED=['js/qte.js','js/src/05-mult.js','js/src/37-swap-od.js','js/src/38-ult-sfx.js','js/src/38b-reload-sfx.js',
 'js/src/39f-hud3.js','js/src/39g-wild-tap.js','js/src/39j-wild-aim.js','js/src/39n-hud4.js','js/src/39o-parry-energy.js',
 'js/src/39p-unlock.js','js/src/39q-turn-sum.js','js/src/39r-mult.js','css/hud4.css','css/parry-v2.css',
 'tools/playtest/bot.mjs','tools/playtest/hit-cue-audit.mjs','tools/playtest/beat-audit.mjs','tools/perf/budget.mjs','tools/layout/mock-compare.mjs'];
const LEGACY_TOOLS=['tools/guard/retired.mjs'];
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
for(const f of files){if(RETIRED.includes(f)&&fs.existsSync(path.join(ROOT,f))&&!ok)err.push(`${f} is deleted card-fight code (players never run it; archived on branch archive/card-fight). Fix the Star Hoard screen instead, or if TUM asked to bring it back add "retired-ok: <reason>" to a commit message.`)}
warn.forEach(w=>console.log('note: '+w));
if(err.length){console.error('Retired-system guard FAILED:\n - '+err.join('\n - ')+'\nSee AGENTS.md "Current game vs retired".');process.exit(1)}
console.log(`retired guard OK (${files.length} changed files checked${ok?', retired-ok given':''})`);
