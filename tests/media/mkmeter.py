# Synthetic meter fixtures for tests/meter.js: kick on 1 (and 3 in 4/4), snare/hats, bass on
# downbeats, optional silence + pickup beats before bar 1. Writes /tmp/sc-meter/*.wav.
import numpy as np, wave, sys, os
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sc-meter'
os.makedirs(OUT, exist_ok=True)
sr=22050
def kick(): t=np.arange(int(.18*sr))/sr; return 0.9*np.sin(2*np.pi*(55+60*np.exp(-t*30))*t)*np.exp(-t*14)
def hat(): t=np.arange(int(.05*sr))/sr; return 0.25*np.random.RandomState(1).uniform(-1,1,len(t))*np.exp(-t*80)
def snare(): t=np.arange(int(.12*sr))/sr; return 0.4*np.random.RandomState(2).uniform(-1,1,len(t))*np.exp(-t*30)+0.2*np.sin(2*np.pi*190*t)*np.exp(-t*20)
def mk(name, bpm, n, silence, pickup, dur=40, sub=2):
    a=np.zeros(int(dur*sr)); per=60/bpm
    def put(x,t):
        i=int(t*sr); a[i:i+len(x)]+=x[:max(0,len(a)-i)]
    t0=silence+pickup*per   # bar 1 downbeat
    for k in range(-pickup, int((dur-t0)/per)-1):
        t=t0+k*per
        b=k % n
        if k>=0 and b==0: put(kick(),t)
        if k>=0 and n==4 and b==2: put(0.6*kick(),t)
        if b!=0 or k<0: put(snare() if (n==4 and b in (1,3)) else hat(),t)
        for s in range(1,sub): put(0.5*hat(), t+s*per/sub)
    # bass note on downbeats
    for k in range(0, int((dur-t0)/per/n)):
        t=t0+k*n*per; i=int(t*sr); L=int(n*per*sr*0.9); tt=np.arange(L)/sr
        a[i:i+L]+=0.25*np.sin(2*np.pi*(55 if k%2==0 else 49)*tt)*np.exp(-tt*1.5)
    a/=np.abs(a).max()*1.1
    w=wave.open(os.path.join(OUT, '%s.wav' % name),'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a*32767).astype('<i2').tobytes()); w.close()
    print(name, 'bar1 at', round(t0,3))
mk('k44', 120, 4, 1.0, 0)
mk('k44pick', 120, 4, 1.0, 2)
mk('k34', 132, 3, 0.5, 1)
mk('k68', 70, 2, 0.8, 0, sub=3)
