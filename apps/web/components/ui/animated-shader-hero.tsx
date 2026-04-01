'use client';

import React, { useEffect, useRef } from 'react';

type TrustBadge =
  | string
  | {
      text: string;
      icons?: string[];
    };

type Headline =
  | string
  | {
      line1: string;
      line2?: string;
    };

interface HeroButtons {
  primary?: {
    text: string;
    onClick?: () => void;
  };
  secondary?: {
    text: string;
    onClick?: () => void;
  };
}

interface AnimatedShaderHeroProps {
  trustBadge?: TrustBadge;
  headline?: Headline;
  subtitle?: string;
  buttons?: HeroButtons;
  className?: string;
  contentClassName?: string;
  children?: React.ReactNode;
  shaderSource?: string;
}

interface AnimatedShaderCanvasProps {
  className?: string;
  canvasClassName?: string;
  overlayClassName?: string;
  shaderSource?: string;
  children?: React.ReactNode;
}

export const defaultShaderSource = `#version 300 es
precision highp float;
out vec4 O;
uniform vec2 resolution;
uniform float time;
#define FC gl_FragCoord.xy
#define T time
#define R resolution
#define MN min(R.x,R.y)

float rnd(vec2 p) {
  p = fract(p * vec2(12.9898, 78.233));
  p += dot(p, p + 34.56);
  return fract(p.x * p.y);
}

float noise(in vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  float a = rnd(i);
  float b = rnd(i + vec2(1, 0));
  float c = rnd(i + vec2(0, 1));
  float d = rnd(i + 1.);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float t = 0.;
  float a = 1.;
  mat2 m = mat2(1., -.5, .2, 1.2);
  for (int i = 0; i < 5; i++) {
    t += a * noise(p);
    p *= 2. * m;
    a *= .5;
  }
  return t;
}

float clouds(vec2 p) {
  float d = 1.;
  float t = 0.;
  for (float i = 0.; i < 3.; i++) {
    float a = d * fbm(i * 10. + p.x * .2 + .2 * (1. + i) * p.y + d + i * i + p);
    t = mix(t, d, a);
    d = a;
    p *= 2. / (i + 1.);
  }
  return t;
}

void main(void) {
  vec2 uv = (FC - .5 * R) / MN;
  vec2 st = uv * vec2(2., 1.);
  vec3 col = vec3(0.);
  float bg = clouds(vec2(st.x + T * .5, -st.y));
  uv *= 1. - .3 * (sin(T * .2) * .5 + .5);
  for (float i = 1.; i < 12.; i++) {
    uv += .1 * cos(i * vec2(.1 + .01 * i, .8) + i * i + T * .5 + .1 * uv.x);
    vec2 p = uv;
    float d = length(p);
    col += .00125 / d * (cos(sin(i) * vec3(1., 2., 3.)) + 1.);
    float b = noise(i + p + bg * 1.731);
    col += .002 * b / length(max(p, vec2(b * p.x * .02, p.y)));
    col = mix(col, vec3(bg * .25, bg * .137, bg * .05), d);
  }
  O = vec4(col, 1.);
}`;

class ShaderRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;
  private readonly vertexSrc = `#version 300 es
precision highp float;
in vec4 position;
void main() {
  gl_Position = position;
}`;
  private readonly vertices = [-1, 1, -1, -1, 1, 1, 1, -1];
  private program: WebGLProgram | null = null;
  private vertexShader: WebGLShader | null = null;
  private fragmentShader: WebGLShader | null = null;
  private buffer: WebGLBuffer | null = null;
  private scale: number;

  constructor(canvas: HTMLCanvasElement, scale: number) {
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      throw new Error('WebGL2 is not available');
    }

    this.canvas = canvas;
    this.gl = gl;
    this.scale = scale;
    this.gl.viewport(0, 0, canvas.width * scale, canvas.height * scale);
  }

  test(source: string) {
    const shader = this.gl.createShader(this.gl.FRAGMENT_SHADER);
    if (!shader) {
      return 'Unable to create fragment shader';
    }

    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    const result = this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)
      ? null
      : this.gl.getShaderInfoLog(shader);

    this.gl.deleteShader(shader);
    return result;
  }

  private compile(shader: WebGLShader, source: string) {
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      throw new Error(this.gl.getShaderInfoLog(shader) || 'Shader compilation failed');
    }
  }

  updateScale(scale: number) {
    this.scale = scale;
    this.gl.viewport(0, 0, this.canvas.width * scale, this.canvas.height * scale);
  }

  reset() {
    if (this.program) {
      if (this.vertexShader) {
        this.gl.detachShader(this.program, this.vertexShader);
        this.gl.deleteShader(this.vertexShader);
      }
      if (this.fragmentShader) {
        this.gl.detachShader(this.program, this.fragmentShader);
        this.gl.deleteShader(this.fragmentShader);
      }
      this.gl.deleteProgram(this.program);
    }

    if (this.buffer) {
      this.gl.deleteBuffer(this.buffer);
    }

    this.program = null;
    this.vertexShader = null;
    this.fragmentShader = null;
    this.buffer = null;
  }

  setup(source: string) {
    this.vertexShader = this.gl.createShader(this.gl.VERTEX_SHADER);
    this.fragmentShader = this.gl.createShader(this.gl.FRAGMENT_SHADER);

    if (!this.vertexShader || !this.fragmentShader) {
      throw new Error('Unable to create WebGL shaders');
    }

    this.compile(this.vertexShader, this.vertexSrc);
    this.compile(this.fragmentShader, source);

    this.program = this.gl.createProgram();
    if (!this.program) {
      throw new Error('Unable to create WebGL program');
    }

    this.gl.attachShader(this.program, this.vertexShader);
    this.gl.attachShader(this.program, this.fragmentShader);
    this.gl.linkProgram(this.program);

    if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
      throw new Error(this.gl.getProgramInfoLog(this.program) || 'Shader link failed');
    }

    this.buffer = this.gl.createBuffer();
    if (!this.buffer) {
      throw new Error('Unable to create WebGL buffer');
    }

    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(this.vertices), this.gl.STATIC_DRAW);

    const position = this.gl.getAttribLocation(this.program, 'position');
    this.gl.enableVertexAttribArray(position);
    this.gl.vertexAttribPointer(position, 2, this.gl.FLOAT, false, 0, 0);
  }

  render(now: number) {
    if (!this.program) {
      return;
    }

    const resolution = this.gl.getUniformLocation(this.program, 'resolution');
    const time = this.gl.getUniformLocation(this.program, 'time');

    this.gl.clearColor(0, 0, 0, 1);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    this.gl.useProgram(this.program);
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.buffer);
    this.gl.uniform2f(resolution, this.canvas.width, this.canvas.height);
    this.gl.uniform1f(time, now * 0.001);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }
}

function normalizeBadge(trustBadge?: TrustBadge) {
  if (!trustBadge) {
    return null;
  }

  if (typeof trustBadge === 'string') {
    return { text: trustBadge, icons: [] as string[] };
  }

  return { text: trustBadge.text, icons: trustBadge.icons || [] };
}

function normalizeHeadline(headline?: Headline) {
  if (!headline) {
    return { line1: '', line2: '' };
  }

  if (typeof headline === 'string') {
    const parts = headline.split(' ');
    const midpoint = Math.ceil(parts.length / 2);
    return {
      line1: parts.slice(0, midpoint).join(' '),
      line2: parts.slice(midpoint).join(' '),
    };
  }

  return {
    line1: headline.line1,
    line2: headline.line2 || '',
  };
}

