import {
  Color,
  DoubleSide,
  Euler,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
  type CanvasTexture,
} from "three";
import { createSheetTextures } from "./sheet-texture";

/** Camera: a long lens straight on, `CAMERA_DISTANCE` from the plane the kiosk sits on. */
const FIELD_OF_VIEW = 32;
const CAMERA_DISTANCE = 10;

/** Height of a sheet for a width of 1 (A4). */
const SHEET_RATIO = 1.414;

/** Pages printed by the kiosk, and far pages that are always adrift for depth. */
const PRINTED_COUNT = { wide: 10, narrow: 6 } as const;
const AMBIENT_COUNT = { wide: 7, narrow: 4 } as const;
const NARROW_BELOW_PX = 720;

/** One page leaves the tray this often while the kiosk prints, in seconds. */
const EMIT_EVERY = 0.85;
/** How long a page takes to slide out of the tray. */
const FEED_SECONDS = 1.25;
/** How long a page takes to turn from lying in the tray to floating. */
const UNFOLD_SECONDS = 2.2;
/** A printed page's width as a share of the tray's. */
const SHEET_TO_TRAY = 0.8;
/** The pose of a page in the tray: lying almost flat, its near edge lower. */
const FEED_TILT = -1.27;
const FEED_DIRECTION = new Vector3(0, -Math.cos(-FEED_TILT), Math.sin(-FEED_TILT));

