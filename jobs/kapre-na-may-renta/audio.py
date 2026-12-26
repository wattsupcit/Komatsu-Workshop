"""Silent-cartoon soundtrack: music bed + comedy SFX. Writes mix_raw.wav (no voice)."""
import numpy as np, wave, os
SR = 48000; DUR = 1710 / 30; N = int(DUR * SR); rng = np.random.default_rng(7)
F = lambda f: f / 30
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def T(d): return np.arange(int(d * SR)) / SR
def place(buf, sig, t0, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < j: buf[i:j] += sig[:j - i] * g
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def noise(d): return rng.standard_normal(int(d * SR))
def pluck(m, d=0.45, b=0.55):
    t = T(d); f = midi(m); s = sum(b ** k * np.sin(2*np.pi*f*(k+1)*t) * np.exp(-t*(5+3*k)) for k in range(6))
    return s * np.minimum(1, t/0.003) * np.minimum(1, (d-t)/0.02)
def bass(m, d=0.4): t = T(d); return np.sin(2*np.pi*midi(m)*t) * np.exp(-t*6) * np.minimum(1, t/0.008)
def pad(ms, d):
    t = T(d); s = sum(np.sin(2*np.pi*midi(m)*t) + 0.25*np.sin(4*np.pi*midi(m)*t) for m in ms) / len(ms)
    return s * np.minimum(1, t/0.3) * np.clip((d-t)/0.3, 0, 1)
def bell(m, d=1.4):
    t = T(d); f = midi(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*3) + 0.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6)) * np.minimum(1, t/0.002)
def whoosh(d=0.45): t = T(d); return filt(noise(d), 200, 2500) * np.sin(np.pi*t/d)**2
def thunk(f0=90, d=0.25): t = T(d); return np.sin(2*np.pi*np.cumsum(f0*(1+np.exp(-t*40)))/SR) * np.exp(-t*16)
def blip(f0, f1, d=0.12): t = T(d); return np.sin(2*np.pi*np.cumsum(f0+(f1-f0)*t/d)/SR) * np.sin(np.pi*t/d)
def hat(d=0.06): t = T(d); return filt(noise(d), 5000, 11000) * np.exp(-t*60)
def cluck():
    return np.concatenate([blip(700, 1100, 0.07), np.zeros(int(0.03*SR)), blip(900, 500, 0.12)])
def buzz(d):
    t = T(d); return filt(noise(d), 4000, 7000) * (0.55+0.45*np.sin(2*np.pi*22*t)) * np.minimum(1, t/0.4) * np.clip((d-t)/0.4, 0, 1)

music = np.zeros(N)
C, G, Fm, Am, Dm, E = (48,[60,64,67]), (43,[59,62,67]), (41,[60,65,69]), (45,[60,64,69]), (50,[62,65,69]), (40,[59,64,68])
def band(f0, f1, bpm, chords, mel=None, g=1.0, drums=False):
    beat = 60/bpm; t = F(f0); end = F(f1); bar = 0
    while t < end - 0.05:
        root, ch = chords[bar % len(chords)]
        for b in range(4):
            tb = t + b*beat
            if tb >= end: break
            if b % 2 == 0: place(music, bass(root-12 if b == 0 else root-5), tb, 0.55*g)
            else:
                for m in ch: place(music, pluck(m, 0.25, 0.5), tb, 0.10*g)
            place(music, pluck(ch[(b+bar) % 3]+12, 0.28, 0.6), tb+beat/2, 0.10*g)
            if drums:
                place(music, thunk(60, 0.18), tb, 0.35*g); place(music, hat(), tb+beat/2, 0.12*g)
        if mel:
            for k, m in enumerate(mel[bar % len(mel)]):
                if m and t+k*beat < end: place(music, pluck(m, beat*0.9, 0.45), t+k*beat, 0.17*g)
        t += beat*4; bar += 1
