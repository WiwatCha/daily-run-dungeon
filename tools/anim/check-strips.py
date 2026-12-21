#!/usr/bin/env python3
"""Pre-push guard for the battle animation strips (TUM 19 Dec: round-1 Tempest showed in a fight again).

Fails when, in any anim.json folder (art/foes/anim/<id>/, art/heroes/anim/<id>/, art/heroes/c37_anim/):
- a strip's content does not match its hash in anim.json (a[<anim>].h): the strip was replaced but
  tools/anim/mobile-strips.py was not run, so phones would keep the old m/ copy and caches the old URL;
- a strip listed in anim.json is missing, or its phone copy m/<anim>.webp is missing;
- a known-bad strip comes back (BAD below: sha1 of files that TUM rejected), e.g. by copying an old Gemini output.
Fix: python3 tools/anim/mobile-strips.py, then commit the strips, m/ and anim.json together.
"""
import glob, hashlib, json, os, sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SKIP = {'ultimate_cutin'}
# rejected art (full sha1 of the file bytes) -> why
BAD = {
    'dbd9b5709734e383212865e5f0612dc527d0212c': 'Tempest round 1 beam (crooked head, PR 111), replaced by PR 138',
    '478b995280e8f99879f057952b930a8cfdf55676': 'Tempest round 1 cast_eater_orb (crooked head, PR 111), replaced by PR 138',
    '8b85c0dfed9c53944c346831380c6ed51e4ffa7a': 'Tempest round 1 dazed (crooked head, PR 111), replaced by PR 138',
    '76c73fbc1b27bc9dbccb0bd0da33d1fc1b993f3e': 'Tempest round 1 defeat (crooked head, PR 111), replaced by PR 138',
    '47972fb6e81edea0409565eb71e6ff2e19cbed49': 'Tempest round 1 hurt (crooked head, PR 111), replaced by PR 138',
    '7d427461547489b7a4cadfd09e8c9dd653e2bbcb': 'Tempest round 1 idle (crooked head, PR 111), replaced by PR 138',
    '314f10411ea90c6c653478bac7f1110afc51304d': 'Tempest round 1 lunge_slash (crooked head, PR 111), replaced by PR 138',
    '97831c645cede472938f18f360a36ef4a79a8e46': 'Tempest round 1 phase2_transform (crooked head, PR 111), replaced by PR 138',
    '81baee8725f1abcaf4fe97ff02c484cb6be2cdd5': 'Tempest round 1 shield (crooked head, PR 111), replaced by PR 138',
    'a682c3343e3ae58f8799f9416440e9a07e5d4797': 'Tempest round 1 shoot_missile (crooked head, PR 111), replaced by PR 138',
    'cab8ea3b744c236a7ceed3be93a7a4ca3494ba0b': 'Tempest round 1 shoot_needle (crooked head, PR 111), replaced by PR 138',
    '55d2e1bd3d519a4438b294da5a9aaf79643fbb95': 'Tempest round 1 shoot_nova_shell (crooked head, PR 111), replaced by PR 138',
    '6cb08bd4da759df6ed1781ff93bcfecf92966700': 'Tempest round 1 shoot_spread (crooked head, PR 111), replaced by PR 138',
    'f4a71ddae87badf512725ed4ea8c42fd8e3688ba': 'Tempest round 2 dazed (redraw ordered 15 Dec), replaced by v4 21 Dec',
    '68b948e45917bfda464c8946a935397e4864fa60': 'Tempest round 1 ultimate_cutin (crooked head, PR 111), replaced by PR 138',
    '6c1a228dbcbcd40108fcb5a50e921bbd1b16aa4c': 'Tempest round 1 phone beam (PR 131), replaced by PR 138',
    '3caaee61c5b38ad85624619ea0cf05cc42facba7': 'Tempest round 1 phone cast_eater_orb (PR 131), replaced by PR 138',
    'edab0cc559ac101be7f3cff9b44d557918ac3747': 'Tempest round 1 phone dazed (PR 131), replaced by PR 138',
    '0e4b7ae1984b3c9d22eb32a031c44ca040a8106d': 'Tempest round 1 phone defeat (PR 131), replaced by PR 138',
    '0295cc633274722096cc8d15825829c0ce9f3e95': 'Tempest round 1 phone hurt (PR 131), replaced by PR 138',
    '2c0578ecfa4fe87d29a219a13eb47e53caa35f6d': 'Tempest round 1 phone idle (PR 131), replaced by PR 138',
    'd83c86400a85f067131ba687ea796110c80ec03a': 'Tempest round 1 phone lunge_slash (PR 131), replaced by PR 138',
    '20c61cbe3912a8171d0e72593bf1508989a4f4f2': 'Tempest round 1 phone phase2_transform (PR 131), replaced by PR 138',
    'a26e8a2b12325633e7a7c0c7dc43785417e630c6': 'Tempest round 1 phone shield (PR 131), replaced by PR 138',
    '22a3d92c6b031572c6d69edf9bfac5b18cdbab24': 'Tempest round 1 phone shoot_missile (PR 131), replaced by PR 138',
    '49a9cd6bed15ced3fd860a9b5b348df0eb58c38a': 'Tempest round 1 phone shoot_needle (PR 131), replaced by PR 138',
    '58705b50bad293a7232ef03d02334f10a60aaca8': 'Tempest round 1 phone shoot_nova_shell (PR 131), replaced by PR 138',
    'eb2b11de60b6974d64274b582bc93163bdab7ffd': 'Tempest round 1 phone shoot_spread (PR 131), replaced by PR 138',
}
bad = []
for j in sorted(glob.glob(f'{ROOT}/art/foes/anim/*/anim.json') + glob.glob(f'{ROOT}/art/heroes/anim/*/anim.json') + glob.glob(f'{ROOT}/art/heroes/c37_anim/anim.json')):
    d = os.path.dirname(j); rel = os.path.relpath(d, ROOT)
    for n, sp in json.load(open(j))['a'].items():
        src = f'{d}/{n}.webp'
        if not os.path.exists(src):
            bad.append(f'{rel}: {n}.webp listed in anim.json but missing'); continue
        b = open(src, 'rb').read(); full = hashlib.sha1(b).hexdigest()
        if full in BAD:
            bad.append(f'{rel}/{n}.webp is rejected art: {BAD[full]}')
        if sp.get('h') != full[:10]:
            bad.append(f'{rel}/{n}.webp changed but anim.json hash is {sp.get("h")!r} (now {full[:10]})')
        if n not in SKIP and not os.path.exists(f'{d}/m/{n}.webp'):
            bad.append(f'{rel}/m/{n}.webp missing (phone copy)')
        elif n not in SKIP and hashlib.sha1(open(f'{d}/m/{n}.webp', 'rb').read()).hexdigest() in BAD:
            bad.append(f'{rel}/m/{n}.webp is rejected art')
if bad:
    print('Animation strip check FAILED:\n  ' + '\n  '.join(bad[:40]) + ('\n  ...' if len(bad) > 40 else ''))
    print('Fix: python3 tools/anim/mobile-strips.py  (then commit strips + m/ + anim.json together)')
    sys.exit(1)
print('animation strips OK')
