import numpy as np, wave, os
SR=48000; D=1739/30; N=int(D*SR); here=os.path.dirname(os.path.abspath(__file__)); x=np.zeros(N)
def add(t,s):
    i=int(t*SR); x[i:i+len(s)]+=s[:N-i]
def tone(f0,f1,d,a=0.35):
    n=int(d*SR); f=np.linspace(f0,f1,n); return a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-np.linspace(0,4,n))
add(15.59,tone(250,900,0.3))            # duwende pops up
add(29.92+2.0,tone(700,180,0.35))       # nanay shocked
for k,f in enumerate([1320,1760]): add(34.6+k*0.09,tone(f,f,0.5,0.25))   # idea: money
add(50.0,tone(500,1100,0.25)); add(50.35,tone(900,1300,0.5,0.25))        # morning chirp
add(55.61,tone(1568,1568,0.7,0.3))      # for rent ding
def save(n,a):
    with wave.open(os.path.join(here,n),'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a,-1,1)*32767).astype(np.int16).tobytes())
save('music.wav',np.zeros(N)); save('sfx.wav',x)
