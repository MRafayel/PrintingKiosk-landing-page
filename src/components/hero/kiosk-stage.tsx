"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect } from "react";
import { hero } from "@/content/hero";
import { insetQuad, quadMatrix3d, type Quad } from "@/lib/homography";
import { useFitScale } from "@/lib/use-fit-scale";
import { KioskScreen } from "./kiosk-screen";
import { usePrintLoop } from "./print-loop";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Pixel size of the kiosk photograph; everything below is measured on it. */
const PHOTO = { width: 768, height: 1365 } as const;
/** The lit edge of the kiosk's display in the photograph, clockwise from the top left. */
const DISPLAY_EDGE: Quad = [
  { x: 228, y: 71 },
  { x: 490, y: 134 },
  { x: 538, y: 620 },
  { x: 249, y: 590 },
];
/** The picture area inside that edge: a bezel's width in from each side. */
const DISPLAY: Quad = insetQuad(DISPLAY_EDGE, 0.055, 0.032);
/** Size the screen content is drawn at before it is mapped onto the display. */
const SCREEN = { width: 270, height: 480 } as const;
const SCREEN_TRANSFORM = quadMatrix3d(SCREEN.width, SCREEN.height, DISPLAY);
/** The mouth of the paper tray in the photograph. */
const TRAY = { left: 372, top: 742, width: 198, height: 8 } as const;

/** Most the stage turns towards the pointer, in degrees. */
const MAX_TURN = 5;
const TURN_SPRING = { stiffness: 90, damping: 18, mass: 0.6 } as const;

/**
 * The kiosk photograph with its display alive: the screen content is drawn
 * flat and mapped onto the display in perspective, so the kiosk shows the
 * hero's print loop. The whole stage leans a few degrees towards the
 * pointer. It also marks where the tray is, for the flying pages.
 */
export function KioskStage() {
  const { paperSource, kioskFrame: frame } = usePrintLoop();
  const scale = useFitScale(frame, PHOTO.width);
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-MAX_TURN, MAX_TURN]), TURN_SPRING);
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [MAX_TURN * 0.6, -MAX_TURN * 0.6]), TURN_SPRING);

  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointerX.set((event.clientX / window.innerWidth) * 2 - 1);
      pointerY.set((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduceMotion, pointerX, pointerY]);

  return (
    <div className="relative z-10 mx-auto w-full max-w-[min(25rem,calc(74svh*0.5626))] [perspective:1400px] max-lg:max-w-[19rem]">
      <div
        aria-hidden="true"
        className="absolute inset-x-[-18%] top-[18%] bottom-[-6%] -z-10 rounded-full bg-blue-bright/45 blur-[90px]"
      />
      <motion.div
        ref={frame}
        style={{ rotateX, rotateY, aspectRatio: `${PHOTO.width} / ${PHOTO.height}` }}
        className="relative overflow-hidden rounded-3xl shadow-device ring-1 ring-white/12"
      >
        <Image
          src="/images/kiosk.webp"
          alt={hero.imageAlt}
          width={PHOTO.width}
          height={PHOTO.height}
          priority
          className="size-full object-cover"
        />
        {/* A wash of navy, so the grey studio shot belongs on the blue page. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(200deg,rgb(11_110_190/0.32),rgb(5_35_60/0.5))] mix-blend-color"
        />
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 origin-top-left transition-opacity duration-500"
          style={{
            width: PHOTO.width,
            height: PHOTO.height,
            transform: `scale(${scale ?? 1})`,
            opacity: scale === null ? 0 : 1,
          }}
        >
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={{ width: SCREEN.width, height: SCREEN.height, transform: SCREEN_TRANSFORM }}
          >
            <KioskScreen />
          </div>
          <span ref={paperSource} className="absolute" style={TRAY} />
        </div>
      </motion.div>
    </div>
  );
}
