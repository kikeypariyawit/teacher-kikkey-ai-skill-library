"""Sound for มดซอมบี้ (Zombie Ant): whole-film timeline (54.5 s), no narration.

Layers, all placed from the page's events (events.json, written by core/render/events.mjs):
  ambience  Thai rainforest bed: wind, a cicada chorus that swells and pulses, a few bird calls; inside the ant (the magnifier)
            it closes down to a low-passed earth tone; near-silence before the bite (29.0–31.25).
  foley     graphite writing and ruling, waxy hatching sweeps as the soil is coloured, a dry crackle when hyphae spread,
            a wooden lens "tock" for the magnifier, tiny ant-foot ticks on the trail, the bite (a dry crack), a long soft
            stroke while the stalk grows, paper ticks as spores land.
  score     96 bpm, 4/4, a bar = 2.5 s, E minor pentatonic, original:
            hook (an mbira motif over a low drone) → the trail (pizzicato bass walks, marimba ostinato; a harp sting at
            the infection) → inside (glockenspiel bell, low clarinet, bowed vibraphone) → the climb (marimba 8ths then
            16ths, the bass climbing, louder) → silence → the bite (one low note) → the stalk (bowed vibraphone, the clarinet
            theme, harp arpeggios) → the spores (the opening motif returns; a harp sting at the next ant) → a breath →
            the plate (everything, resolved on E).
Writes out/mix.wav (48 kHz stereo) and out/instruments.txt. Run with the library's python, LIB set:
  LIB=/root/lemo-opuscar "$LIB/.venv/bin/python" mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click, whoosh

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = 54.5
D = json.load(open(os.path.join(HERE, 'events.json')))
EV = D['ev']
N = int(FILM * SR); tt = np.arange(N) / SR
rng = np.random.default_rng(17)
BEAT = 0.625; BAR = 2.5


def activity(kinds, k=0.9, smooth=0.03):
    a = np.zeros(N); pw = np.zeros(N)
    for e in EV:
        if e['type'] not in kinds: continue
        i0 = int(e['t'] * SR); i1 = min(N, int((e['t'] + max(e.get('d', 0.05), 0.03)) * SR))
        if i1 <= i0 or i0 < 0: continue
        n = i1 - i0; env = np.ones(n); r = min(n // 3, int(0.02 * SR))
        if r > 0: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    pan = np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0)
    level = 1 - np.exp(-a * k)
    return movavg(level, int(smooth * SR)), movavg(pan, int(smooth * SR))


def movavg(x, n):               # centred running mean (fast: cumulative sum instead of a long convolution)
    if n < 2: return x
    c = np.concatenate([[0.0], np.cumsum(x)]); h = n // 2
    i0 = np.clip(np.arange(len(x)) - h, 0, len(x)); i1 = np.clip(np.arange(len(x)) - h + n, 0, len(x))
    return (c[i1] - c[i0]) / n


def scratch(lo, hi, grain_hz, depth, seed):
    r = np.random.default_rng(seed)
    x = bp(r.standard_normal(N), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(N)), grain_hz, 1); g = g / (np.percentile(g, 95) + 1e-9)
    return x * ((1 - depth) + depth * g)


def wobble(rate, seed, power=1.0):
    r = np.random.default_rng(seed)
    ph = np.cumsum(rate * (1 + 2.5 * lp(r.standard_normal(N), 3, 1)) / SR) * 2 * np.pi
    return (0.5 + 0.5 * np.abs(np.sin(ph))) ** power


def pan_st(x, pan):
    th = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)], 1)


def ramp(a, b, w=0.4):          # 0 → 1 over [a-w/2, a+w/2], back to 0 over [b-w/2, b+w/2]
    up = np.clip((tt - a + w / 2) / w, 0, 1); dn = 1 - np.clip((tt - b + w / 2) / w, 0, 1)
    return up * dn


rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-12)
shot = {e['id'].split()[0]: e['t'] for e in EV if e['type'] == 'shot'}
T_IN, T_OUT = shot['S3'], shot['S4']        # inside the ant (12.5 → 21.0)
QUIET0, BITE = 29.0, next(e['t'] for e in EV if e['type'] == 'bite')

# ---------------- foley ----------------
fx = np.zeros((N, 2))
lv, pn = activity({'write'}); fx += pan_st(scratch(2000, 6500, 800, 0.9, 1) * wobble(10, 2, 1.5) * lv, pn * 0.6) * 0.15
lv, pn = activity({'line'}); fx += pan_st(scratch(1800, 5200, 500, 0.7, 3) * wobble(4, 4) * lv, pn * 0.6) * 0.12
lv, pn = activity({'color'}, k=0.7, smooth=0.08); fx += pan_st(scratch(600, 3200, 260, 0.75, 5) * wobble(7.5, 6, 2) * lv, pn * 0.7) * 0.17
lv, pn = activity({'grow'}, k=1.0, smooth=0.3); fx += pan_st(scratch(350, 1900, 120, 0.55, 7) * wobble(1.6, 8) * lv, pn * 0.5) * 0.10
lv, pn = activity({'myc'}, k=0.5, smooth=0.1)
crk = np.zeros(N); r = np.random.default_rng(9)
for i in np.nonzero(r.random(N) < 80 / SR)[0]: crk[i] = r.uniform(0.3, 1.0) * r.choice([-1, 1])
crk = hp(crk, 3500, 2)
fx += pan_st(crk * lv, pn * 0.8) * 0.2
quiet_ = np.clip((tt > 29.0) & (tt < 31.3), 0, 1)
# ant feet on the trail: tiny high ticks while the column is in frame
tick = np.zeros(N); r = np.random.default_rng(21)
for i in np.nonzero(r.random(N) < 34 / SR)[0]: tick[i] = r.uniform(0.2, 1.0)
tick = hp(tick, 5200, 2) * (1 - quiet_) * (ramp(5.6, T_IN, 1.0) + ramp(T_OUT - 0.3, QUIET0, 0.6) + 0.8 * ramp(42.5, shot['S8'] + 1.5, 1.0))
fx += np.stack([tick, np.roll(tick, 331)], 1) * 0.05
for e in EV:
    p = e.get('pan', 0) * 0.6
    if e['type'] == 'tag': add(fx, lp(click(pitch=0.35, v=1.0), 2500) * 0.15, e['t'], 1.0, p)
    if e['type'] in ('write', 'line') and e.get('d', 0) > 0.1: add(fx, hp(click(pitch=0.6 + rng.random() * 0.2, v=1.0), 1500) * 0.04, e['t'], 1.0, p)
    if e['type'] == 'pop':                                                    # the lens: a soft wooden tock + air
        add(fx, lp(click(pitch=0.22, v=1.0), 1800) * 0.35, e['t'], 1.0, p)
        add(fx, lp(whoosh(0.9, 1.0), 3000) * 0.10, e['t'] - 0.05, 1.0, 0)
    if e['type'] == 'bite':                                                   # first sound after the silence: a dry crack
        add(fx, lp(click(pitch=0.16, v=1.0), 2400) * 0.55, e['t'], 1.0, 0)
        n = int(0.06 * SR); x = hp(np.random.default_rng(4).standard_normal(n), 2500) * np.linspace(1, 0, n) ** 3
        add(fx, x * 0.12, e['t'], 1.0, 0)
    if e['type'] == 'spore': add(fx, hp(click(pitch=1.4, v=1.0), 4000) * 0.03, e['t'], 1.0, p)

# ---------------- ambience: the rainforest ----------------
wind = lp(rng.standard_normal(N), 900, 2) * (0.6 + 0.4 * lp(rng.standard_normal(N), 0.4, 1) * 30).clip(0.2, 1.4)
cic = bp(rng.standard_normal(N), 4200, 7600, 2)
pulse = 0.5 + 0.5 * np.sin(2 * np.pi * 46 * tt + 2 * np.sin(2 * np.pi * 0.3 * tt))
swell = 0.45 + 0.55 * (0.5 + 0.5 * np.sin(2 * np.pi * tt / 9.0 + 1.0)) ** 2
cic = cic * pulse * swell
birds = np.zeros(N)
for t0 in [1.2, 2.9, 6.4, 7.9, 10.6, 23.4, 26.1, 37.5, 42.2, 44.9, 48.3, 51.0]:
    n = int(0.12 * SR); x = np.arange(n) / SR
    f = 3300 + 1600 * np.sin(np.pi * x / 0.12) + rng.uniform(-400, 400)
    for k in range(3):
        s = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.05 * k)) / SR) * np.sin(np.pi * x / 0.12) ** 2
        i = int((t0 + k * 0.14) * SR)
        if 0 <= i and i + n < N: birds[i:i + n] += s * (0.8 - 0.2 * k)
forest = wind * 0.03 + cic * 0.016 + birds * 0.010
inside = ramp(T_IN, T_OUT - 0.5, 0.5)                    # J-cut: the forest is back under the magnifier-out
quiet = ramp(QUIET0, BITE + 0.2, 0.3)
close = ramp(QUIET0, shot['S8'], 0.6) * (1 - quiet)       # leaf / stalk / spores: the forest a little further away
amt = np.clip(1 - inside - 0.97 * quiet - 0.3 * close, 0, 1)
earth = lp(np.cumsum(rng.standard_normal(N)) * 0.002, 160, 2); earth -= lp(earth, 30, 1)
earth = earth / (np.abs(earth).max() + 1e-9) * 0.05 * inside
amb = forest * amt + lp(forest, 320, 2) * inside * 0.7 + earth + hp(wind, 2500) * 0.006 * quiet
amb *= np.clip(tt / 0.4, 0, 1)
fx += np.stack([amb, np.roll(amb, 613)], 1)

# ---------------- score ----------------
ev = []
def B(bar, beat=0.0): return bar * BAR + beat * BEAT
def motif(bar, v=0.42, pan=-0.15, up=0):
    for b, p in [(0, 76), (0.5, 79), (1.0, 83), (2.0, 81), (2.5, 79), (3.0, 76), (4.0, 74), (4.5, 76), (5.5, 71), (6.0, 76)]:
        ev.append((B(bar, b), 'mbira', p + up, 0.9 if b < 6 else 2.0, v + (0.04 if b in (0, 4) else 0), pan + 0.04 * (b % 2), 0.7))
# hook (0–5): the motif over a low drone
motif(0.2)
for p in (40, 47): ev.append(dict(t=0.0, inst='cellos', pitch=p, dur=5.3, vel=0.32, pan=-0.1 + 0.2 * (p == 47), attack=0.8, release=0.8))
ev.append(dict(t=0.3, inst='vibraphone_bowed', pitch=64, dur=4.6, vel=0.26, pan=0.25, release=0.8))
# the trail (5–12.5): pizzicato bass walks, marimba ostinato in 8ths
for bar, line in [(2, [40, 40, 43, 45]), (3, [47, 45, 43, 40]), (4, [40, 43, 45, 47])]:
    for i, p in enumerate(line): ev.append((B(bar, i), 'contrabass_pizz', p, 0.6, 0.48 + 0.06 * (i == 0), 0.0, 0.8))
for bar in (2, 3, 4):
    pat = [64, 71, 67, 71, 74, 71, 67, 71] if bar < 4 else [64, 71, 67, 71, 74, 71]
    for i, p in enumerate(pat): ev.append((B(bar, 0.25 + i * 0.5), 'marimba', p, 0.4, 0.26 + 0.05 * (i % 4 == 0), 0.3, 0.5))
# the infection (both ants): a harp sting, a semitone rub
for e in EV:
    if e['type'] == 'infect':
        for k, p in enumerate([71, 77, 76]): ev.append((e['t'] + k * 0.03, 'harp', p, 1.6, 0.55, e.get('pan', 0), 0.65))
# inside (12.5–21): a bell, a low clarinet, bowed vibraphone chords; the ostinato thins to single beats
ev.append((T_IN, 'glockenspiel', 88, 2.0, 0.40, 0.25, 0.45)); ev.append((T_IN, 'harp', 52, 2.0, 0.5, -0.2, 0.6))
for bar, ch in [(5, [59, 64, 67]), (6, [59, 62, 67]), (7, [57, 64, 69])]:
    for p in ch: ev.append(dict(t=B(bar), inst='vibraphone_bowed', pitch=p, dur=2.6, vel=0.30, pan=(p - 63) / 12, release=0.6))
for t, p, d in [(B(5, 0.5), 64, 1.6), (B(5, 3), 62, 1.0), (B(6), 59, 2.2), (B(7), 55, 0.6), (B(7, 1), 57, 0.6), (B(7, 2), 59, 1.6)]:
    ev.append((t, 'clarinet', p, d, 0.30, 0.2, 0.5))
for bar in (5, 6, 7):
    for i in range(4): ev.append((B(bar, i), 'marimba', [71, 76][i % 2], 0.3, 0.16, 0.35, 0.4))
for i, p in enumerate([83, 88]): ev.append((18.05 + i * 0.32, 'glockenspiel', p, 1.0, 0.2, 0.3, 0.35))   # the brain, untouched
# 20–21: held, then the magnifier closes with a falling harp
for p in (52, 59, 64): ev.append(dict(t=B(8), inst='cellos', pitch=p - 12 if p < 55 else p, dur=2.0, vel=0.26, pan=0.0, attack=0.4, release=0.6))
for i, p in enumerate([83, 79, 76, 71, 67, 64]): ev.append((T_OUT + i * 0.08, 'harp', p, 1.0, 0.33, 0.3 - 0.1 * i, 0.55))
# the climb (22–29): marimba 8ths then 16ths, rising; the bass climbs; louder each bar; cut dead at 29.0
climb = [64, 67, 69, 71, 74, 76, 79, 81]
for bar in (9, 10, 11):
    step = 0.5 if bar == 9 else 0.25
    n = int(4 / step) if bar < 11 else int(2.4 / step)
    off = (bar - 9) * 2
    for i in range(n):
        p = climb[(i // (2 if step < 0.5 else 1) + off) % len(climb)] + (12 if bar == 11 and i > n // 2 else 0)
        ev.append((B(bar, i * step), 'marimba', min(p, 93), 0.25, 0.24 + 0.13 * (bar - 9) + 0.06 * (i % 4 == 0), 0.25 - 0.05 * (i % 3), 0.5))
for i, p in enumerate([40, 43, 45, 47, 50, 52, 55, 57, 59, 62]):
    if B(9) + i * BEAT < QUIET0 - 0.1: ev.append((B(9) + i * BEAT, 'contrabass_pizz', min(p, 59), 0.5, 0.45 + 0.03 * i, 0.0, 0.8))
for t, p, d in [(B(10), 71, 1.2), (B(10, 2), 74, 1.2), (B(11), 76, 1.4)]: ev.append((t, 'clarinet', p, d, 0.32, 0.15, 0.5))
# the bite: one low note, then a drone under the dying
ev.append((BITE + 0.01, 'contrabass_pizz', 28, 2.0, 0.75, 0.0, 0.95))
for p in (40, 47): ev.append(dict(t=BITE + 0.6, inst='cellos', pitch=p, dur=3.4, vel=0.28, pan=0.1 * (p == 47), attack=1.4, release=1.0))
# the stalk (35–41): bowed vibraphone, the clarinet theme, harp arpeggios as it grows
for bar, ch in [(14, [59, 64, 66]), (15, [60, 64, 67]), (16, [59, 62, 67])]:
    for p in ch: ev.append(dict(t=B(bar), inst='vibraphone_bowed', pitch=p, dur=2.6, vel=0.30, pan=(p - 63) / 12, release=0.7))
for t, p, d in [(B(14), 71, 0.9), (B(14, 1.5), 69, 0.6), (B(14, 2.5), 67, 0.6), (B(14, 3.2), 64, 1.8), (B(15, 1.5), 67, 0.6), (B(15, 2.5), 69, 0.6), (B(15, 3.2), 71, 0.9), (B(16), 74, 1.6)]:
    ev.append((t, 'clarinet', p, d, 0.33, 0.2, 0.5))
for bar in (14, 15):
    for i, p in enumerate([52, 59, 64, 67, 71, 76]): ev.append((B(bar, 0.5 + i * 0.5), 'harp', p, 1.2, 0.26 + 0.02 * i, -0.3 + 0.1 * i, 0.45))
# the spores (41–46.3): the opening motif comes back, higher and lighter
motif(16.5, v=0.38, pan=0.1)
for p in (40, 47): ev.append(dict(t=41.0, inst='cellos', pitch=p, dur=5.0, vel=0.24, pan=0.0, attack=1.0, release=0.4))
# a breath (46.3–46.8), then the plate: everything, resolved on E
P0 = 46.8
for i, p in enumerate([40, 47, 52, 59, 64, 71, 76, 79]): ev.append((P0 + i * 0.05, 'harp', p, 5.0, 0.42, -0.35 + i * 0.1, 0.65))
for p in (40, 47, 52): ev.append(dict(t=P0, inst='cellos', pitch=p, dur=6.5, vel=0.32, pan=(p - 46) / 14, attack=0.3, release=1.5))
for p in (59, 64, 71): ev.append(dict(t=P0 + 0.2, inst='vibraphone_bowed', pitch=p, dur=6.0, vel=0.28, pan=(p - 64) / 12, release=1.5))
ev.append((P0, 'contrabass_pizz', 40, 1.6, 0.55, 0.0, 0.85)); ev.append((P0 + 0.02, 'glockenspiel', 88, 3.0, 0.32, 0.2, 0.4))
for i, (b, p) in enumerate([(0, 76), (0.5, 79), (1.0, 83), (2.0, 81), (2.5, 79), (3.0, 76), (4.0, 83), (5.0, 88)]):
    ev.append((P0 + 0.6 + b * BEAT, 'mbira', p, 0.9 if i < 7 else 3.0, 0.40, -0.1 + 0.05 * (i % 3), 0.7))
ev.append((B(20, 2), 'harp', 64, 3.0, 0.3, -0.2, 0.5)); ev.append((B(20, 2.5), 'harp', 71, 3.0, 0.28, 0.1, 0.5)); ev.append((B(21), 'harp', 76, 2.5, 0.26, 0.3, 0.5))
S.seed(23)
music = S.render([e for e in ev if (e[0] if isinstance(e, tuple) else e['t']) < FILM], dur=FILM + 4, master=False)[:N]
music = S.room(music, size=0.45, mix=0.22)
gate = 1 - ramp(QUIET0 + 0.05, BITE - 0.02, 0.1)             # the silence before the bite is real silence
gate *= 1 - ramp(46.35, P0 - 0.05, 0.12) * 0.92                 # and a breath before the plate
music *= gate[:, None]
music *= (np.clip((FILM - tt) / 2.2, 0, 1) ** 1.3)[:, None]

# ---------------- voice: Thai narration (voice/lines.json), music and effects duck under it ----------------
import subprocess
def load_audio(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
vo = np.zeros(N); VL = os.path.join(HERE, 'voice', 'lines.json')
if os.path.exists(VL):
    for L in json.load(open(VL))['lines']:
        f = os.path.join(HERE, 'voice', L['file'])
        if not os.path.exists(f): print('voice line missing, skipped:', L['file']); continue
        x = load_audio(f)
        if 'cut' in L:                                            # shorten a pause inside the line
            a, b = (int(v * SR) for v in L['cut']); x = np.concatenate([x[:a], x[b:]])
        nz = np.flatnonzero(np.abs(x) > 0.01)
        if len(nz): x = x[max(0, nz[0] - int(0.03 * SR)):nz[-1] + int(0.12 * SR)]   # trim the silence around it
        fade = min(len(x), int(0.02 * SR)); x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
        i = int(L['t'] * SR); n = min(len(x), N - i)
        if n > 0: vo[i:i + n] += x[:n]
    vo = compress(vo, thr=0.12, ratio=3.5)
    if rms(vo[vo != 0]) > 0: vo *= 0.16 / rms(vo[np.abs(vo) > 0.005])
    duck = 1 - 0.55 * np.clip(movavg((np.abs(vo) > 0.005).astype(float), int(0.25 * SR)) * 3, 0, 1)
    music *= duck[:, None]; fx *= duck[:, None]

# ---------------- master ----------------
mix = music * 1.5 + fx + np.stack([vo, vo], 1)
mix = np.stack([compress(mix[:, 0], thr=0.3, ratio=2.5), compress(mix[:, 1], thr=0.3, ratio=2.5)], 1)
ceil = min(0.9, rms(mix) * 10 ** (11 / 20))
mix = np.stack([limit(mix[:, 0], ceil=ceil), limit(mix[:, 1], ceil=ceil)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
used = ['mbira', 'cellos', 'vibraphone_bowed', 'contrabass_pizz', 'marimba', 'harp', 'glockenspiel', 'clarinet']
cr = S.credits(used)
open(os.path.join(HERE, 'out', 'instruments.txt'), 'w').write('\n'.join(cr) if isinstance(cr, list) else str(cr))
print('mix', mix.shape, 'peak', round(float(np.abs(mix).max()), 3))
