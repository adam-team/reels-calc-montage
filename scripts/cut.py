# Чистая нарезка: убирает паузы > GAP и слова-паразиты, склеивает с короткими фейдами.
# python3 cut.py a3678 [--drop "i,j,k"] [--keep a-b] → src/<n>_cut.mp4, src/<n>_cut.json (слова с новыми таймингами)
import json, sys, subprocess, re, argparse
ap=argparse.ArgumentParser(); ap.add_argument('n'); ap.add_argument('--drop',default=''); ap.add_argument('--range',default='')
ap.add_argument('--gap',type=float,default=0.18); ap.add_argument('--plan',action='store_true')
a=ap.parse_args(); import os; S=os.environ.get('SRC','src/')
r=json.load(open(S+a.n+'.json'))
W=[w for s in r['segments'] for w in s['words']]
FILL=re.compile(r'^(э|е|м|-)+$|^(ну|хм+|ам+)$',re.I)
drop=set(int(x) for x in a.drop.split(',') if x)
lo,hi=(0,1e9)
if a.range: lo,hi=map(float,a.range.split('-'))
keep=[]
for i,w in enumerate(W):
    t=re.sub(r'[^\wәғқңөұүһі-]','',w['word'].strip().lower())
    bad = i in drop or FILL.match(t) or not t
    if a.plan: print(i, f"{w['start']:.2f}-{w['end']:.2f}", w['word'], '  <DROP' if bad else '')
    if bad or w['start']<lo or w['end']>hi: continue
    keep.append(dict(w=w['word'].strip(),s=w['start'],e=w['end'],i=i))
if a.plan: sys.exit()
# сегменты: соседние слова сливаем, если пауза меньше gap
segs=[]
for k in keep:
    s,e=k['s']-0.05,k['e']+0.07
    if segs and s-segs[-1][1]<a.gap: segs[-1][1]=max(segs[-1][1],e)
    else: segs.append([s,e])
# новые тайминги слов
out=[];acc=0;mp=[]
for s,e in segs: mp.append((s,e,acc)); acc+=e-s
for k in keep:
    for s,e,o in mp:
        if s<=k['s']<=e: out.append(dict(w=k['w'],t0=round(k['s']-s+o,3),t1=round(min(k['e'],e)-s+o,3),i=k['i'])); break
json.dump(dict(words=out,dur=round(acc,3),segs=segs),open(S+a.n+'_cut.json','w'),ensure_ascii=False,indent=0)
# ffmpeg concat с микрофейдами звука
fc=[];n=len(segs)
for j,(s,e) in enumerate(segs):
    d=e-s
    fc.append(f"[0:v]trim={s:.3f}:{e:.3f},setpts=PTS-STARTPTS[v{j}];[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(d-0.03,0):.3f}:d=0.03[a{j}]")
fc.append(''.join(f'[v{j}][a{j}]' for j in range(n))+f'concat=n={n}:v=1:a=1[v][a]')
open(S+a.n+'_fc.txt','w').write(';'.join(fc))
subprocess.run(['ffmpeg','-v','error','-y','-i',S+a.n+'_p.mp4','-/filter_complex',S+a.n+'_fc.txt','-map','[v]','-map','[a]',
 '-c:v','libx264','-preset','veryfast','-crf','17','-c:a','aac','-b:a','192k',S+a.n+'_cut.mp4'],check=True)
print('dur',round(acc,2),'segs',n)
