"""Original music bed and SFX for Isang Upuan part 1. Writes music.wav and sfx.wav."""
import numpy as np, wave
SR=48000; DUR=125.39; N=int(DUR*SR); rng=np.random.default_rng(11)
midi=lambda m:440*2**((m-69)/12)
def place(buf,s,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(s))
    if j>i: buf[i:j]+=s[:j-i]*g
def tone(f,d,decay,harm=(1,.35,.12),att=.008):
    t=np.arange(int(d*SR))/SR
    s=sum(a*np.sin(2*np.pi*f*(k+1)*t) for k,a in enumerate(harm))
    return s*np.minimum(1,t/att)*np.exp(-t/decay)*np.minimum(1,(d-t)/.1)
def noise(d,decay,smooth=1,att=.002):
    t=np.arange(int(d*SR))/SR; s=rng.standard_normal(len(t))
    if smooth>1: s=np.convolve(s,np.ones(smooth)/smooth,'same')
    return s*np.minimum(1,t/att)*np.exp(-t/decay)
music=np.zeros(N); sfx=np.zeros(N)
# slow piano arpeggios over a soft pad: D major, turns to B minor for the flashback
warm=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]]
sad=[[47,54,59,62],[43,50,55,59],[40,47,52,55],[42,49,54,58]]
BAR=3.6; t0=0.0; i=0
while t0<DUR:
    ch=(sad if 70.3<t0<99.8 else warm)[i%4]
    for k,n in enumerate([0,1,2,3,2,1]):
        place(music,tone(midi(ch[n]+12),2.2,.7),t0+k*.6,.5 if k else .7)
    pad=sum(tone(midi(n),BAR+.6,30,(1,.15),att=1.0) for n in ch[:3])
    place(music,pad,t0,.09)
    if t0>100: place(music,tone(midi(ch[3]+24),3.0,1.1,(1,.2)),t0+1.8,.22)
    t0+=BAR; i+=1
# effects (seconds)
def clink(t,g=1): place(sfx,tone(2100,.4,.07,(1,.6,.3),.001)+tone(3170,.4,.05,(1,),.001),t,.25*g)
for t in (1.6,7.6,8.0,8.4,8.8): clink(t)
def creak(t):
    x=np.arange(int(1.2*SR))/SR; f=180+90*x+25*np.sin(x*23)
    place(sfx,np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*x/1.2)*.12,t)
place(sfx,tone(1800,.15,.03,(1,.5),.001),50.6,.3); creak(51.3)
for t in (58.3,61.0,64.9,120.2): place(sfx,noise(.35,.12,6),t,.18)
for k in range(5): place(sfx,noise(.12,.03,60),37.3+k*.55,.7)
place(sfx,noise(.2,.035,8),81.0,.35)                                   # muted slap
place(sfx,noise(.4,.08,120),85.2,1.4)                                  # bag lands
for t in (105.75,106.7,107.05):                                        # dog
    x=np.arange(int(.18*SR))/SR; f=520-900*x
    place(sfx,np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*x/.18)*.2+noise(.18,.05,12)*.15,t)
place(sfx,noise(.5,.06,1),110.25,.35)                                  # glass
for k in range(14): place(sfx,tone(float(rng.uniform(2500,6500)),.25,.05,(1,),.001),110.25+float(rng.uniform(0,.25)),.12)
def save(name,x):
    x=x/max(1e-9,np.abs(x).max())*.8
    with wave.open(name,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes())
save('music.wav',music); save('sfx.wav',sfx)
