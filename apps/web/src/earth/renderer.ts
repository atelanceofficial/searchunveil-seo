import { FRAGMENT, VERTEX } from './shader.ts';
import type { Spot } from './sun.ts';

const RADIAN = Math.PI / 180;

export interface EarthLook {
  /** The place in the middle of the picture. */
  readonly over: Spot;
  /** The place where the sun stands overhead. */
  readonly sun: Spot;
  /** How far the clouds have moved, in degrees. */
  readonly drift: number;
}

export interface Earth {
  /** The globe's centre and radius, in the canvas's own pixels, measured from the top left. */
  readonly place: (x: number, y: number, radius: number) => void;
  readonly draw: (look: EarthLook) => void;
  readonly dispose: () => void;
}

export interface EarthPictures {
  readonly day: string;
  readonly night: string;
  readonly clouds: string;
}

type Vector = readonly [number, number, number];

function towards({ latitude, longitude }: Spot): Vector {
  const high = latitude * RADIAN;
  const around = longitude * RADIAN;
  return [Math.cos(high) * Math.sin(around), Math.sin(high), Math.cos(high) * Math.cos(around)];
}

/** Rows of the turn from the Earth's axes to the picture's: right, up and towards the camera. */
function axes({ latitude, longitude }: Spot): readonly [Vector, Vector, Vector] {
  const high = latitude * RADIAN;
  const around = longitude * RADIAN;
  return [
    [Math.cos(around), 0, -Math.sin(around)],
    [-Math.sin(high) * Math.sin(around), Math.cos(high), -Math.sin(high) * Math.cos(around)],
    towards({ latitude, longitude }),
  ];
}

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function failure(what: string): Error {
  return new Error(`The globe cannot be drawn here: ${what}`);
}

async function picture(url: string, signal: AbortSignal): Promise<ImageBitmap> {
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  await image.decode();
  signal.throwIfAborted();
  // Decoded away from the page's own thread, so nothing stutters while the maps arrive.
  return createImageBitmap(image, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
}

/** Lets the graphics driver translate the program in the background where it can. */
async function finished(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  signal: AbortSignal,
): Promise<void> {
  const quiet = gl.getExtension('KHR_parallel_shader_compile');
  while (
    quiet !== null &&
    gl.getProgramParameter(program, quiet.COMPLETION_STATUS_KHR) !== true &&
    !gl.isContextLost()
  ) {
    await new Promise((resolve) => setTimeout(resolve, 16));
    signal.throwIfAborted();
  }
  if (gl.getProgramParameter(program, gl.LINK_STATUS) === true) return;
  const shaders = gl.getAttachedShaders(program) ?? [];
  const notes = shaders.map((shader) => gl.getShaderInfoLog(shader) ?? '').join('\n');
  throw failure(notes.trim() || (gl.getProgramInfoLog(program) ?? 'no reason given'));
}

/**
 * Draws the Earth on a canvas with the graphics processor. Rejects when the device has no
 * suitable one; the page then keeps its still picture.
 */
export async function createEarth(
  canvas: HTMLCanvasElement,
  pictures: EarthPictures,
  signal: AbortSignal,
): Promise<Earth> {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  });
  if (gl === null) throw failure('no WebGL 2');
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(kind);
    if (shader === null) throw failure('the context was lost');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  const loading = [pictures.day, pictures.night, pictures.clouds].map((url) =>
    picture(url, signal),
  );
  let maps: readonly ImageBitmap[];
  try {
    [maps] = await Promise.all([Promise.all(loading), finished(gl, program, signal)]);
    signal.throwIfAborted();
  } catch (error) {
    // Nobody gets an Earth to dispose of, so what it would have held is let go here.
    for (const map of loading) {
      void map.then(
        (bitmap) => {
          bitmap.close();
        },
        () => undefined,
      );
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    throw error;
  }
  gl.useProgram(program);

  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  const textures = maps.map((map, unit) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (unit === 0) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, map);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, map);
    }
    map.close();
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (sharp !== null) {
      const most = gl.getParameter(sharp.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number;
      gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, most));
    }
    return texture;
  });
  const slot = (name: string) => gl.getUniformLocation(program, name);
  const slots = {
    globe: slot('globe'),
    sun: slot('sun'),
    middle: slot('middle'),
    radius: slot('radius'),
    drift: slot('drift'),
  };
  ['day', 'night', 'clouds'].forEach((name, unit) => {
    gl.uniform1i(slot(name), unit);
  });
  gl.bindVertexArray(gl.createVertexArray());

  return {
    place: (x, y, radius) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(slots.middle, x, canvas.height - y);
      gl.uniform1f(slots.radius, radius);
    },
    draw: ({ over, sun, drift }) => {
      if (gl.isContextLost()) throw failure('the context was lost');
      const [right, up, near] = axes(over);
      const light = towards(sun);
      // Columns of this matrix are the picture's axes, so it turns the picture into the Earth.
      gl.uniformMatrix3fv(slots.globe, false, [...right, ...up, ...near]);
      gl.uniform3f(slots.sun, dot(right, light), dot(up, light), dot(near, light));
      gl.uniform1f(slots.drift, drift / 360);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => {
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
