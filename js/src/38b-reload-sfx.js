/* v85: a card that gives gun ammo (today: attack cards, +3 and +1 with Tempest) plays TUM's PISTOL RELOAD.
   Kept in its own file so it does not touch playCard's line in 30-combat-live.js. */
SMPL.push('reload');
SFX.reload=()=>{if(!smp('reload',.9)){noise(.04,.18);tone(1800,.04,'square',.05,900);noise(.05,.2,.14);tone(420,.08,'square',.06,null,.14)}};/* synth click-clack until the sample loads */
{const _play=playCard;playCard=function(idx){const a0=GUN.ammo,pr=_play(idx);/* ammo is added in playCard's sync part, before its first await */if(GUN.ammo>a0&&!window.__auto)SFX.reload();return pr}}