band(0, 270, 100, [C, G, Fm, G], [[76,79,81,79],[74,0,79,0],[77,81,84,81],[79,77,74,0]])      # cosy shade
band(270, 465, 100, [Am, Dm, E, Am], [[69,0,72,0],[74,0,69,0]], 0.8)                            # smoke trouble
band(465, 570, 132, [Am, E], [[69,69,72,69],[68,68,71,76]], 1.0, True)                          # mob march
for k, m in enumerate([76,74,72,71,69,67,65,64]): place(music, pluck(m, 1.0, 0.4), F(576)+k*0.46, 0.22)  # sad exit
place(music, pad([45,52,57,60], F(690)-F(570)), F(570), 0.22)
band(690, 810, 136, [C, Fm, G, C], [[79,76,79,84],[81,77,81,84],[79,74,79,83],[84,0,84,0]], 1.1, True)   # fiesta
place(music, pad([49,55,58], F(885)-F(815)), F(815), 0.3)                                       # wilting
for k, m in enumerate([76,79,84,83,79,81,76,72]): place(music, bell(m, 1.2), F(892)+k*0.34, 0.10)  # night memory
place(music, pad([53,57,60,64], F(975)-F(885)), F(885), 0.22)
band(975, 1140, 72, [Am, Dm, E, Am], [[69,72,0,0],[74,69,0,0],[71,68,0,0]], 0.75)               # heatwave
band(1140, 1230, 92, [C, Am, Fm, G], [[84,79,76,79],[81,76,72,76]], 0.8)                        # hammock
place(music, pad([50,57,62,65], F(1335)-F(1230)+0.2), F(1230), 0.3)                             # plea
for k, m in enumerate([62,65,64,62,60]): place(music, pluck(m, 0.6, 0.45), F(1240)+k*0.55, 0.2)
place(music, pad([55,59,62], F(1405)-F(1335)), F(1335), 0.2)
band(1405, 1485, 136, [C, Fm, G, C], [[79,76,79,84],[81,77,81,84]], 1.1, True)                  # cheer
place(music, pad([49,56,61], F(1600)-F(1485)), F(1485), 0.2)                                    # suspense
for k in range(int((F(1515)-F(1485))/0.25)): place(music, pluck(49+k%2, 0.2), F(1485)+k*0.25, 0.2)
for k, m in enumerate([60,59,58,57]): place(music, pluck(m-12, 0.9 if k < 3 else 1.6, 0.7), F(1622)+k*0.42, 0.35)  # wah-wah
for k, m in enumerate([72,76,79,84]): place(music, pluck(m, 0.4, 0.7), F(1680)+k*0.08, 0.3)

sfx = np.zeros(N)
def s(sig, f, g): place(sfx, sig, F(f), g)
for f in [75,180,270,375,465,570,690,810,885,975,1140,1230,1335,1405,1485,1600]: s(whoosh(0.35), f-4, 0.3)
s(whoosh(0.8), 26, 0.4); s(blip(300,900,0.3), 48, 0.2)                     # smoke ring
for k in range(6): s(blip(2600+700*rng.random(), 3600, 0.09), 80+k*15, 0.08)  # birds
for f in [195,225,255]: s(whoosh(0.7), f, 0.2)                              # puffs
s(whoosh(1.6), 285, 0.45); s(blip(500,1200,0.18), 318, 0.3)
for f in [330,345]: s(filt(noise(0.18),300,1500)*np.sin(np.pi*T(0.18)/0.18), f, 0.6)  # cough
s(blip(500,900), 326, 0.35); s(blip(600,1100), 420, 0.35); s(blip(300,150,0.3), 437, 0.45)
for k in range(9): s(thunk(120,0.14), 466+k*4, 0.35)                        # marching
s(blip(400,900,0.2), 502, 0.45); s(thunk(70,0.4), 515, 0.7)
for k in range(5): s(thunk(95,0.18), 614+k*16, 0.3)                         # heavy steps
for f in [700,722,744,766,788]: s(cluck(), f, 0.2)
for k in range(14): s(hat(0.1), 824+k*3, 0.3)                               # falling leaves
s(blip(300,90,1.2), 826, 0.3)
for k in range(16): s(blip(1500,800,0.05), 892+k*5, 0.1)                    # water
for k, m in enumerate([88,91,96]): s(bell(m), 932+k*8, 0.14)
s(buzz(F(1140)-F(975)), 975, 0.09)
s(cluck(), 1008, 0.45); s(blip(900,300,0.16), 1022, 0.4); s(thunk(180,0.12), 1036, 0.5); s(filt(noise(1.0),2500,8000)*np.exp(-T(1.0)*2), 1044, 0.18)  # egg + sizzle
s(blip(400,800,0.25), 1090, 0.35)
for k in range(10): s(thunk(140,0.08), 1082+k*6, 0.15)
for f in [1190,1204]: s(filt(noise(0.35),400,2000)*np.sin(np.pi*T(0.35)/0.35), f, 0.3)   # sip
s(blip(500,1000), 1250, 0.3)
for f in [1262,1284,1306]: s(blip(520,260,0.3), f, 0.18)                    # sobbing
s(bell(84), 1365, 0.4); s(bell(91), 1369, 0.3)
for k in range(18): s(filt(noise(0.05),900,4000)*np.exp(-T(0.05)*60), 1410+k*4, 0.45)   # claps
s(whoosh(0.5), 1513, 0.45); s(thunk(80,0.35), 1531, 0.7); s(bell(96), 1560, 0.3)        # contract, cha
s(bell(100), 1565, 0.3)                                                                  # ching
s(thunk(55,0.6), 1606, 0.8); s(blip(900,1400,0.15), 1604, 0.3); s(blip(520,260,0.35), 1648, 0.25)  # shock, sniffle
s(whoosh(0.9), 1670, 0.45)

music /= max(1e-9, np.abs(music).max()); sfx /= max(1e-9, np.abs(sfx).max())
x = music*0.6 + sfx*0.6; x = x / max(1.0, np.abs(x).max()/0.9)
x[-int(0.4*SR):] *= np.linspace(1, 0, int(0.4*SR))
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mix_raw.wav")
with wave.open(out, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes())
print("ok", DUR)
