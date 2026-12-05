# Свой фоновый бит (без авторских прав): 102 BPM, Am–F–C–G, мягкий бочка/клэп/хэт, саб-бас, пэд, пиццикато.
import numpy as np, wave, sys
SR=44100; BPM=float(sys.argv[2]) if len(sys.argv)>2 else 102; beat=60/BPM; DUR=80
N=int(SR*DUR); L=np.zeros(N); Rr=np.zeros(N)
t=lambda d: np.arange(int(SR*d))/SR
def add(sig,at,pan=0.0,g=1.0):
    i=int(at*SR)
    if i>=N: return
    j=min(N,i+len(sig)); s=sig[:j-i]*g
    L[i:j]+=s*(1-max(pan,0)); Rr[i:j]+=s*(1+min(pan,0))
def kick():
    x=t(.45); f=50+120*np.exp(-x*30); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-x*7)
def clap():
    x=t(.25); n=np.random.randn(len(x)); env=np.exp(-x*22)+.5*np.exp(-((x-.012)%0.011)*300)*(x<.035)
    return np.convolve(n,np.ones(6)/6,'same')*env*.5
def hat(o=False):
    x=t(.25 if o else .06); n=np.random.randn(len(x)); n=n-np.roll(n,1)
    return n*np.exp(-x*(18 if o else 70))*.18
mid=lambda m:440*2**((m-69)/12)
def tone(f,d,kind='saw',dec=3.0):
    x=t(d); s=np.zeros_like(x)
    for h in range(1,9 if kind=='saw' else 2): s+=np.sin(2*np.pi*f*h*x)/h
    a=np.minimum(1,x/0.01)*np.exp(-x*dec); return s*a
def pad(fs,d):
    x=t(d); s=sum(np.sin(2*np.pi*f*x+np.sin(2*np.pi*.3*x)*.4)+.3*np.sin(2*np.pi*f*2.003*x) for f in fs)
    env=np.minimum(1,x/0.4)*np.minimum(1,(d-x)/0.5); return s*env/len(fs)
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]  # Am F C G
bass=[45,41,36,43]
bar=4*beat; nb=int(DUR/bar)+1
K,C,H,HO=kick(),clap(),hat(),hat(True)
for b in range(nb):
    t0=b*bar; ch=chords[b%4]
    add(pad([mid(m) for m in ch],bar+.3),t0,g=.10)
    for q in range(4):
        add(K,t0+q*beat,g=.55)
        if q in(1,3): add(C,t0+q*beat,g=.35)
        add(H,t0+q*beat+beat/2,pan=.3,g=1); add(H,t0+q*beat+beat*.75,pan=.3,g=.5)
    for e in range(8):
        if e in(0,3,6): add(tone(mid(bass[b%4]),beat*.9,'sine',4)*.9,t0+e*beat/2,g=.35)
    arp=[ch[0]+12,ch[1]+12,ch[2]+12,ch[1]+12]
    for s in range(8):
        add(tone(mid(arp[s%4]),.35,'saw',9),t0+s*beat/2,pan=(-.4 if s%2 else .4),g=.05)
# сайдчейн-дыхание от бочки
ph=(np.arange(N)/SR)%beat; duck=1-.35*np.exp(-ph*12); L*=duck; Rr*=duck
m=np.max(np.abs([L,Rr])); st=np.stack([L,Rr],1)/m*.8
fade=np.ones(N); fade[:SR]=np.linspace(0,1,SR); st*=fade[:,None]
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
