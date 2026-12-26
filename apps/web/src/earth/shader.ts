/**
 * The Earth as a camera far above it would see it. Every point of the picture follows a ray of
 * light: down through the air, to sea, land or cloud, and on to the sun. The air scatters blue
 * light more than red, so the sky's thin blue edge and the warm light of dawn and dusk come out
 * of the calculation; neither is painted.
 */
export const VERTEX = `#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.);
}`;

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform sampler2D day, night, clouds;
uniform mat3 globe;    // from the picture's axes to the Earth's
uniform vec3 sun;      // towards the sun, in the picture's axes
uniform vec2 middle;   // of the globe, in pixels
uniform float radius;  // of the globe, in pixels
uniform float drift;   // of the clouds, in turns
out vec4 color;

const float PI = 3.14159265;
const float FAR = 4.2;                 // the camera's distance from the centre, in Earth radii
const float KM = 1.35 / 6371.;         // the air is drawn a third deeper than it is
const float TOP = 1. + 78. * KM;
const float RAY_HIGH = 8., HAZE_HIGH = 1.3;
const vec3 RAY = vec3(5.802, 13.558, 33.1) * 1e-3 / 1.35;
const vec3 OZONE = vec3(.650, 1.881, .085) * 1.6e-3 / 1.35;
const float HAZE = 3.2e-3 / 1.35;
const vec3 LIGHT = vec3(1., .975, .94) * 19.;
const int STEPS = 12;

// Optical depth from a height to space. Approximation of the Chapman function, C. Schüler.
float chapman(float x, float h, float c) {
  float s = sqrt(x + h);
  if (c >= 0.) return s / (s * c + 1.) * exp(-h);
  float low = sqrt(max(0., 1. - c * c)) * (x + h), t = sqrt(low);
  return 2. * t * exp(min(x - low, 60.)) - s / (1. - s * c) * exp(-h);
}

// The share of sunlight that reaches a point in the air.
vec3 sunlight(vec3 at) {
  float r = length(at), c = dot(at, sun) / r, h = max(0., r - 1.) / KM;
  float air = chapman(1. / (KM * RAY_HIGH), h / RAY_HIGH, c) * RAY_HIGH;
  float haze = chapman(1. / (KM * HAZE_HIGH), h / HAZE_HIGH, c) * HAZE_HIGH;
  return exp(-min((RAY + OZONE) * air + HAZE * 1.1 * haze, vec3(60.)));
}

vec2 place(vec3 p) {
  return vec2(atan(p.x, p.z) / (2. * PI) + .5, acos(clamp(p.y, -1., 1.)) / PI);
}

float grain(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));
}

vec3 film(vec3 x) {
  x = max(vec3(0.), x);
  return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.);
}

