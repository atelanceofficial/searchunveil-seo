import type { RefObject } from 'preact';
import { useLayoutEffect, useState } from 'preact/hooks';

// SVGImageElement.decode is available in current WebKit and Chromium, but
// hasn't reached every browser or TypeScript's DOM declarations yet.
type Layer = HTMLImageElement | (SVGImageElement & { decode?: () => Promise<void> });

async function ready(layer: Layer, signal: AbortSignal): Promise<boolean> {
  // Explicitly decoding an off-screen lazy image would force an early download.
  // Wait for the browser to load it, also handling a hit in the image cache.
  if (layer instanceof window.HTMLImageElement ? !layer.complete : !layer.decode) {
    const loaded = await new Promise<boolean>((resolve) => {
      layer.addEventListener(
        'load',
        () => {
          resolve(true);
        },
        { once: true, signal },
      );
      layer.addEventListener(
        'error',
        () => {
          resolve(false);
        },
        { once: true, signal },
      );
    });
    if (!loaded || signal.aborted) return false;
  }
  if (layer instanceof window.HTMLImageElement && !layer.naturalWidth) return false;
  try {
    await layer.decode?.();
    return true;
  } catch {
    return false;
  }
}

/** Keep a fixed scene concealed from the server render through its first complete frame. */
export function useSceneImages(root: RefObject<Element | null>) {
  const [layers, setLayers] = useState<readonly boolean[] | null>(null);
  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    const controller = new window.AbortController();
    const pending = Array.from(node.querySelectorAll<Layer>('img, image'), (layer) =>
      ready(layer, controller.signal),
    );
    void Promise.all(pending).then((results) => {
      if (!controller.signal.aborted) setLayers(results);
    });
    return () => {
      controller.abort();
    };
  }, [root]);
  return layers;
}
