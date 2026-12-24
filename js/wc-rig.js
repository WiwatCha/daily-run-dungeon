/* Wind Cutter (planet 2 sub-boss): one set of painted parts for the fight (2D canvas) and the planet map (3D planes).
   Atlas art/foes/wind_cutter/rig.webp, made by tools/wc/pack.py. Part = [atlas x, y, w, h, place x, y] in the painting's pixels (1092 square, middle x 546).
   Only the left side is stored, the right side is the same part mirrored. Wings: 0 upper left, 1 lower left, 2 upper right, 3 lower right.
   u/l = upper/lower wing: 0 1 2 the three blades (turn round the hub H), b strut + cap, h the fan disc (spins). The whole wing turns round its joint J. au/af = upper arm / forearm. */
window.WCRIG=(()=>{const D=/*TABLE*/{"w":1024,"h":1126,"p":{"body":[0,0,419,829,337,221],"af":[423,0,96,251,338,440],"l1":[523,0,200,226,118,551],"ub":[727,0,197,214,309,160],"u0":[0,833,293,195,60,52],"l2":[297,833,101,193,244,562],"l0":[402,833,249,157,51,531],"au":[655,833,74,133,398,348],"lb":[733,833,243,109,227,465],"u1":[0,1032,273,94,64,185],"lh":[277,1032,85,85,283,493],"uh":[366,1032,84,84,322,217],"u2":[454,1032,239,67,126,268]}}/*END*/,R=Math.PI/180;
 return{D,src:'art/foes/wind_cutter/rig.webp',MX:546,CY:430,
  J:{u:[485,351],l:[454,488]},H:{u:[364,259],l:[325.5,535.5]},F:{u:[-17*R,0,24*R],l:[-20*R,0,21*R]},SH:[441,384],EL:[411,476],
  /* turn of blade b when the fan is open by o: 0 = shut like one blade, 1 = as painted, 1.5 = spread wide */
  fan(k,b,o){return this.F[k][b]*(1-o)}}})();
