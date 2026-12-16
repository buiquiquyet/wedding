import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

import {
  fadeUp,
  fadeScale,
  guestNameAnimation,
  createTransition,
  handAnimation,
  handTransition,
} from "../../animations/motion";

type GateCoverProps = {
  guestName: string;
  isOpening: boolean;
  onOpen: () => void;
  children?: ReactNode;
};

export default function GateCover({
  guestName,
  isOpening,
  onOpen,
}: GateCoverProps) {
  const reduceMotion = useReducedMotion();

  const transition = (delay: number) =>
    createTransition(reduceMotion ? 0 : delay);

  return (
    <section className={`gate-cover ${isOpening ? "gate-cover--opening" : ""}`}>
      <div className="gate-vignette" />
      <div className="gate-top-copy"></div>

      <div className="gate-center-copy relative">
        <motion.div
          className="gate-double-happiness absolute bottom-[-20px] left-1/2"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={fadeScale}
          transition={transition(0.3)}
        >
          囍
        </motion.div>

        <motion.span
          className="text-2xl"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={fadeUp}
          transition={transition(0.5)}
        >
          TRÂN TRỌNG KÍNH MỜI
        </motion.span>

        <motion.h1
          className="gate-guest-name text-3xl font-bold"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={guestNameAnimation}
          transition={transition(0.8)}
        >
          {guestName}
        </motion.h1>

        <motion.img
          src="/images/tay.png"
          alt="Chạm để mở cổng"
          role="button"
          tabIndex={0}
          draggable={false}
          style={{
            width: "104px",
            height: "auto",
            maxWidth: "none",
            pointerEvents: "auto",
            touchAction: "manipulation",
          }}
          className="absolute bottom-[-20px] left-1/2 z-[100] -translate-x-1/2 cursor-pointer drop-shadow-md"
          initial={reduceMotion ? false : "hidden"}
          animate={reduceMotion ? "visible" : "floating"}
          variants={handAnimation}
          transition={reduceMotion ? createTransition() : handTransition}
          onPointerDown={(event) => {
            event.stopPropagation();
            if (!isOpening) onOpen();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              if (!isOpening) onOpen();
            }
          }}
        />
      </div>

      <motion.div
        className="gate-bottom-copy"
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        variants={fadeUp}
        transition={transition(1)}
      >
        VĂN TUYẾN &amp; THU DỊU <span>19 — 20 · 12 · 2026</span>
      </motion.div>
    </section>
  );
}
