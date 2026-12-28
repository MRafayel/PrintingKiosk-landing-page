import {
  Color,
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
  type CanvasTexture,
} from "three";
import { avoid, blockersFor, confine, placeFreely, type Arena, type Body, type Rect } from "./physics";
import { createSheetTextures } from "./sheet-texture";

/** Camera: a long lens straight on, `CAMERA_DISTANCE` from the plane the page content sits on. */
const FIELD_OF_VIEW = 32;
const CAMERA_DISTANCE = 10;

/** Height of a sheet for a width of 1 (A4). */
const SHEET_RATIO = 1.414;
/** How many pages are adrift, and below which canvas width the smaller count is used. */
const SHEET_COUNT = { wide: 9, narrow: 5 } as const;
const NARROW_BELOW_PX = 720;
/** Width of a page in world units, and how far behind the content plane it floats. */
const SHEET_SIZE = { min: 0.6, max: 1.05 } as const;
const SHEET_DEPTH = { near: -0.6, far: -6.5 } as const;
/** Pages are full size when the view is at least this wide (world units), and shrink with it down to a floor. */
const FULL_SIZE_VIEW_WIDTH = 7.5;
const SMALLEST_SIZE_SCALE = 0.4;

/** Drift speed along each axis of the content plane, in world units a second. */
const DRIFT = { min: 0.09, max: 0.24 } as const;
/** How quickly a page settles back into its drift after a push or a bounce. */
const SETTLE_RATE = 0.9;
/** A page's collision circle, as a share of its width: just past its corners, so no corner reaches an obstacle. */
const BODY_RADIUS = 0.9;
/** How hard a bounce spins a page, in radians a second, and how quickly the spin dies. */
const BOUNCE_SPIN = 0.5;
const SPIN_DAMPING = 1.6;

/** Reach and strength of the pointer's push, in world units. */
const POINTER_REACH = 1.7;
const POINTER_PUSH = 7;
/** Opacity of a page behind guarded text, and how wide the fade around it is. */
const GUARDED_OPACITY = 0.16;
const GUARD_SOFTNESS = 0.45;
/** How long a page takes to appear when the scene starts. */
const FADE_IN_SECONDS = 1.4;
/** Longest step the simulation takes, so a paused tab does not teleport pages. */
const MAX_STEP = 1 / 30;

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vec3 bent = position;
    float wave = sin(position.y * 2.4 + uTime * 1.3 + uPhase) + sin(position.x * 3.1 + uTime * 0.9 + uPhase * 1.7);
    bent.z += wave * 0.045 + position.x * position.x * 0.22;
    vec4 viewPosition = modelViewMatrix * vec4(bent, 1.0);
    vViewPosition = viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uFog;
  uniform vec3 uFogColor;
  varying vec2 vUv;
  varying vec3 vViewPosition;

  void main() {
    // Face normal from the bent surface, always turned towards the viewer.
    vec3 normal = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
    float light = clamp(dot(normal, normalize(vec3(-0.35, 0.62, 0.7))), 0.0, 1.0);
    vec3 paper = gl_FrontFacing ? texture2D(uMap, vUv).rgb : vec3(0.92, 0.955, 1.0);
    vec3 color = paper * (0.7 + 0.36 * light);
    gl_FragColor = vec4(mix(color, uFogColor, uFog), uOpacity);
  }