export function AnimatedShaderCanvas({
  className = '',
  canvasClassName = '',
  overlayClassName = '',
  shaderSource = defaultShaderSource,
  children,
}: AnimatedShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const rendererRef = useRef<ShaderRenderer | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const resize = () => {
      const dpr = Math.max(1, 0.5 * window.devicePixelRatio);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      rendererRef.current?.updateScale(dpr);
    };

    try {
      const dpr = Math.max(1, 0.5 * window.devicePixelRatio);
      const renderer = new ShaderRenderer(canvas, dpr);
      rendererRef.current = renderer;

      resize();
      if (renderer.test(shaderSource) === null) {
        renderer.setup(shaderSource);
      }

      const loop = (now: number) => {
        renderer.render(now);
        animationFrameRef.current = requestAnimationFrame(loop);
      };

      animationFrameRef.current = requestAnimationFrame(loop);
      window.addEventListener('resize', resize);

      return () => {
        window.removeEventListener('resize', resize);
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        renderer.reset();
        rendererRef.current = null;
      };
    } catch (error) {
      console.error(error);
      return;
    }
  }, [shaderSource]);

  return (
    <div className={`relative overflow-hidden bg-black ${className}`}>
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full touch-none object-cover ${canvasClassName}`}
      />
      {overlayClassName ? <div className={`absolute inset-0 ${overlayClassName}`} /> : null}
      {children}
    </div>
  );
}

export function AnimatedShaderHero({
  trustBadge,
  headline,
  subtitle = '',
  buttons,
  className = '',
  contentClassName = '',
  children,
  shaderSource = defaultShaderSource,
}: AnimatedShaderHeroProps) {

  const badge = normalizeBadge(trustBadge);
  const heading = normalizeHeadline(headline);

  return (
    <section className={`relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-black ${className}`}>
      <AnimatedShaderCanvas
        className="absolute inset-0"
        shaderSource={shaderSource}
        overlayClassName="bg-[radial-gradient(circle_at_top,rgba(255,185,80,0.18),transparent_40%),linear-gradient(to_bottom,rgba(0,0,0,0.15),rgba(0,0,0,0.72))]"
      />

      {children ? <div className="absolute inset-0 z-10">{children}</div> : null}

      <div
        className={`relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center px-6 text-center text-white sm:px-8 ${contentClassName}`}
      >
        {badge ? (
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-200/20 bg-orange-500/10 px-5 py-2 text-sm text-orange-100/90 backdrop-blur-md">
            {badge.icons.length > 0 ? (
              <div className="flex items-center gap-1 text-orange-300">
                {badge.icons.map((icon, index) => (
                  <span key={`${icon}-${index}`}>{icon}</span>
                ))}
              </div>
            ) : null}
            <span>{badge.text}</span>
          </div>
        ) : null}

        <div className="max-w-5xl space-y-4">
          {heading.line1 ? (
            <h1 className="bg-gradient-to-r from-orange-200 via-yellow-300 to-amber-200 bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-7xl lg:text-8xl">
              {heading.line1}
            </h1>
          ) : null}
          {heading.line2 ? (
            <h2 className="bg-gradient-to-r from-yellow-200 via-orange-300 to-red-300 bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-7xl lg:text-8xl">
              {heading.line2}
            </h2>
          ) : null}
        </div>

        {subtitle ? (
          <p className="mt-8 max-w-3xl text-base leading-7 text-orange-50/80 sm:text-xl sm:leading-8">
            {subtitle}
          </p>
        ) : null}

        {buttons ? (
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            {buttons.primary ? (
              <button
                type="button"
                onClick={buttons.primary.onClick}
                className="rounded-full bg-gradient-to-r from-orange-400 to-yellow-300 px-8 py-4 text-base font-semibold text-black transition-transform duration-300 hover:scale-[1.03]"
              >
                {buttons.primary.text}
              </button>
            ) : null}
            {buttons.secondary ? (
              <button
                type="button"
                onClick={buttons.secondary.onClick}
                className="rounded-full border border-orange-100/20 bg-white/5 px-8 py-4 text-base font-semibold text-orange-50 backdrop-blur-sm transition-colors duration-300 hover:bg-white/10"
              >
                {buttons.secondary.text}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default AnimatedShaderHero;
