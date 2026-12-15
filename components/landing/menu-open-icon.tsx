"use client";

import { X } from "lucide-react";
import { domAnimation, LazyMotion, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

export function MenuOpenIcon() {
  const reduceMotion = useReducedMotion();

  return (
    <LazyMotion features={domAnimation} strict>
      <m.span
        className="inline-flex"
        aria-hidden="true"
        initial={reduceMotion ? false : { scale: 0.82 }}
        animate={{ scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.18 }}
      >
        <X className="size-5" />
      </m.span>
    </LazyMotion>
  );
}