`;

/** A rectangle in CSS pixels, as `getBoundingClientRect` gives it. */
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PaperFieldOptions {
  /** Elements pages must not cross: they bounce off them. */
  getObstacles: () => Box[];
  /** The element pages stay below (the header), or null. */
  getCeiling: () => Box | null;
  /** The element pages stay above (the ticker), or null. */
  getFloor: () => Box | null;
  /** Text pages may pass behind, turning faint while they do. */
  getGuards: () => Box[];
  /** The colour far pages fade towards: the backdrop's. */
  fogColor: string;
}

export interface PaperField {
  /** Stops or resumes the render loop (off screen, hidden tab). */
  setRunning(running: boolean): void;
  dispose(): void;
}

interface Sheet {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  /** Width in world units at full size; height follows from the paper ratio. */
  size: number;
  /** How much larger than its true size the page looks on the content plane. */
  perspective: number;
  /** Where the page is on the content plane and how it is moving there. */
  body: Body;
  /** False until the page has been given a free spot to start from. */
  placed: boolean;
  /** Resting tilt, and how far and how fast the page rocks around it. */
  tilt: Vector3;
  rock: Vector3;
  rockSpeed: Vector3;
  /** Turn in the page's own plane, set off by bounces. */
  roll: number;
  spin: number;
  phase: number;
  age: number;
}

function random(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randomSign(): number {
  return Math.random() < 0.5 ? -1 : 1;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(Math.max((value - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

/**
 * The hero's loose pages: a small WebGL scene drawn on `canvas`, behind the
 * page's content.
 *
 * A few sheets drift slowly through the hero at different depths. They stay
 * between the header and the ticker: a page that reaches an edge, or an
 * element marked as an obstacle, bounces softly and drifts off another way
 * (see `physics`). Behind guarded text a page turns faint, and the pointer
 * pushes nearby pages aside.
 * Everything is sized from the canvas's CSS box, so the scene lines up
 * with the page whatever the viewport.
 *
 * Returns null when WebGL is not available.
 */
export function createPaperField(canvas: HTMLCanvasElement, options: PaperFieldOptions): PaperField | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return null;
  }

  const scene = new Scene();
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 60);
  camera.position.z = CAMERA_DISTANCE;
  const textures: CanvasTexture[] = createSheetTextures(renderer.capabilities.getMaxAnisotropy());
  const geometry = new PlaneGeometry(1, SHEET_RATIO, 10, 14);
  const fogColor = new Color(options.fogColor);

  /** Size of the visible area on the content plane, in world units. */
  const view = { width: 1, height: 1 };
  const pointer = { x: 0, y: 0, active: false };
  const sheets: Sheet[] = [];
  /** Pages are drawn smaller in a narrow hero, so they stay in proportion to it. */
  let sizeScale = 1;

  let running = false;
  let frame = 0;
  let lastTime = 0;
  let clock = 0;

  function createSheet(index: number, count: number): Sheet {
    const material = new ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: DoubleSide,
      transparent: true,
      uniforms: {
        uMap: { value: textures[index % textures.length] },
        uTime: { value: 0 },
        uPhase: { value: random(0, Math.PI * 2) },
        uOpacity: { value: 0 },
        uFog: { value: 0 },
        uFogColor: { value: fogColor },
      },
    });
    const mesh = new Mesh(geometry, material);
    // Spread the pages evenly through the depth, nearest last so it is drawn on top.
    const depth = SHEET_DEPTH.far + ((index + Math.random() * 0.6) / count) * (SHEET_DEPTH.near - SHEET_DEPTH.far);
    const driftX = randomSign() * random(DRIFT.min, DRIFT.max);
    const driftY = randomSign() * random(DRIFT.min, DRIFT.max);
    mesh.position.z = depth;
    mesh.renderOrder = index;
    scene.add(mesh);

    return {
      mesh,
      size: random(SHEET_SIZE.min, SHEET_SIZE.max),
      perspective: CAMERA_DISTANCE / (CAMERA_DISTANCE - depth),
      body: { x: 0, y: 0, velocityX: driftX, velocityY: driftY, driftX, driftY, radius: 0 },
      placed: false,
      tilt: new Vector3(random(-0.5, 0.15), random(-0.55, 0.55), random(-0.4, 0.4)),
      rock: new Vector3(random(0.18, 0.4), random(0.25, 0.6), random(0.1, 0.3)),
      rockSpeed: new Vector3(random(0.5, 0.9), random(0.35, 0.7), random(0.3, 0.6)),
      roll: 0,
      spin: 0,
      phase: random(0, Math.PI * 2),
      age: 0,
    };
  }

  /** A box in CSS pixels as edges on the content plane. */
  function toWorld(box: Box, bounds: DOMRect): Rect {
    const scale = view.width / bounds.width;
    const left = (box.left - bounds.left - bounds.width / 2) * scale;
    const top = (bounds.top + bounds.height / 2 - box.top) * scale;
    return { left, right: left + box.width * scale, top, bottom: top - box.height * scale };
  }

  /** Where pages may be right now: the hero, below the header and above the ticker. */
  function arenaIn(bounds: DOMRect): Arena {
    const halfWidth = view.width / 2;
    const halfHeight = view.height / 2;
    const ceilingBox = options.getCeiling();
    const floorBox = options.getFloor();
    const ceiling = ceilingBox ? toWorld(ceilingBox, bounds).bottom : Infinity;
    const floor = floorBox ? toWorld(floorBox, bounds).top : -Infinity;
    return {
      left: -halfWidth,
      right: halfWidth,
      top: Math.min(halfHeight, ceiling),
      bottom: Math.max(-halfHeight, floor),
      solidTop: ceiling < halfHeight,
      solidBottom: floor > -halfHeight,
    };
  }

  /** How far inside `box` a point is: 0 outside, 1 well inside, easing over the softness around its edge. */
  function insideAmount(x: number, y: number, box: Rect): number {
    const insideX = Math.min(x - box.left, box.right - x) + GUARD_SOFTNESS;
    const insideY = Math.min(y - box.bottom, box.top - y) + GUARD_SOFTNESS;
    return smoothstep(0, GUARD_SOFTNESS * 2, Math.min(insideX, insideY));
  }

  function step(sheet: Sheet, delta: number, arena: Arena, obstacles: Rect[], guards: Rect[]) {
    const { mesh, body } = sheet;
    const uniforms = mesh.material.uniforms;
    const size = sheet.size * sizeScale;
    body.radius = size * sheet.perspective * BODY_RADIUS;
    if (!sheet.placed) {
      placeFreely(body, arena, obstacles);
      sheet.placed = true;
    }
    sheet.age += delta;

    // Ease towards the drift, with a slow sideways sway.
    const sway = Math.sin(clock * 0.8 + sheet.phase) * 0.1;
    body.velocityX += (body.driftX + sway - body.velocityX) * delta * SETTLE_RATE;
    body.velocityY += (body.driftY - body.velocityY) * delta * SETTLE_RATE;

    if (pointer.active) {
      const offsetX = body.x - pointer.x;
      const offsetY = body.y - pointer.y;
      const distance = Math.hypot(offsetX, offsetY);
      if (distance < POINTER_REACH && distance > 0.001) {
        const push = (1 - distance / POINTER_REACH) ** 2 * POINTER_PUSH * delta;
        body.velocityX += (offsetX / distance) * push;
        body.velocityY += (offsetY / distance) * push;
      }
    }

    body.x += body.velocityX * delta;
    body.y += body.velocityY * delta;
    let struck = confine(body, arena);
    for (const blocker of blockersFor(body, obstacles, arena)) struck = avoid(body, blocker) || struck;
    // One nudge for a real impact; leaning on something never spins a page.
    if (struck) sheet.spin = randomSign() * random(0.4, 1) * BOUNCE_SPIN;

    sheet.spin *= Math.exp(-SPIN_DAMPING * delta);
    sheet.roll += sheet.spin * delta;
    mesh.scale.setScalar(size);
    mesh.position.x = body.x / sheet.perspective;
    mesh.position.y = body.y / sheet.perspective;
    mesh.rotation.set(
      sheet.tilt.x + Math.sin(clock * sheet.rockSpeed.x + sheet.phase) * sheet.rock.x,
      sheet.tilt.y + Math.sin(clock * sheet.rockSpeed.y + sheet.phase * 1.3) * sheet.rock.y,
      sheet.tilt.z + Math.sin(clock * sheet.rockSpeed.z + sheet.phase * 0.7) * sheet.rock.z + sheet.roll,
    );

    let guarded = 0;
    for (const guard of guards) guarded = Math.max(guarded, insideAmount(body.x, body.y, guard));
    const depthFog = smoothstep(SHEET_DEPTH.near, SHEET_DEPTH.far, mesh.position.z);
    uniforms.uTime.value = clock;
    uniforms.uFog.value = 0.12 + depthFog * 0.42 + guarded * 0.3;
    uniforms.uOpacity.value =
      smoothstep(0, FADE_IN_SECONDS, sheet.age) * (0.95 - depthFog * 0.25) * (1 - guarded * (1 - GUARDED_OPACITY));
  }

  function render(time: number) {
    frame = window.requestAnimationFrame(render);
    const delta = Math.min((time - lastTime) / 1000, MAX_STEP);
    lastTime = time;
    clock += delta;

    const bounds = canvas.getBoundingClientRect();
    if (bounds.width > 0) {
      const arena = arenaIn(bounds);
      const obstacles = options.getObstacles().map((box) => toWorld(box, bounds));
      const guards = options.getGuards().map((box) => toWorld(box, bounds));
      for (const sheet of sheets) step(sheet, delta, arena, obstacles, guards);
    }
    renderer.render(scene, camera);
  }

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    const narrow = width < NARROW_BELOW_PX;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrow ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    view.height = 2 * CAMERA_DISTANCE * Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    view.width = view.height * camera.aspect;
    sizeScale = Math.min(1, Math.max(SMALLEST_SIZE_SCALE, view.width / FULL_SIZE_VIEW_WIDTH));

    if (sheets.length === 0) {
      const count = SHEET_COUNT[narrow ? "narrow" : "wide"];
      for (let index = 0; index < count; index += 1) sheets.push(createSheet(index, count));
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * view.width;
    pointer.y = (0.5 - (event.clientY - bounds.top) / bounds.height) * view.height;
    pointer.active = true;
  }

  function onPointerLeave() {
    pointer.active = false;
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);

  return {
    setRunning(next) {
      if (next === running) return;
      running = next;
      if (running) {
        lastTime = performance.now();
        frame = window.requestAnimationFrame(render);
      } else {
        window.cancelAnimationFrame(frame);
      }
    },
    dispose() {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      for (const sheet of sheets) sheet.mesh.material.dispose();
      for (const texture of textures) texture.dispose();
      geometry.dispose();
      renderer.dispose();
    },
  };
}