void main() {
  vec2 p = (gl_FragCoord.xy - middle) / radius;
  if (dot(p, p) > 1.075) discard;
  vec3 eye = vec3(0., 0., FAR);
  vec3 ray = normalize(vec3(p / sqrt(FAR * FAR - 1.), -1.));
  float along = -dot(eye, ray);
  float nearest = length(eye + ray * along);
  // One pixel of the globe's edge is mixed, so the outline is smooth.
  float solid = clamp((1. - nearest) * radius + .5, 0., 1.);
  float halfTop = sqrt(max(0., TOP * TOP - nearest * nearest));
  if (halfTop == 0.) discard;
  float halfGlobe = sqrt(max(0., 1. - nearest * nearest));
  float start = along - halfTop, end = mix(along + halfTop, along - halfGlobe, solid);

  // Light scattered towards the camera on the way.
  float mu = dot(ray, sun);
  float rayPhase = .0596831 * (1. + mu * mu);
  float g = .76;
  float hazePhase = .1193662 * (1. - g * g) * (1. + mu * mu)
    / ((2. + g * g) * pow(1. + g * g - 2. * g * mu, 1.5));
  float stride = (end - start) / float(STEPS);
  vec3 lost = vec3(0.), scattered = vec3(0.);
  for (int i = 0; i < STEPS; i++) {
    vec3 at = eye + ray * (start + (float(i) + .5) * stride);
    float h = max(0., length(at) - 1.) / KM, wide = stride / KM;
    float air = exp(-h / RAY_HIGH) * wide, haze = exp(-h / HAZE_HIGH) * wide;
    vec3 step = (RAY + OZONE) * air + HAZE * 1.1 * haze;
    vec3 arrives = sunlight(at) * exp(-(lost + step * .5));
    scattered += arrives * (RAY * air * (rayPhase + .012) + HAZE * haze * hazePhase);
    lost += step;
  }
  scattered *= LIGHT * .8;
  vec3 through = exp(-lost);

  vec3 seen = vec3(0.);
  if (solid > 0.) {
    vec3 up = normalize(eye + ray * (along - halfGlobe));
    vec3 e = globe * up, s = globe * sun;
    float high = dot(up, sun);
    vec2 uv = place(e);
    vec2 dx = dFdx(uv), dy = dFdy(uv);
    dx.x -= round(dx.x); dy.x -= round(dy.x);
    dx = clamp(dx, -.02, .02); dy = clamp(dy, -.02, .02);

    vec3 ground = textureGrad(day, uv, dx, dy).rgb;
    float water = smoothstep(1.15, 1.9, (ground.b + .0004) / (ground.r + .0004))
      * (1. - smoothstep(.05, .16, ground.r));

    // Clouds float above the ground: seen from the side they shift, and they cast shade.
    vec3 above = normalize(eye + ray * (along - sqrt(max(0., 1.0032 * 1.0032 - nearest * nearest))));
    vec3 ce = globe * above;
    vec2 cuv = place(ce) + vec2(drift, 0.);
    float cover = textureGrad(clouds, cuv, dx, dy).r;
    vec3 east = normalize(vec3(ce.z, 0., -ce.x) + 1e-5), north = cross(ce, east);
    float pixel = max(1. / 2048., length(dx) * .9);
    float slope = 1. / max(.12, length(ce.xz));
    float ew = textureGrad(clouds, cuv + vec2(pixel * slope, 0.), dx, dy).r
      - textureGrad(clouds, cuv - vec2(pixel * slope, 0.), dx, dy).r;
    float ns = textureGrad(clouds, cuv - vec2(0., pixel * 2.), dx, dy).r
      - textureGrad(clouds, cuv + vec2(0., pixel * 2.), dx, dy).r;
    vec3 bank = normalize(ce - (east * ew + north * ns) * .34);

    vec3 lean = (s - e * high) / max(.16, high);
    float shade = textureGrad(clouds, place(normalize(e + lean * .0030)) + vec2(drift, 0.), dx, dy).r;
    vec3 direct = sunlight(up * 1.0001) * LIGHT;
    float open = smoothstep(-.16, .30, high);
    vec3 sky = vec3(.20, .36, .72) * open * .7;

    float lit = max(0., high);
    vec3 surface = ground / PI * (direct * lit * (1. - .72 * shade) + sky * 1.6);
    // The sea mirrors the sun as a broad, rippled glitter.
    vec3 h = normalize(sun - ray);
    float nh = max(0., dot(up, h)), rough = .17;
    float d = nh * nh * (rough * rough - 1.) + 1.;
    float mirror = rough * rough / (PI * d * d);
    float edge = .02 + .98 * pow(1. - max(0., dot(h, -ray)), 5.);
    float view = max(.05, dot(up, -ray));
    float glitter = mirror * edge / (4. * max(lit, .05) * view) * lit;
    surface += water * direct * min(glitter, .085) * (1. - .8 * shade);
    surface += water * sky * pow(1. - view, 4.) * .10;

    float warm = max(0., dot(bank, s)) * .82 + lit * .18;
    vec3 white = vec3(.80) / PI * (direct * warm + sky * 2.1);
    float thick = cover * cover * (3. - 2. * cover) * .4 + cover * .6;
    seen = mix(surface, white, min(.96, thick));

    // On the night side only what people light, dimmed by the clouds above it.
    float dark = smoothstep(.03, -.14, high);
    float lamps = textureGrad(night, uv, dx, dy).r;
    seen += vec3(1., .69, .38) * lamps * lamps * dark * (1. - .85 * cover) * .85;
    seen += (ground * .4 + cover * vec3(.05, .06, .08)) * vec3(.10, .13, .20) * dark * .16;
  }

  vec3 light = film((scattered + seen * through * solid) * .40);
  light = pow(light, vec3(1. / 2.2));
  // The night side is as dark as the page behind it, never darker.
  vec3 page = vec3(6., 11., 19.) / 255. * solid;
  light = sqrt(light * light + page * page);
  light += (grain(gl_FragCoord.yx + 17.) - .5) / 255.;
  float air = max(light.r, max(light.g, light.b));
  color = vec4(light, max(solid, min(1., air)));
}`;
