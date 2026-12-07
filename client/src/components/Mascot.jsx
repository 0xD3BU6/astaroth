import { useCallback, useEffect, useRef, useState } from 'react';
import Beru from './Beru.jsx';

const MOODS = ['idle', 'chill', 'sleepy', 'drama', 'jolly', 'proud', 'pout', 'angry', 'shadow', 'roar'];

const LINES = {
  idle: ['...', '*watching*', 'speak.'],
  chill: ['your majesty!', 'my liege ♡', '*happy ant noises*', 'at your service!'],
  sleepy: ['five more minutes...', '*tiny ant yawn*', 'guarding... quietly.'],
  drama: ['just one more episode!', 'the palace intrigue!', '*dramatic gasp*', 'this is peak cinema.'],
  jolly: ['kehehe!', 'my liege!', '♪ ♫', 'good read, yes?'],
  proud: ['as expected of my liege.', '*stands majestically*', 'the Ant King approves.'],
  pout: ['forgive me, my liege!', 'did I displease you?', 'your majesty... 🥺', '*tiny sob*'],
  angry: ['GRAAAH', 'do not poke.', 'you dare?', '*mandibles click*'],
  shadow: ['from the shadows.', 'command me.', '*aura intensifies*'],
  roar: ['KYAAAAH!!', 'ARISE.', 'THE HIVE ANSWERS'],
};

const PARTICLES = {
  idle: ['·', '˙'],
  chill: ['♡', '✦', '˚', '✧'],
  sleepy: ['z', 'Z', '·'],
  drama: ['🍿', '✦', '!', '♡'],
  jolly: ['♥', '✦', '♪', '✧'],
  proud: ['♛', '✦', '◆'],
  pout: ['💧', '♡', '·'],
  angry: ['✖', '⚡', '✕'],
  shadow: ['◆', '✦', '⋆', '◈'],
  roar: ['⚡', '✹', '✷', '★'],
};

const AURA = {
  idle: '#b56cff',
  chill: '#67e8ff',
  sleepy: '#88a9d6',
  drama: '#55ddff',
  jolly: '#d6a8ff',
  proud: '#f0c76a',
  pout: '#c78cff',
  angry: '#ff304f',
  shadow: '#6246d8',
  roar: '#ff174d',
};

export default function Mascot() {
  const [mood, setMood] = useState('idle');
  const [line, setLine] = useState(null);
  const [bits, setBits] = useState([]);
  const btnRef = useRef(null);
  const timers = useRef([]);

  const later = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      document.body.classList.remove('king-roaring');
    },
    []
  );

  const poke = () => {
    const next = MOODS[(MOODS.indexOf(mood) + 1) % MOODS.length];
    setMood(next);

    const pool = LINES[next];
    setLine(pool[Math.floor(Math.random() * pool.length)]);
    later(() => setLine(null), 1800);

    if (next === 'roar') {
      document.body.classList.add('king-roaring');
      later(() => document.body.classList.remove('king-roaring'), 600);
      later(() => setMood('idle'), 1500);
    }

    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;

    const chars = PARTICLES[next];
    const count = next === 'roar' ? 12 : next === 'idle' ? 3 : 7;
    const batch = Array.from({ length: count }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      char: chars[Math.floor(Math.random() * chars.length)],
      left: rect.left + rect.width / 2 + (Math.random() * 46 - 23),
      top: rect.top + 10,
      dx: `${Math.random() * 80 - 40}px`,
      color: AURA[next],
    }));

    setBits((current) => [...current, ...batch]);
    later(
      () => setBits((current) => current.filter((bit) => !batch.some((item) => item.id === bit.id))),
      1100
    );
  };

  const aura = AURA[mood];

  return (
    <>
      <button
        ref={btnRef}
        className={`mascot king mood-${mood}`}
        onClick={poke}
        aria-label="Poke Beru, the Ant King"
        title="poke Beru"
        style={{ '--aura': aura }}
      >
        <Beru aura={aura} />
      </button>

      {line && (
        <div className={`mascot-speech speech-${mood}`} aria-hidden="true">
          {line}
        </div>
      )}

      {bits.map((bit) => (
        <span
          key={bit.id}
          className="mascot-spark"
          aria-hidden="true"
          style={{ left: bit.left, top: bit.top, '--dx': bit.dx, color: bit.color }}
        >
          {bit.char}
        </span>
      ))}
    </>
  );
}
