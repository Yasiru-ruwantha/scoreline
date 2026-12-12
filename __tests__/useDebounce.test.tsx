import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import useDebounce from '../src/features/teams/hooks/useDebounce';

// Small component that exposes the debounced value so we can read it.
let latest = '';
function Probe({ value }: { value: string }) {
  latest = useDebounce(value, 400);
  return null;
}

describe('useDebounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('keeps the old value until the delay has passed', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Probe value="a" />);
    });
    expect(latest).toBe('a');

    // Update and clock are separate act() calls: React only starts the
    // hook's timer when the first act() finishes.
    await ReactTestRenderer.act(async () => {
      renderer.update(<Probe value="ab" />);
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(399);
    });
    expect(latest).toBe('a'); // not yet

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(latest).toBe('ab'); // 400 ms passed
  });

  it('restarts the timer when the value changes again (only the last value wins)', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<Probe value="a" />);
    });

    await ReactTestRenderer.act(async () => {
      renderer.update(<Probe value="ar" />);
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(300);
    });
    await ReactTestRenderer.act(async () => {
      renderer.update(<Probe value="ars" />);
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(300); // 600 ms total, but only 300 since the last change
    });
    expect(latest).toBe('a');

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(100);
    });
    expect(latest).toBe('ars'); // "ar" was skipped entirely
  });
});