/** How close to the camera a floating page may come, and how fast it fades at the end. */
const MAX_DEPTH = 3.2;
const FADE_SECONDS = 1.6;
/** Reach and strength of the pointer's push, in world units. */
const POINTER_REACH = 1.7;
const POINTER_PUSH = 7;
/** Opacity of a page behind the copy, so the headline always stays readable. */
const GUARDED_OPACITY = 0.16;
const GUARD_SOFTNESS = 0.7;
/** Far pages never fade with age: they are recycled when they leave the view. */
const AMBIENT_LIFE = 1e9;
/** Longest step the simulation takes, so a paused tab does not teleport pages. */
const MAX_STEP = 1 / 30;

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uBend;
  varying vec2 vUv;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vec3 bent = position;
    float wave = sin(position.y * 2.4 + uTime * 1.3 + uPhase) + sin(position.x * 3.1 + uTime * 0.9 + uPhase * 1.7);
    bent.z += uBend * (wave * 0.045 + position.x * position.x * 0.22);
    vec4 viewPosition = modelViewMatrix * vec4(bent, 1.0);
    vViewPosition = viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uReveal;
  uniform float uFog;
  uniform vec3 uFogColor;
  varying vec2 vUv;
  varying vec3 vViewPosition;

  void main() {
    // The part of the page still inside the printer.
    if (vUv.y > uReveal) discard;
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

/** A rectangle on the kiosk's plane in world units: its centre and its size. */
interface WorldBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PaperFieldOptions {
  /** Where pages leave the kiosk, or null while it is not laid out. */
  getSource: () => Box | null;
  /** The copy that pages must stay faint behind, or null. */
  getGuard: () => Box | null;
  /** The kiosk picture, which far pages pass behind, or null. */
  getOccluder: () => Box | null;
  /** The colour far pages fade towards: the backdrop's. */
  fogColor: string;
}

export interface PaperField {
  /** Pages leave the kiosk only while this is on. */
  setEmitting(emitting: boolean): void;
  /** Stops or resumes the render loop (off screen, hidden tab). */
  setRunning(running: boolean): void;
  dispose(): void;
}

type SheetState = "idle" | "feed" | "float";

interface Sheet {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  state: SheetState;
  /** Seconds in the current state. */
  age: number;
  /** Seconds the page floats before it fades. */
  life: number;
  /** Width in world units; height follows from the paper ratio. */
  size: number;
  velocity: Vector3;
  /** The steady drift the page settles into. */
  wind: Vector3;
  /** Resting tilt, and how far and how fast it rocks around it. */
  tilt: Euler;
  rock: Vector3;
  rockSpeed: Vector3;
  phase: number;
  /** Where the tray was when the page was fed, in world units. */
  origin: Vector3;
  /** Far, faint pages that never came from the kiosk. */
  ambient: boolean;
}

function random(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(Math.max((value - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

/**
 * The hero's flying pages: a small WebGL scene drawn on `canvas`.
 *
 * Pages slide out of the kiosk's tray while it prints, unfold, and drift up
 * and away; a few far ones are always adrift behind them. The pointer
 * pushes nearby pages aside. Everything is sized from the canvas's CSS box,
 * so the scene lines up with the page whatever the viewport.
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

  /** Size of the visible area at the kiosk's plane, in world units. */
  const view = { width: 1, height: 1 };
  const pointer = { x: 0, y: 0, active: false };
  const sheets: Sheet[] = [];
  const feedPose = new Quaternion().setFromEuler(new Euler(FEED_TILT, 0, 0));
  const floatPose = new Quaternion();
  const scratchEuler = new Euler();

  let emitting = false;
  let running = false;
  let frame = 0;
  let lastTime = 0;
  let clock = 0;
  let sinceEmit = EMIT_EVERY;

  function createSheet(ambient: boolean, index: number): Sheet {
    const material = new ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: DoubleSide,
      transparent: true,
      uniforms: {
        uMap: { value: textures[index % textures.length] },
        uTime: { value: 0 },
        uPhase: { value: random(0, Math.PI * 2) },
        uBend: { value: 0 },
        uOpacity: { value: 0 },
        uReveal: { value: 1 },
        uFog: { value: 0 },
        uFogColor: { value: fogColor },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.visible = false;
    scene.add(mesh);
    return {
      mesh,
      state: "idle",
      age: 0,
      life: 0,
      size: 1,
      velocity: new Vector3(),
      wind: new Vector3(),
      tilt: new Euler(),
      rock: new Vector3(),
      rockSpeed: new Vector3(),
      phase: random(0, Math.PI * 2),
      origin: new Vector3(),
      ambient,
    };
  }

  /** A box in CSS pixels as a centre and a size on the kiosk's plane. */
  function toWorld(box: Box): WorldBox {
    const bounds = canvas.getBoundingClientRect();
    const scale = view.width / bounds.width;
    return {
      x: (box.left + box.width / 2 - bounds.left - bounds.width / 2) * scale,
      y: (bounds.top + bounds.height / 2 - box.top - box.height / 2) * scale,
      width: box.width * scale,
      height: box.height * scale,
    };
  }

  function setRocking(sheet: Sheet) {
    sheet.tilt.set(random(-0.5, 0.15), random(-0.55, 0.55), random(-0.4, 0.4));
    sheet.rock.set(random(0.18, 0.4), random(0.25, 0.6), random(0.1, 0.3));
    sheet.rockSpeed.set(random(0.5, 0.9), random(0.35, 0.7), random(0.3, 0.6));
  }

  /** Starts a page sliding out of the tray. */
  function feed(sheet: Sheet): boolean {
    const box = options.getSource();
    if (!box) return false;
    const source = toWorld(box);
    sheet.state = "feed";
    sheet.age = 0;
    sheet.life = random(9, 13);
    sheet.size = source.width * SHEET_TO_TRAY;
    sheet.origin.set(source.x, source.y, 0);
    // Mostly up and a little sideways, so pages clear the kiosk and rise past it.
    // Most pages head for the open side of the hero; one in four goes the other way.
    const open = Math.abs(source.x) > view.width * 0.12 ? -Math.sign(source.x) : Math.sign(Math.random() - 0.5);
    const sideways = Math.random() < 0.75 ? open : -open;
    sheet.wind.set(sideways * random(0.14, 0.55), random(0.26, 0.5), random(0.12, 0.3));
    sheet.velocity.set(0, -0.12, 0.5);
    setRocking(sheet);
    sheet.mesh.visible = true;
    sheet.mesh.quaternion.copy(feedPose);
    sheet.mesh.scale.setScalar(sheet.size);
    return true;
  }

  /** Puts a far page somewhere in view (or just below it), drifting slowly up. */
  function scatter(sheet: Sheet, anywhere: boolean) {
    const depth = random(-7, -2.5);
    const spread = (CAMERA_DISTANCE - depth) / CAMERA_DISTANCE;
    sheet.state = "float";
    sheet.age = UNFOLD_SECONDS;
    sheet.life = AMBIENT_LIFE;
    sheet.size = random(0.55, 0.9);
    sheet.mesh.position.set(
      random(-0.55, 0.55) * view.width * spread,
      (anywhere ? random(-0.5, 0.5) : -0.62) * view.height * spread,
      depth,
    );
    sheet.wind.set(random(-0.1, 0.1), random(0.08, 0.2), 0);
    sheet.velocity.copy(sheet.wind);
    setRocking(sheet);
    sheet.mesh.visible = true;
    sheet.mesh.scale.setScalar(sheet.size);
  }

  function retire(sheet: Sheet) {
    sheet.state = "idle";
    sheet.mesh.visible = false;
  }

  /** How far inside `area` a page is: 0 outside, 1 well inside, easing over `softness` around its edge. */
  function insideAmount(screenX: number, screenY: number, area: WorldBox | null, softness: number): number {
    if (!area) return 0;
    const insideX = area.width / 2 + softness - Math.abs(screenX - area.x);
    const insideY = area.height / 2 + softness - Math.abs(screenY - area.y);
    return smoothstep(0, softness * 2, Math.min(insideX, insideY));
  }

  function step(sheet: Sheet, delta: number, guard: WorldBox | null, occluder: WorldBox | null) {
    const { mesh } = sheet;
    const uniforms = mesh.material.uniforms;
    sheet.age += delta;
    uniforms.uTime.value = clock;

    if (sheet.state === "feed") {
      const progress = Math.min(sheet.age / FEED_SECONDS, 1);
      const eased = 1 - (1 - progress) ** 3;
      const length = sheet.size * SHEET_RATIO;
      // The tray's mouth stays put; the page's leading edge moves away from it.
      mesh.position.copy(sheet.origin).addScaledVector(FEED_DIRECTION, eased * length - length / 2);
      uniforms.uReveal.value = eased;
      uniforms.uOpacity.value = 1;
      uniforms.uBend.value = 0;
      uniforms.uFog.value = 0;
      if (progress === 1) {
        sheet.state = "float";
        sheet.age = 0;
      }
      return;
    }

    // Ease towards the wind, with a slow sideways sway.
    const sway = Math.sin(clock * 0.8 + sheet.phase) * 0.12;
    sheet.velocity.x += (sheet.wind.x + sway - sheet.velocity.x) * delta * 0.9;
    sheet.velocity.y += (sheet.wind.y - sheet.velocity.y) * delta * 0.9;
    sheet.velocity.z += (sheet.wind.z - sheet.velocity.z) * delta * 0.9;

    // Where the page appears on the kiosk's plane, for the pointer and the guard.
    const perspective = CAMERA_DISTANCE / (CAMERA_DISTANCE - mesh.position.z);
    const screenX = mesh.position.x * perspective;
    const screenY = mesh.position.y * perspective;

    if (pointer.active) {
      const offsetX = screenX - pointer.x;
      const offsetY = screenY - pointer.y;
      const distance = Math.hypot(offsetX, offsetY);
      if (distance < POINTER_REACH && distance > 0.001) {
        const push = (1 - distance / POINTER_REACH) ** 2 * POINTER_PUSH * delta;
        sheet.velocity.x += (offsetX / distance) * push;
        sheet.velocity.y += (offsetY / distance) * push;
        sheet.phase += push * 0.6;
      }
    }

    mesh.position.addScaledVector(sheet.velocity, delta);
    if (mesh.position.z > MAX_DEPTH) {
      mesh.position.z = MAX_DEPTH;
      sheet.wind.z = 0;
    }

    // Rock around the resting tilt; a printed page first unfolds from the tray's pose.
    scratchEuler.set(
      sheet.tilt.x + Math.sin(clock * sheet.rockSpeed.x + sheet.phase) * sheet.rock.x,
      sheet.tilt.y + Math.sin(clock * sheet.rockSpeed.y + sheet.phase * 1.3) * sheet.rock.y,
      sheet.tilt.z + Math.sin(clock * sheet.rockSpeed.z + sheet.phase * 0.7) * sheet.rock.z,
    );
    floatPose.setFromEuler(scratchEuler);
    const unfold = smoothstep(0, UNFOLD_SECONDS, sheet.age);
    mesh.quaternion.slerpQuaternions(feedPose, floatPose, unfold);

    const fadeOut = 1 - smoothstep(sheet.life - FADE_SECONDS, sheet.life, sheet.age);
    const depthFog = smoothstep(-1, -7, mesh.position.z);
    const guarded = insideAmount(screenX, screenY, guard, GUARD_SOFTNESS);
    // Far pages are behind the kiosk; the canvas is in front of it, so they fade out there instead.
    const hidden = sheet.ambient ? insideAmount(screenX, screenY, occluder, sheet.size) : 0;
    const base = sheet.ambient ? 0.8 : 1;
    uniforms.uReveal.value = 1;
    uniforms.uBend.value = unfold;
    uniforms.uFog.value = sheet.ambient ? 0.3 + depthFog * 0.3 : guarded * 0.5;
    uniforms.uOpacity.value = base * fadeOut * (1 - guarded * (1 - GUARDED_OPACITY)) * (1 - hidden);

    const outOfView =
      Math.abs(screenX) > view.width / 2 + sheet.size * 1.5 || screenY > view.height / 2 + sheet.size * 1.5;
    if (sheet.ambient) {
      if (outOfView) scatter(sheet, false);
    } else if (outOfView || sheet.age >= sheet.life) {
      retire(sheet);
    }
  }

  function render(time: number) {
    frame = window.requestAnimationFrame(render);
    const delta = Math.min((time - lastTime) / 1000, MAX_STEP);
    lastTime = time;
    clock += delta;

    sinceEmit += delta;
    if (emitting && sinceEmit >= EMIT_EVERY) {
      const free = sheets.find((sheet) => !sheet.ambient && sheet.state === "idle");
      if (free && feed(free)) sinceEmit = 0;
    }

    const guardBox = options.getGuard();
    const guard = guardBox ? toWorld(guardBox) : null;
    const occluderBox = options.getOccluder();
    const occluder = occluderBox ? toWorld(occluderBox) : null;
    for (const sheet of sheets) {
      if (sheet.state !== "idle") step(sheet, delta, guard, occluder);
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

    if (sheets.length === 0) {
      const size = narrow ? "narrow" : "wide";
      for (let index = 0; index < PRINTED_COUNT[size]; index += 1) sheets.push(createSheet(false, index));
      for (let index = 0; index < AMBIENT_COUNT[size]; index += 1) {
        const sheet = createSheet(true, index);
        sheets.push(sheet);
        scatter(sheet, true);
      }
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
    setEmitting(next) {
      emitting = next;
    },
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
