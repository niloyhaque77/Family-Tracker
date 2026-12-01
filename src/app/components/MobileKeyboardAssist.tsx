"use client";

import { useEffect } from "react";

/** Keep the focused form control above mobile keyboards without fixing page layout. */
export default function MobileKeyboardAssist() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    let timer = 0;
    const revealFocusedField = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const element = document.activeElement;
        if (!(element instanceof HTMLElement) || !element.matches("input:not([type='hidden']), textarea, select, [contenteditable='true']")) return;
        if (window.innerHeight - viewport.height < 90) return;

        const bounds = element.getBoundingClientRect();
        const visibleTop = viewport.offsetTop + 16;
        const visibleBottom = viewport.offsetTop + viewport.height - 18;
        if (bounds.bottom > visibleBottom) {
          window.scrollBy({ top: bounds.bottom - visibleBottom + 16, behavior: "smooth" });
        } else if (bounds.top < visibleTop) {
          window.scrollBy({ top: bounds.top - visibleTop - 16, behavior: "smooth" });
        }
      }, 120);
    };

    document.addEventListener("focusin", revealFocusedField);
    viewport.addEventListener("resize", revealFocusedField);
    viewport.addEventListener("scroll", revealFocusedField);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("focusin", revealFocusedField);
      viewport.removeEventListener("resize", revealFocusedField);
      viewport.removeEventListener("scroll", revealFocusedField);
    };
  }, []);

  return null;
}
