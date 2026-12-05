import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import D from './r3.json';
import {Subs, cutStarts, ease, cl, POP, OUT, YEL, RED, GRN, IT, Word, Map, fmt} from './kit';
import {CtaCard} from './Reel1b';

// №3 — СЛОЖНЫЙ монтаж (RU, IMG_3674, эксперт стоя): хук-заголовок, крупные «наезды», красный крест,
// сцена «как считают многие» графикой (счётчики, столбики «хотели/получили», −200 ₸), эксперт кружком в углу,
// сцена «как правильно»: телефон с настоящей записью калькулятора + формула по шагам, зелёная галочка, плашка имени, подписка.
const R = D as unknown as {words: Word[]; dur: number; segs: number[][]};
const SPEECH_END = 44.35; // «Подпишитесь…» вырезано — вместо него призыв «ЦЕНА»
const CTA0 = SPEECH_END, CTA_LEN = 6.8;
export const DUR3 = CTA0 + CTA_LEN;
const FACE = {x: 562, y: 653}; // голова в исходном кадре
const P = (f: string) => staticFile(`projects/calc/${f}`);
const KEY = /^(неправильно|минус|некорректно|корректно|налог|подпишитесь|90%)/;
const WRONG: [number, number] = [5.25, 17.35];
const RIGHT: [number, number] = [19.65, 38.1];
const PHONE: Map[] = [
  {t0: 19.65, t1: 21.07, s0: 17.6, s1: 19.0}, {t0: 21.07, t1: 30.4, s0: 19.0, s1: 21.5}, {t0: 30.4, t1: 32.67, s0: 21.5, s1: 22.05},
  {t0: 32.67, t1: 37.03, s0: 22.05, s1: 26.55}, {t0: 37.03, t1: 38.1, s0: 26.55, s1: 27.6},
];
const SFX: [number, string, number][] = [[9.51, 'ui-pop.wav', 0.1], [14.89, 'ui-pop.wav', 0.1], [25.53, 'ui-pop.wav', 0.1], [32.67, 'ui-pop.wav', 0.1], [37.03, 'ui-pop.wav', 0.1], [CTA0, 'ui-soft.wav', 0.12]];
const PUNCH = [0, 3.21, 4.45, 17.43, 18.51, 38.17, 39.23, 41.31, 42.35, 44.43]; // моменты «наезда»

const Dark: React.FC<{glow: string; children?: React.ReactNode}> = ({glow, children}) => (
  <AbsoluteFill style={{background: `radial-gradient(80% 50% at 50% 38%, ${glow} 0%, #060609 72%)`}}>
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(255,255,255,.035) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.035) 2px, transparent 2px)', backgroundSize: '90px 90px'}} />
    {children}
  </AbsoluteFill>
);
const Row: React.FC<{T: number; t: number; children: React.ReactNode; top: number; size?: number; color?: string}> = ({T, t, children, top, size = 110, color = '#fff'}) => {
  if (T < t - 0.1) return null;
  const a = ease(T, t - 0.1, t + 0.2, POP);
  return <div style={{position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: IT, fontWeight: 900, fontSize: size, color, letterSpacing: -2,
    opacity: Math.min(1, a * 1.4), transform: `translateY(${(1 - a) * 50}px) scale(${0.8 + 0.2 * a})`}}>{children}</div>;
};
const count = (T: number, t: number, from: number, to: number, d = 0.5) => Math.round(interpolate(T, [t, t + d], [from, to], {...cl, easing: OUT}));

