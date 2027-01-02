import numpy as np, wave, json
SR=48000; T=json.load(open('timing.json')); N=int(T['duration']*SR); S=[l['start'] for l in T['lines']]
rng=np.random.default_rng(3); sfx=np.zeros(N,np.float32)
def put(sig,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(sig)); sfx[i:j]+=sig[:j-i]*g
def tone(f,d,r,f2=None):
    t=np.arange(int(d*SR))/SR; fr=np.linspace(f,f2 or f,len(t)); return (np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t/r)).astype(np.float32)
def noise(d,r):
    t=np.arange(int(d*SR))/SR; return (rng.standard_normal(len(t))*np.exp(-t/r)).astype(np.float32)
put(tone(300,.25,.12,700),S[0],.5)
for k in range(2): put(np.convolve(noise(.3,.15),np.ones(20)/20,'same'),S[3]+.2+k*.9,.6)
for n in (5,7,9): put(noise(.18,.04),S[n-1],.5)
put(noise(.2,.03),S[11]+.1,.8)
for i in range(5): put(tone(2600+i*190,.4,.1)+tone(4100+i*150,.4,.07),S[15]+i*5/30+.4,.35)
put(tone(500,.5,.3,150),S[19],.5); put(tone(520,.15,.08,900),S[20],.5)
def save(p,x):
    w=wave.open(p,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767*.6).astype(np.int16).tobytes()); w.close()
save('sfx.wav',sfx); save('music.wav',np.zeros(N,np.float32))
