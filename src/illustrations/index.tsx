/**
 * The picture library. Every built-in word has a drawing with the same name as its id.
 * To add a picture: draw it in one of the category files and it is picked up here.
 */
import type { Motion } from '../content/types';
import { actions, describe, extras } from './actions';
import { animals } from './animals';
import { food } from './food';
import { home } from './home';
import { C } from './kit';
import { body, feelings, people } from './people';
import { places } from './places';
import { talkerWords } from './talker';
import { toys, vehicles } from './toys';
import type { Drawings } from './types';

export const drawings: Drawings = {
  ...food,
  ...home,
  ...toys,
  ...vehicles,
  ...people,
  ...body,
  ...feelings,
  ...animals,
  ...places,
  ...actions,
  ...describe,
  ...extras,
  ...talkerWords,
};

export function hasDrawing(name: string): boolean {
  return name in drawings;
}

/** Soft tinted circle with a first letter, for parent-made words without a drawing. */
function LetterDrawing({ text }: { text: string }) {
  const first = Array.from(text.trim())[0] ?? '?';
  return (
    <g>
      <circle cx={50} cy={50} r={42} fill={C.lavender} stroke={C.ink} strokeWidth={2.5} />
      <text x={50} y={66} textAnchor="middle" fontSize={44} fontWeight={700} fill={C.ink}>
        {first.toUpperCase()}
      </text>
    </g>
  );
}

export interface IllustrationProps {
  name: string;
  /** Text for screen readers; leave empty when a visible label is next to the picture. */
  label?: string;
  /** Run the picture's gentle animation. */
  animate?: boolean;
  /** 'once' = spin up and settle; 'loop' = keep going (rewards). */
  mode?: 'once' | 'loop';
  motion?: Motion;
  fallbackText?: string;
  className?: string;
}

export function Illustration({
  name,
  label,
  animate,
  mode = 'once',
  motion = 'none',
  fallbackText,
  className,
}: IllustrationProps) {
  const draw = drawings[name];
  const classes = [
    'ill',
    `m-${motion}`,
    animate ? `is-animating anim-${mode}` : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <svg
      viewBox="0 0 100 100"
      className={classes}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <g className="m-root">{draw ? draw() : <LetterDrawing text={fallbackText ?? name} />}</g>
    </svg>
  );
}
