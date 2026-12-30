"""Silent-voice test: SFX only. Writes music.wav (silence), sfx.wav and mix_raw.wav."""
import numpy as np, wave
SR = 48000
T = [3,5,3.2,3.8,2.2,4,2.4,3,3.2,4.8,3,2.4,2.6,2,2.8,3,2.4,4]
L = np.cumsum([0] + T); DUR = round(L[-1] * 30) / 30; N = int(round(DUR * SR))
rng = np.random.default_rng(5); x = np.zeros(N)
def put(s, t, g):
    i = int(t * SR); j = min(N, i + len(s))
    if j > i: x[i:j] += s[:j - i] * g
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d, smooth):
    s = np.convolve(rng.standard_normal(len(tt(d))), np.ones(smooth) / smooth, 'same'); return s / np.abs(s).max()
def chirp(t, g=.25):
    a = tt(.12); put(np.sin(2*np.pi*(2600*a + 6000*a*a)) * np.sin(np.pi*a/.12), t, g)
for t in (.3, .5, 3.4, 3.6, L[9]+1.2, L[9]+1.5, L[9]+2.6): chirp(t)
def steps(t, n, gap):
    for k in range(n): put(noise(.1, 40) * np.exp(-tt(.1)/.03), t + k*gap, .35)
steps(L[5]+.2, 6, .36); steps(L[7]+.3, 6, .36); steps(L[14]+.1, 7, .22)
put(noise(.5, 90) * np.exp(-tt(.5)/.12), L[3]+1.1, .6)                     # lies down
a = tt(2.6); put(noise(2.6, 4) * np.minimum(1, a/.3) * np.minimum(1, (2.6-a)/.4), L[10]+.2, .22)   # rain
a = tt(3.0); put(noise(3.0, 160) * np.sin(np.pi*a/3.0)**2, L[11], .7)       # wind
a = tt(.5); put(np.sin(2*np.pi*(900*a - 600*a*a)), L[12]+.05, .2)           # fall whistle
a = tt(.25); put(np.sin(2*np.pi*(220*a - 250*a*a)) * np.exp(-a/.07), L[12]+.55, .9)  # plop
a = tt(.7); put(np.sin(2*np.pi*520*a) * np.exp(-a/.25), L[17]+2.6, .3)      # end ting
x = x / np.abs(x).max() * .7
def save(name, y):
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
save('music.wav', np.zeros(N)); save('sfx.wav', x); save('mix_raw.wav', x)
