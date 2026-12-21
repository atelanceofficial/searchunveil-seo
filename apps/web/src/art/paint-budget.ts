/** Let taps, typing and painting through while preparing a large, static layer.
 * Check between scan lines, never once per pixel or during a live animation. */
export function paintBudget(signal?: AbortSignal) {
  let start = performance.now();
  return async () => {
    signal?.throwIfAborted();
    if (performance.now() - start < 6) return;
    const task = (
      globalThis as {
        scheduler?: { yield?: () => Promise<void> };
      }
    ).scheduler;
    if (task?.yield) await task.yield();
    else {
      // A task boundary without nested timer clamping on WebKit.
      await new Promise<void>((resolve) => {
        const channel = new MessageChannel();
        channel.port1.onmessage = () => {
          channel.port1.close();
          channel.port2.close();
          resolve();
        };
        channel.port2.postMessage(null);
      });
    }
    signal?.throwIfAborted();
    start = performance.now();
  };
}
