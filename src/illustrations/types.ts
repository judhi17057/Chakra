import type { JSX } from 'react';

/** A drawing returns SVG shapes for a 100 x 100 grid. */
export type Drawing = () => JSX.Element;
export type Drawings = Record<string, Drawing>;
