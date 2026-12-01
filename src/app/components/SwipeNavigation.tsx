"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import { usePathname, useRouter } from "next/navigation";

const sectionRoutes = [
  "/dashboard",
  "/money",
  "/rent-calendar",
  "/chat",
  "/members",
  "/info",
  "/developer",
] as const;

type SwipeStart = { x: number; y: number; time: number; target: Element };

function shouldIgnoreSwipe(target: Element, root: Element) {
  if (target.closest("a, button, input, textarea, select, option, form, [contenteditable='true'], [role='button'], [role='slider'], [data-swipe-ignore], video, canvas, [draggable='true']")) {
    return true;
  }

  let element: Element | null = target;
  while (element && element !== root) {
    const style = window.getComputedStyle(element);
    if ((style.overflowX === "auto" || style.overflowX === "scroll") && element.scrollWidth > element.clientWidth + 4) {
      return true;
    }
    if (style.touchAction.split(/\s+/).some((action) => action === "pan-x" || action === "pan-left" || action === "pan-right")) {
      return true;
    }
    element = element.parentElement;
  }
  return false;
}

export default function SwipeNavigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const start = useRef<SwipeStart | null>(null);
  const [previousPathname, setPreviousPathname] = useState(pathname);
  const previousIndex = sectionRoutes.indexOf(previousPathname as (typeof sectionRoutes)[number]);
  const currentIndex = sectionRoutes.indexOf(pathname as (typeof sectionRoutes)[number]);
  const slideDirection = previousIndex < 0 || currentIndex < 0 || previousIndex === currentIndex
    ? 0
    : currentIndex > previousIndex ? 1 : -1;

  useEffect(() => {
    const timer = window.setTimeout(() => setPreviousPathname(pathname), 300);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    start.current = null;
    if (window.innerWidth > 1023 || !window.matchMedia("(pointer: coarse)").matches || event.touches.length !== 1) return;
    const target = event.target;
    if (!(target instanceof Element) || shouldIgnoreSwipe(target, event.currentTarget)) return;
    const touch = event.touches[0];
    start.current = { x: touch.clientX, y: touch.clientY, time: Date.now(), target };
  }

  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const initial = start.current;
    start.current = null;
    if (!initial || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - initial.x;
    const deltaY = touch.clientY - initial.y;
    const elapsed = Date.now() - initial.time;
    if (Math.abs(deltaX) < 76 || Math.abs(deltaX) < Math.abs(deltaY) * 1.45 || elapsed > 750) return;

    const activeIndex = sectionRoutes.indexOf(pathname as (typeof sectionRoutes)[number]);
    if (activeIndex < 0) return;
    const nextIndex = activeIndex + (deltaX < 0 ? 1 : -1);
    const nextRoute = sectionRoutes[nextIndex];
    if (nextRoute) router.push(nextRoute);
  }

  return (
    <div style={{ touchAction: "pan-y" }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onTouchCancel={() => { start.current = null; }}>
      <div
        key={pathname}
        className={`section-slide-page${slideDirection === 0 ? "" : " section-slide-page--enter"}`}
        style={{ "--section-slide-from": slideDirection > 0 ? "100%" : slideDirection < 0 ? "-100%" : "0%" } as React.CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
