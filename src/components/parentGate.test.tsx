import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { seeded } from '../learning/shuffle';
import { GateCorner } from './ParentGate';
import { HOLD_MS, makeGateQuestion } from './parentGate';

describe('parent gate question', () => {
  it('always offers 6 different answers including the right one exactly once', () => {
    const rand = seeded(7);
    for (let i = 0; i < 300; i++) {
      const q = makeGateQuestion(rand);
      expect(q.answer).toBe(q.a + q.b);
      expect(q.options).toHaveLength(6);
      expect(new Set(q.options).size).toBe(6);
      expect(q.options.filter((o) => o === q.answer)).toHaveLength(1);
      expect(q.answer).toBeGreaterThanOrEqual(7);
    }
  });
});

describe('hidden corner', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    location.hash = '#/';
  });
  afterEach(() => vi.useRealTimers());

  it('needs a 3 second hold; a short tap does nothing', () => {
    render(<GateCorner />);
    const corner = screen.getByTestId('gate-corner');
    fireEvent.pointerDown(corner);
    act(() => vi.advanceTimersByTime(HOLD_MS - 500));
    fireEvent.pointerUp(corner);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens the adult question after holding, and the right answer opens the parent area', () => {
    location.hash = '#/';
    render(<GateCorner />);
    const corner = screen.getByTestId('gate-corner');
    fireEvent.pointerDown(corner);
    act(() => vi.advanceTimersByTime(HOLD_MS));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    const [a, b] = screen
      .getByTestId('gate-sum')
      .textContent!.split('+')
      .map((n) => Number(n.trim()));
    fireEvent.click(screen.getByRole('button', { name: String(a! + b!) }));
    expect(location.hash).toBe('#/parent');
  });

  it('a wrong answer quietly asks a new sum and stays closed to the child', () => {
    render(<GateCorner />);
    fireEvent.pointerDown(screen.getByTestId('gate-corner'));
    act(() => vi.advanceTimersByTime(HOLD_MS));
    const sum = screen.getByTestId('gate-sum').textContent!;
    const [a, b] = sum.split('+').map((n) => Number(n.trim()));
    const wrong = screen
      .getAllByRole('button')
      .find((el) => /^\d+$/.test(el.textContent ?? '') && Number(el.textContent) !== a! + b!)!;
    fireEvent.click(wrong);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(location.hash).not.toBe('#/parent');
  });
});
