'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotion } from '@/components/chrome/MotionProvider';

const SIZE = 13;
const LETTERS = 'SYEDABDULKADAR';
const BEST_KEY = 'syed-snake-best-score';
const START_SPEED = 145;

type Point = { x: number; y: number };
type Mode = 'auto' | 'playing' | 'gameover';
type Dir = 'up' | 'down' | 'left' | 'right';

const DIRS: Record<Dir, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Dir, Dir> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

const initialSnake = (): Point[] => [
  { x: 8, y: 6 },
  { x: 7, y: 6 },
  { x: 6, y: 6 },
  { x: 5, y: 6 },
];

function deterministicFood(snake: Point[], count: number): Point {
  const free: Point[] = [];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (!snake.some((pt) => pt.x === x && pt.y === y)) free.push({ x, y });
    }
  }
  return free[(37 * count + 19) % free.length] ?? { x: 1, y: 1 };
}

export function FooterSnake() {
  const { reduced } = useMotion();
  const [snake, setSnake] = useState<Point[]>(initialSnake);
  const [food, setFood] = useState<Point>(() => deterministicFood(initialSnake(), 0));
  const [eaten, setEaten] = useState(0);
  const [mode, setMode] = useState<Mode>('auto');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  const snakeRef = useRef<Point[]>(initialSnake());
  const foodRef = useRef<Point>(deterministicFood(initialSnake(), 0));
  const modeRef = useRef<Mode>('auto');
  const dirRef = useRef<Dir>('right');
  const nextDirRef = useRef<Dir>('right');
  const eatenRef = useRef(0);
  const scoreRef = useRef(0);
  const bestRef = useRef(0);

  useEffect(() => {
    try {
      const stored = Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10);
      if (Number.isFinite(stored) && stored > 0) {
        bestRef.current = stored;
        setBest(stored);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const pickAutoDir = useCallback((head: Point, body: Point[], currentDir: Dir, target: Point): Dir => {
    const candidates = (Object.keys(DIRS) as Dir[])
      .filter((d) => d !== OPPOSITE[currentDir])
      .map((d) => {
        const next = { x: head.x + DIRS[d].x, y: head.y + DIRS[d].y };
        return {
          dir: d,
          next,
          dist: Math.abs(next.x - target.x) + Math.abs(next.y - target.y),
        };
      })
      .filter(
        ({ next }) =>
          next.x >= 0 &&
          next.x < SIZE &&
          next.y >= 0 &&
          next.y < SIZE &&
          !body.some((pt) => samePoint(pt, next)),
      );

    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0]?.dir ?? currentDir;
  }, []);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (reduced || mode === 'gameover') return;

    const id = window.setInterval(() => {
      const prev = snakeRef.current;
      const head = prev[0];
      const currentMode = modeRef.current;
      const currentFood = foodRef.current;
      const dir =
        currentMode === 'auto'
          ? pickAutoDir(head, prev.slice(0, -1), dirRef.current, currentFood)
          : nextDirRef.current;

      dirRef.current = dir;
      nextDirRef.current = dir;

      const delta = DIRS[dir];
      const next: Point = {
        x: (head.x + delta.x + SIZE) % SIZE,
        y: (head.y + delta.y + SIZE) % SIZE,
      };

      if (prev.slice(0, -1).some((pt) => samePoint(pt, next))) {
        if (currentMode === 'playing') {
          modeRef.current = 'gameover';
          setMode('gameover');
          return;
        }
        const resetSnake = initialSnake();
        const resetFood = deterministicFood(resetSnake, 0);
        dirRef.current = 'right';
        nextDirRef.current = 'right';
        eatenRef.current = 0;
        snakeRef.current = resetSnake;
        foodRef.current = resetFood;
        setSnake(resetSnake);
        setEaten(0);
        setFood(resetFood);
        return;
      }

      const ate = samePoint(next, currentFood);
      const nextSnake = [next, ...prev];
      if (!ate) nextSnake.pop();

      snakeRef.current = nextSnake;
      setSnake(nextSnake);

      if (ate) {
        const nextEaten = eatenRef.current + 1;
        const nextFood = deterministicFood(nextSnake, nextEaten);
        eatenRef.current = nextEaten;
        foodRef.current = nextFood;
        setEaten(nextEaten);
        setFood(nextFood);

        if (currentMode === 'playing') {
          const nextScore = scoreRef.current + 1;
          scoreRef.current = nextScore;
          setScore(nextScore);
          if (nextScore > bestRef.current) {
            bestRef.current = nextScore;
            setBest(nextScore);
            try {
              window.localStorage.setItem(BEST_KEY, String(nextScore));
            } catch {
              /* ignore */
            }
          }
        }
      }
    }, START_SPEED);

    return () => window.clearInterval(id);
  }, [pickAutoDir, mode, reduced]);

  const reset = () => {
    const fresh = initialSnake();
    const freshFood = deterministicFood(fresh, 0);
    dirRef.current = 'right';
    nextDirRef.current = 'right';
    eatenRef.current = 0;
    scoreRef.current = 0;
    snakeRef.current = fresh;
    foodRef.current = freshFood;
    modeRef.current = 'auto';
    setSnake(fresh);
    setEaten(0);
    setFood(freshFood);
    setScore(0);
    setMode('auto');
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keyMap: Record<string, Dir> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
      w: 'up',
      s: 'down',
      a: 'left',
      d: 'right',
    };
    const nextDir = keyMap[event.key] ?? keyMap[event.key.toLowerCase()];
    if (!nextDir) return;
    event.preventDefault();
    if (modeRef.current === 'gameover') {
      reset();
      return;
    }
    if (nextDir !== OPPOSITE[dirRef.current]) nextDirRef.current = nextDir;
    if (modeRef.current === 'auto') {
      scoreRef.current = 0;
      setScore(0);
    }
    modeRef.current = 'playing';
    setMode('playing');
  };

  return (
    <div className="footer-snake-wrap">
      <div className="snake-head">
        <div>
          <p className="snake-title">snake.exe</p>
          <p className="snake-hint">
            {mode === 'gameover'
              ? 'Game over — press an arrow key'
              : `Score ${score} · best ${best} · ${mode.toUpperCase()}`}
          </p>
        </div>
        <div className="snake-controls">
          <button
            type="button"
            className={`snake-btn${mode === 'playing' ? ' is-on' : ''}`}
            onClick={() => setMode((m) => (m === 'playing' ? 'auto' : 'playing'))}
          >
            {mode === 'playing' ? 'Auto' : 'Play'}
          </button>
          <button type="button" className="snake-btn" onClick={reset}>
            Reset
          </button>
        </div>
      </div>

      <div
        className="snake-board"
        role="application"
        aria-label="Snake game. Click and use arrow keys or W A S D to steer."
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {Array.from({ length: SIZE * SIZE }, (_, index) => {
          const pt = { x: index % SIZE, y: Math.floor(index / SIZE) };
          const snakeIdx = snake.findIndex((s) => samePoint(s, pt));
          const isFood = samePoint(food, pt);
          return (
            <div
              key={index}
              className={`snake-cell${snakeIdx >= 0 ? ' is-snake' : ''}${
                snakeIdx === 0 ? ' is-head' : ''
              }${isFood ? ' is-food' : ''}`}
            >
              {isFood ? LETTERS[eaten % LETTERS.length] : ''}
            </div>
          );
        })}
      </div>

      <p className="snake-hint mono">
        {mode === 'gameover'
          ? 'One more round?'
          : `Click board · arrow keys to play · spells ${LETTERS}`}
      </p>
    </div>
  );
}
