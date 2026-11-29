# Musik orisinal prosedural untuk video edukasi (tanpa sampel berhak cipta).
# Pemakaian: python3 gen_audio.py <durasi_detik> <out.wav> [cut1,cut2,...] [seed]
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter
SR=44100
dur=float(sys.argv[1]); out=sys.argv[2]
cuts=[float(x) for x in sys.argv[3].split(",")] if len(sys.argv)>3 and sys.argv[3] else []
seed=int(sys.argv[4]) if len(sys.argv)>4 else 7
rng=np.random.default_rng(seed)
N=int(SR*dur); mix=np.zeros((N,2))
bpm=[118,122,124,126][seed%4]; beat=60/bpm
def env(n,a=0.005,d=0.2,s=0.0,r=0.05,length=None):
    t=np.arange(n)/SR; e=np.ones(n)
    ai=int(a*SR); e[:ai]=np.linspace(0,1,max(ai,1))[:len(e[:ai])]
    dec=np.exp(-np.maximum(t-a,0)/max(d,1e-3)); e=e*np.where(t<a,1,s+(1-s)*dec)
    return e
def add(sig,start,pan=0.0,gain=1.0):
    i=int(start*SR); 
    if i>=N: return
    sig=sig[:N-i]*gain; l=np.sqrt((1-pan)/2); r=np.sqrt((1+pan)/2)
    mix[i:i+len(sig),0]+=sig*l*1.414/2*2; mix[i:i+len(sig),1]+=sig*r*1.414/2*2
def lp(x,fc,o=2):
    b,a=butter(o,fc/(SR/2)); return lfilter(b,a,x)
def hp(x,fc,o=2):
    b,a=butter(o,fc/(SR/2),btype="high"); return lfilter(b,a,x)
def kick():
    n=int(.45*SR); t=np.arange(n)/SR; f=48+90*np.exp(-t*35)
    ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph)*np.exp(-t*7)*1.0
def snare():
    n=int(.25*SR); t=np.arange(n)/SR; nz=hp(rng.standard_normal(n),1500)*np.exp(-t*18)
    tone=np.sin(2*np.pi*190*t)*np.exp(-t*25); return (nz*.6+tone*.4)
def hat(open_=False):
    n=int((.18 if open_ else .05)*SR); t=np.arange(n)/SR
    return hp(rng.standard_normal(n),7000)*np.exp(-t*(14 if open_ else 70))*.35
def saw(f,n):
    t=np.arange(n)/SR; return 2*((t*f)%1)-1
def note(m): return 440*2**((m-69)/12)
# progresi minor orisinal: i - VI - III - VII (A minor)
prog=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
bassroot=[33,29,36,31]
bar=beat*4
nb=int(dur/beat)+1
intro_end=cuts[0] if cuts else 2.5
for b in range(nb):
    t0=b*beat
    if t0>=dur: break
    bi=b//4; ch=prog[bi%4]
    full = t0>=intro_end
    # kick
    if full or b%2==0: add(kick(),t0,0,0.9 if full else 0.6)
    # snare/clap on 2 & 4
    if full and b%4 in (1,3): add(snare(),t0,0.1,0.45)
    # hats 8th
    if full:
        add(hat(),t0+beat/2,0.3,1.0); add(hat(b%4==3),t0,-0.3,0.6)
    # bass (16th pulse sidechain feel)
    if b%4==0:
        n=int(bar*SR); f=note(bassroot[bi%4])
        s=lp(saw(f,n),420)*0.35
        t=np.arange(n)/SR; duck=0.35+0.65*np.minimum(1,((t%beat)/(beat*0.5)))
        add(s*duck,t0,0,0.9 if full else 0.5)
    # pad chords
    if b%4==0:
        n=int(bar*SR); t=np.arange(n)/SR
        pad=sum(lp(saw(note(m+12),n)+saw(note(m+12)*1.004,n),2200) for m in ch)*0.05
        pad*=np.minimum(1,t/0.25)*np.minimum(1,(bar-t)/0.2)
        duck=0.4+0.6*np.minimum(1,((t%beat)/(beat*0.6)))
        add(pad*duck,t0,0,1.0)
    # pluck arpeggio after intro
    if full:
        for k in range(2):
            m=ch[(b*2+k)%3]+24; n=int(beat/2*SR)
            pl=lp(saw(note(m),n),3000)*env(n,0.002,0.09)*0.12
            add(pl,t0+k*beat/2,(-0.4 if k else 0.4),1.0)
# whoosh + impact on cuts
for c in cuts:
    n=int(0.6*SR); t=np.arange(n)/SR
    nz=rng.standard_normal(n); sw=np.zeros(n)
    for i,fc in enumerate(np.linspace(400,9000,12)):
        seg=slice(i*n//12,(i+1)*n//12); sw[seg]=hp(nz,fc)[seg]
    w=sw*np.sin(np.pi*t/0.6)**2*0.35
    add(w,max(0,c-0.45),0,1.0)
    imp=kick()*1.0; add(imp,c,0,0.8)
# riser into end CTA
mix=np.tanh(mix*1.2)
# fade in/out
fi=int(0.05*SR); fo=int(1.2*SR)
mix[:fi]*=np.linspace(0,1,fi)[:,None]; mix[-fo:]*=np.linspace(1,0,fo)[:,None]
mix/=np.max(np.abs(mix))+1e-9; mix*=0.89
wavfile.write(out,SR,(mix*32767).astype(np.int16))
print("ok",out,dur,"s bpm",bpm)
