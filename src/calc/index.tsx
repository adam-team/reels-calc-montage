import {registerRoot, Composition} from 'remotion';

import './fonts';
import {Reel1b, DUR1B} from './Reel1b';
import {Reel2b, DUR2B} from './Reel2b';
import {Reel3, DUR3} from './Reel3';

// Рилсы эксперта-финансиста «10% налога через калькулятор»: №1 лёгкий (RU), №2 лёгкий с новым началом (KZ), №3 сложный (RU).
// Кадр: npx remotion still src/calc/index.tsx c1b out.png --frame=300
const FPS = 30;
const Root: React.FC = () => (
  <>
    <Composition id="c1b" component={Reel1b} durationInFrames={Math.round(DUR1B * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="c2b" component={Reel2b} durationInFrames={Math.round(DUR2B * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="c3" component={Reel3} durationInFrames={Math.round(DUR3 * FPS)} fps={FPS} width={1080} height={1920} />
  </>
);
registerRoot(Root);
