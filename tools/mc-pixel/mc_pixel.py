# No.37 pixel sprite for the dodge QTE. Each layer is drawn whole (also where other layers cover it) so it can be rigged.
# python3 tools/mc-pixel/mc_pixel.py [preview.png]  -> prints the JS MC_L literal
import sys, json
W, H = 20, 26
PAL = dict(K='#0b0d14', H='#2c4448', h='#4b6e72', L='#8fb5b0', S='#ecdcd4', s='#bda5a3', I='#7fb0b8', W='#ffffff',
           Y='#6ff4ff', C='#1c1f28', c='#46506a', B='#272b35', R='#7e2232', G='#59606e', g='#b4bdcb', P='#121419',
           p='#454b58', M='#b08c8a', E='#9ff4ff', e='#2bb7da', V='#a46bff', v='#e6d0ff')
def rows(d):
    g = ['.' * W] * H
    for r, s in d.items():
        assert len(s) == W, (r, s, len(s)); g[r] = s
    return g
mid = "...cCCcCCCCCCcCCc..."
LAYERS = [
 ('coat', rows({11: ".....cCCC..CCCc.....", 12: "....cCCCCCCCCCCc....", **{r: mid for r in range(13, 22)},
               22: "..cCCCcCCCCCCcCCCc..", 23: "..CC.CCC....CCC.CC..", 24: "..C...C......C...C.."})),
 ('legs', rows({18: ".......RBBBBR.......", 19: ".......RB..BR.......", 20: ".......RB..BR.......", 21: ".......RB..BR.......",
               22: "......pPP..PPp......", 23: "......PpP..PpP......", 24: "......PPP..PPP......", 25: ".....PPPP..PPPP....."})),
 ('torso', rows({12: ".......BBBBBB.......", 13: ".......BBGBBB.......", 14: ".......GGgGGG.......", 15: ".......RBGBBR.......",
                16: ".......RBGBBR.......", 17: ".......GGggGG......."})),
 ('armB', rows({13: "...cC...............", 14: "...cC...............", 15: "...cC...............", 16: "...cC...............",
               17: "...cC...............", 18: "...cC..............."})),
 ('handB', rows({19: "...SS..............."})),
 ('watch', rows({19: "..v.................", 20: ".vVV................", 21: "..v................."})),
 ('armU', rows({13: "...............Cc...", 14: "...............Cc...", 15: "...............Cc..."})),
 ('armL', rows({16: "...............Cc...", 17: "...............Cc..."})),
 ('sword', rows({5: ".................W..", **{r: ".................Ee." for r in range(6, 17)}, 17: "................ggg.", 18: ".................p..", 19: ".................p.."})),
 ('hand', rows({18: "...............SSS.."})),
 ('head', rows({3: "......SSSSSSSS......", **{r: ".....SSSSSSSSSS....." for r in range(4, 9)}, 9: ".....sSSSSSSSSs.....",
               10: "......sSSSSSSs......", 11: "........SSSS........", 12: "........ssss........"})),
 ('hair', rows({0: "........K..K........", 1: "......KKhKKhK.K.....", 2: "....KKhhhhhhhKhK....", 3: "...KhhhLLhhhhhhK....",
               4: "..KhhhLLhhhhhLhhhK..", 5: "..KhhYYhhhhhhhhhhK..", 6: "..KhHh.h..h..hHhK...", 7: "..KhH..........HhK..",
               8: "..KhH..........HhK..", 9: "...KH..........HK...", 10: "....H..........H...."})),
 ('braid', rows({11: "....hH..............", 12: "....LH..............", 13: "....HL..............", 14: "....LH..............",
                15: "....HL..............", 16: "....YY..............", 17: "....hL..............", 18: ".....h.............."})),
 ('eyes', rows({7: "......KK....KK......", 8: "......IW....IW......"})),
 ('mouth', rows({10: "..........M........."})),
 ('scar', rows({9: ".............Y......", 10: "............Y.......", 11: "...........Y........", 12: "...........Y........"})),
]
def runs(g):
    out = []
    for y, s in enumerate(g):
        x = 0
        while x < W:
            ch = s[x]
            if ch == '.': x += 1; continue
            x2 = x
            while x2 < W and s[x2] == ch: x2 += 1
            out.append([PAL[ch], x, y, x2 - x]); x = x2
    return out
js = [[n, runs(g)] for n, g in LAYERS]
print('const MC_W=%d,MC_H=%d,MC_L=%s;' % (W, H, json.dumps(js, separators=(',', ':'))))
if len(sys.argv) > 1:
    from PIL import Image
    k = 16; im = Image.new('RGB', (W * k * 3 + 40, H * k), '#5a1020')
    from PIL import ImageDraw
    for bgi, bg in enumerate(['#5a1020', '#20242c', '#dfe6ee']):
        ImageDraw.Draw(im).rectangle([bgi * (W * k + 20), 0, bgi * (W * k + 20) + W * k, H * k], fill=bg)
        for n, g in LAYERS:
            for y, s in enumerate(g):
                for x, ch in enumerate(s):
                    if ch != '.':
                        for yy in range(k):
                            for xx in range(k): im.putpixel((bgi * (W * k + 20) + x * k + xx, y * k + yy), tuple(int(PAL[ch][i:i+2], 16) for i in (1, 3, 5)))
    im.save(sys.argv[1])
