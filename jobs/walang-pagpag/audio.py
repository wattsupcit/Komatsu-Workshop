"""walang-pagpag: silent music.wav (owner adds music) + sfx.wav cues."""
import numpy as np, wave
SR = 48000; DUR = 2074 / 30; N = int(DUR * SR); rng = np.random.default_rng(12)
sfx = np.zeros(N, np.float32)
def t_(d): return np.arange(int(d * SR)) / SR
def put(s, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(s))
    if j > i: sfx[i:j] += (s[:j - i] * g).astype(np.float32)
def noise(d): return rng.standard_normal(int(d * SR))
def smooth(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def knock():
    t = t_(0.14); return (np.sin(2*np.pi*170*t) + 0.5*smooth(noise(0.14), 12)) * np.exp(-t*38)
def creak(d=1.4):
    t = t_(d); f = 260 + 120*np.sin(2*np.pi*0.7*t) + 25*np.sin(2*np.pi*31*t)
    return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.35 * np.sin(np.pi*t/d) * (0.6 + 0.4*np.sin(2*np.pi*23*t))
def cough():
    t = t_(0.22); return smooth(noise(0.22), 18) * 3 * np.exp(-t*16)
def step():
    t = t_(0.09); return smooth(noise(0.09), 30) * 3 * np.exp(-t*40)
def ting(f=1400, d=0.8):
    t = t_(d); return (np.sin(2*np.pi*f*t) + 0.5*np.sin(2*np.pi*f*1.5*t)) * np.exp(-t*5) * 0.5
def sting():
    t = t_(1.6); return (np.sin(2*np.pi*73*t) + 0.6*np.sin(2*np.pi*77.5*t) + 0.3*np.sin(2*np.pi*440*t)*np.exp(-t*2)) * np.minimum(1, t/0.02) * np.exp(-t*1.8)
def boing():
    t = t_(0.5); f = 180 + 520*t/0.5 + 60*np.sin(2*np.pi*18*t); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t*4) * 0.7
def woo(d=2.2):
    t = t_(d); f = 420 + 70*np.sin(2*np.pi*2.2*t); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.sin(np.pi*t/d) * 0.35
# crickets all night
t = t_(0.28); chirp = np.sin(2*np.pi*4300*t) * (np.sin(2*np.pi*28*t) > 0) * np.sin(np.pi*t/0.28)
for a in np.arange(0.3, DUR - 0.4, 0.85): put(chirp, a, 0.07 + 0.03*rng.random())
for a in [12.2, 12.85]: put(step(), a, 0.8)
for a in np.arange(13.7, 15.3, 0.38): put(step(), a, 0.5)
for a in [16.5, 16.8, 17.1]: put(knock(), a, 0.9)
put(creak(), 20.3, 0.7); put(cough(), 27.15, 0.8); put(cough(), 27.45, 0.7)
for a in np.arange(30.7, 33.0, 0.4): put(step(), a, 0.55)
put(creak(0.6), 32.0, 0.5); put(ting(900, 0.5), 32.2, 0.4); put(sting(), 34.35, 0.8); put(boing(), 37.8, 0.7)
put(ting(1600), 52.45, 0.6); put(sting(), 54.7, 0.45); put(woo(), 60.4, 0.8); put(woo(1.6), 62.9, 0.4)
put(step(), 66.95, 0.9); put(step(), 67.1, 0.9); put(ting(1200, 1.0), 67.4, 0.6); put(sting(), 68.6, 0.5)
def wr(name, x):
    w = wave.open(name, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 30000).astype(np.int16).tobytes()); w.close()
import os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
wr('sfx.wav', sfx / max(1, np.abs(sfx).max())); wr('music.wav', np.zeros(N))
print('ok', DUR)
