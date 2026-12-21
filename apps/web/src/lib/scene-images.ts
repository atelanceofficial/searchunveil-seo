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
    const deferred = Array.from(node.querySelectorAll<HTMLImageElement>('img[data-src]'));
    let observer: IntersectionObserver | undefined;
    const load = () => {
      observer?.disconnect();
      for (const image of deferred) {
        const url = image.dataset['src'];
        if (url && !image.hasAttribute('src')) image.src = url;
      }
      const pending = Array.from(node.querySelectorAll<Layer>('img, image'), (layer) =>
        ready(layer, controller.signal),
      );
      void Promise.all(pending).then((results) => {
        if (!controller.signal.aborted) setLayers(results);
      });
    };
    // Browsers may fetch lazy images several screens away, before the sample
    // report has taken its space. Hold those photographs until the reader approaches.
    if (deferred.length && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) load();
        },
        { rootMargin: '520px 0px' },
      );
      observer.observe(node);
    } else {
      load();
    }
    return () => {
      observer?.disconnect();
      controller.abort();
    };
  }, [root]);
  return layers;
}