export const Reel3: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = f / fps;
  const fr = (s: number) => Math.round(s * fps);
  const starts = cutStarts(R.segs);
  const segI = starts.filter((s) => T >= s).length - 1;
  const inWrong = T >= WRONG[0] && T < WRONG[1], inRight = T >= RIGHT[0] && T < RIGHT[1];
  const scene = inWrong || inRight;
  const pI = PUNCH.filter((p) => T >= p).length - 1;
  const baseZ = [1.45, 1.6, 1.7, 1.5, 1.65, 1.45, 1.6, 1.7, 1.5, 1.45][pI] ?? 1.45;
  const pz = interpolate(T - PUNCH[pI], [0, 0.18], [1.08, 1], {...cl, easing: OUT});
  const shake = (t: number) => (T >= t && T < t + 0.35 ? Math.sin((T - t) * 90) * 14 * (1 - (T - t) / 0.35) : 0);
  const sh = 0 * shake(0);
  const enter = (t: number) => ease(T, t, t + 0.35);
  const flash = 0;
  const prog = T / DUR3;
  const zs = baseZ * pz * (1 + 0.01 * (T - PUNCH[pI]));

  // столбики «хотели / получили»
  const bars = (want: number, got: number, gc: string, t: number) => {
    const a = ease(T, t, t + 0.6);
    return <div style={{position: 'absolute', top: 880, left: 170, right: 170, height: 300, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around'}}>
      {[[want, 'хотели', '#5b6170'], [got, 'получили', gc]].map(([v, l, c], i) => (
        <div key={i} style={{width: 260, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{fontFamily: IT, fontWeight: 900, fontSize: 44, color: i ? (c as string) : '#fff', marginBottom: 12}}>{fmt(Math.round((v as number) * a))} ₸</div>
          <div style={{width: 200, height: 170 * ((v as number) / 20000) * a, background: c as string, borderRadius: '24px 24px 6px 6px', boxShadow: i ? `0 0 40px ${c}88` : 'none'}} />
          <div style={{fontFamily: IT, fontWeight: 800, fontSize: 40, color: '#aab', marginTop: 16}}>{l}</div>
        </div>))}
    </div>;
  };

  let G: React.ReactNode = null;
  if (inWrong) {
    const a = enter(WRONG[0]);
    G = <Dark glow="rgba(255,59,48,.22)">
      <div style={{position: 'absolute', top: 270, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a}}>
        <div style={{fontFamily: IT, fontWeight: 900, fontSize: 46, color: '#fff', background: RED, padding: '12px 34px', borderRadius: 999}}>✕ КАК СЧИТАЮТ МНОГИЕ</div></div>
      {T < 12.0 ? <>
        <Row T={T} t={7.41} top={380} size={140}>{fmt(count(T, 7.41, 0, 20000))} ₸</Row>
        <Row T={T} t={9.51} top={540} size={110} color={YEL}>+ 10%</Row>
        <Row T={T} t={10.71} top={680} size={140}>= {fmt(count(T, 10.71, 20000, 22000))} ₸</Row>
      </> : <>
        <Row T={T} t={12.0} top={380} size={110}>22 000 ₸</Row>
        <Row T={T} t={13.31} top={510} size={100} color={YEL}>− 10% налог</Row>
        <Row T={T} t={14.89} top={640} size={130} color={RED}>= {fmt(count(T, 14.89, 22000, 19800, 0.6))} ₸</Row>
        {T >= 14.95 && bars(20000, 19800, RED, 14.95)}
        {T >= 16.97 && <div style={{position: 'absolute', top: 1200, left: 480, right: 40, display: 'flex', justifyContent: 'center'}}>
          <div style={{fontFamily: IT, fontWeight: 900, fontSize: 46, textAlign: 'center', color: '#fff', background: RED, padding: '14px 40px', borderRadius: 20, transform: `rotate(-3deg) scale(${ease(T, 16.97, 17.2, POP)})`}}>−200 ₸<br />с каждой продажи</div></div>}
      </>}
    </Dark>;
  } else if (inRight) {
    const a = enter(RIGHT[0]);
    const ph = PHONE.find((m) => T >= m.t0 && T < m.t1);
    const done = T >= 37.03;
    G = <Dark glow={done ? 'rgba(48,209,88,.25)' : 'rgba(255,210,63,.16)'}>
      <div style={{position: 'absolute', top: 270, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: a}}>
        <div style={{fontFamily: IT, fontWeight: 900, fontSize: 46, color: '#111', background: GRN, padding: '12px 34px', borderRadius: 999}}>✓ КАК ПРАВИЛЬНО</div></div>
      {/* формула слева */}
      <div style={{position: 'absolute', left: 60, top: 380, width: 480}}>
        {[[21.07, '20 000 ₸', '#fff'], [23.23, '÷ (100% − 10%)', YEL], [25.53, '= ÷ 0,90', YEL], [32.67, '= 22 222 ₸', '#fff'], [35.27, '− 10% налог', YEL], [37.03, '= 20 000 ₸ ✓', GRN]].map(([t, s, c], i) => {
          const b = ease(T, (t as number) - 0.1, (t as number) + 0.2, POP);
          return T >= (t as number) - 0.1 ? <div key={i} style={{fontFamily: IT, fontWeight: 900, fontSize: i === 5 ? 64 : 56, color: c as string, lineHeight: 1.0, marginBottom: 34,
            opacity: b, transform: `translateX(${(1 - b) * -60}px)`}}>{s}</div> : null;
        })}
      </div>
      {/* телефон с записью экрана */}
      <div style={{position: 'absolute', right: 50, top: 360, width: 410, height: 860, borderRadius: 60, background: '#111', padding: 14,
        boxShadow: '0 50px 100px rgba(0,0,0,.7), 0 0 0 3px #3a3a3c', opacity: a,
        transform: `perspective(1600px) rotateY(${-14 + 6 * Math.sin(T * 0.6)}deg) translateY(${(1 - a) * 200}px) scale(${done ? 1 + 0.04 * ease(T, 37.03, 37.3, POP) : 1})`}}>
        <div style={{width: '100%', height: '100%', borderRadius: 52, overflow: 'hidden', background: '#000', position: 'relative'}}>
          {PHONE.map((m, i) => (
            <Sequence key={i} from={fr(m.t0)} durationInFrames={fr(m.t1) - fr(m.t0)} layout="none">
              <OffthreadVideo src={P('calc_p.mp4')} muted startFrom={fr(m.s0)} playbackRate={(m.s1 - m.s0) / (m.t1 - m.t0)}
                style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
            </Sequence>
          ))}
          {!ph && null}
        </div>
      </div>
    </Dark>;
  }

  const hook = ease(T, 0.05, 0.4, POP);
  const nameA = ease(T, 43.1, 43.45, OUT) * (1 - ease(T, SPEECH_END - 0.2, SPEECH_END));
  const cta = ease(T, 44.4, 44.7, POP);
  // кружок эксперта во время сцен
  const pip = scene ? ease(T, inWrong ? WRONG[0] : RIGHT[0], (inWrong ? WRONG[0] : RIGHT[0]) + 0.4, POP) : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={P('beat.mp3')} volume={(x) => interpolate(x / fps, [0, 0.5, CTA0 - 0.3, CTA0 + 0.4, DUR3 - 1.2, DUR3], [0, 0.045, 0.045, 0.13, 0.13, 0], cl)} />
      {SFX.map(([t, s, v], i) => <Sequence key={i} from={fr(t)}><Audio src={staticFile(`sfx/${s}`)} volume={v} /></Sequence>)}

      <Sequence durationInFrames={fr(SPEECH_END)}><Audio src={P('a3674_v2.mp4')} /></Sequence>
      {!scene && T < SPEECH_END && <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${540 - zs * FACE.x}px, ${800 - zs * FACE.y}px) scale(${zs})`}}>
        <OffthreadVideo src={P('a3674_v2.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.07) saturate(1.12) brightness(1.05)'}} />
        <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.2}}>
          <OffthreadVideo src={P('a3674_v2.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(12px) brightness(.9)'}} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,186,120,.10), rgba(255,140,80,.06))', mixBlendMode: 'soft-light'}} />
      </AbsoluteFill>}
      {!scene && T < SPEECH_END && <AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,.4) 100%)'}} />}
      {scene && <AbsoluteFill style={{transform: `translate(${sh}px,0)`}}>{G}</AbsoluteFill>}
      {scene && <div style={{position: 'absolute', left: 40, top: 1180, width: 420, height: 420, borderRadius: 210, overflow: 'hidden',
        border: `6px solid ${inWrong ? RED : GRN}`, boxShadow: '0 20px 50px rgba(0,0,0,.6)', transform: `scale(${pip})`}}>
        <OffthreadVideo src={P('a3674_v2.mp4')} muted style={{position: 'absolute', width: 648, height: 1152, left: 210 - 0.6 * FACE.x, top: 210 - 0.6 * 760, maxWidth: 'none', filter: 'contrast(1.07) saturate(1.12) brightness(1.05)'}} />
      </div>}
      {!scene && <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 58%, rgba(0,0,0,.55) 100%)'}} />}
      {/* красный крест «неправильно» и штамп «некорректно» */}
      {T >= 17.6 && T < 18.5 && <div style={{position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: IT, fontWeight: 900, fontSize: 96, color: RED, border: `9px solid ${RED}`, borderRadius: 24, padding: '6px 34px', background: 'rgba(0,0,0,.55)',
          transform: `rotate(-7deg) scale(${2 - ease(T, 17.6, 17.85, POP)})`}}>НЕКОРРЕКТНО</div></div>}
      {T >= 4.45 && T < WRONG[0] && <div style={{position: 'absolute', top: 1090, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: IT, fontWeight: 900, fontSize: 56, color: '#fff', background: RED, padding: '10px 34px', borderRadius: 18, transform: `scale(${ease(T, 4.45, 4.7, POP)})`}}>✕ НЕПРАВИЛЬНО</div></div>}

      {/* хук-заголовок */}
      {T < WRONG[0] && <div style={{position: 'absolute', top: 360, left: 50, right: 50, textAlign: 'center', transform: `scale(${0.7 + 0.3 * hook})`, opacity: hook}}>
        <div style={{fontFamily: IT, fontWeight: 900, fontSize: 82, lineHeight: 1.02, color: '#fff', letterSpacing: -1.5, textShadow: '0 6px 30px rgba(0,0,0,.7)'}}>
          ДОБАВЛЯЕШЬ <span style={{color: '#111', background: YEL, borderRadius: 14, padding: '0 14px'}}>+10%</span><br />НА НАЛОГ?</div>
        <div style={{display: 'inline-block', marginTop: 20, fontFamily: IT, fontWeight: 900, fontSize: 64, color: '#fff', background: RED, padding: '8px 30px', borderRadius: 16,
          opacity: ease(T, 1.3, 1.6, POP), transform: `rotate(-2deg) scale(${0.6 + 0.4 * ease(T, 1.3, 1.6, POP)})`}}>ТЫ УЖЕ В МИНУСЕ</div>
      </div>}
      {/* финальная мысль */}
      {T >= 38.17 && T < 42.3 && <div style={{position: 'absolute', top: 300, left: 50, right: 50, textAlign: 'center', opacity: ease(T, 38.17, 38.5, POP)}}>
        <div style={{display: 'inline-block', fontFamily: IT, fontWeight: 900, fontSize: 66, color: '#111', background: GRN, padding: '10px 34px', borderRadius: 18}}>ЦЕНА ÷ 0,9</div>
        <div style={{fontFamily: IT, fontWeight: 900, fontSize: 52, color: '#fff', marginTop: 14, textShadow: '0 4px 20px rgba(0,0,0,.7)'}}>и налог 10% не съест прибыль</div>
      </div>}
      {/* плашка имени */}
      {nameA > 0 && <div style={{position: 'absolute', left: 60, top: 1100, opacity: nameA, transform: `translateX(${(1 - nameA) * -80}px)`}}>
        <div style={{fontFamily: IT, fontWeight: 900, fontSize: 60, color: '#111', background: '#fff', padding: '8px 26px', borderRadius: '14px 14px 14px 0'}}>Сымбат</div>
        <div style={{display: 'inline-block', fontFamily: IT, fontWeight: 800, fontSize: 38, color: '#111', background: YEL, padding: '6px 22px', borderRadius: '0 0 12px 12px'}}>финансист</div>
      </div>}

      {T < SPEECH_END && <Subs T={T} words={R.words.filter((w) => w.t0 < SPEECH_END)} left={scene ? 490 : 50} top={scene ? 1420 : 1330} keyRe={KEY} size={scene ? 66 : 82} max={scene ? 3 : 2} keyColor={YEL} />}
      {/* в сценах субтитры правее кружка */}

      {T >= CTA0 && <AbsoluteFill style={{background: '#F2EEE6', opacity: ease(T, CTA0, CTA0 + 0.35)}}><CtaCard T={T - CTA0} /></AbsoluteFill>}
      {/* прогресс */}
      <div style={{position: 'absolute', top: 0, left: 0, height: 10, width: 1080 * prog, background: YEL}} />
    </AbsoluteFill>
  );
};
