import { useEffect, useRef } from "react";

export function useGravityScroll(containerRef) {
  const physicsRef = useRef({
    scrollY: 0,
    velocity: 0,
    overscroll: 0,
    overscrollVel: 0,
    isTouching: false,
    lastTouchY: 0,
    lastTouchTime: 0,
  });

  useEffect(() => {
    const state = physicsRef.current;
    state.scrollY = window.scrollY || 0;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const handleNativeScroll = () => {
      const actualY = window.scrollY;
      if (Math.abs(actualY - state.scrollY) > 6 && Math.abs(state.velocity) < 0.4) {
        state.scrollY = actualY;
      }
    };

    const handleWheel = (e) => {
      e.preventDefault();

      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= window.innerHeight;
      dy = Math.max(-220, Math.min(220, dy));

      const maxScroll = getMaxScroll();
      const mass = 1.15;

      if ((state.scrollY <= 0.5 && dy < 0) || state.overscroll > 0.5) {
        const resistance = 1 / (1 + Math.abs(state.overscroll) * 0.018);
        state.overscrollVel += -dy * 1.55 * resistance;
        state.velocity = 0;
      } else if ((state.scrollY >= maxScroll - 0.5 && dy > 0) || state.overscroll < -0.5) {
        const resistance = 1 / (1 + Math.abs(state.overscroll) * 0.018);
        state.overscrollVel += -dy * 1.55 * resistance;
        state.velocity = 0;
      } else {
        state.velocity += (dy / mass) * 0.34;
      }
    };

    const handleTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      state.isTouching = true;
      state.lastTouchY = e.touches[0].clientY;
      state.lastTouchTime = performance.now();
      state.velocity *= 0.25;
    };

    const handleTouchMove = (e) => {
      if (!state.isTouching || e.touches.length !== 1) return;

      const currentY = e.touches[0].clientY;
      const dy = state.lastTouchY - currentY;
      const now = performance.now();
      const dtMs = Math.max(8, now - state.lastTouchTime);
      state.lastTouchY = currentY;
      state.lastTouchTime = now;

      const maxScroll = getMaxScroll();
      e.preventDefault();

      if ((state.scrollY <= 0 && dy < 0) || state.overscroll > 0) {
        const resistance = 1 / (1 + Math.abs(state.overscroll) * 0.016);
        state.overscroll = Math.max(0, state.overscroll - dy * resistance);
        state.overscrollVel = (-dy / dtMs) * 16;
      } else if ((state.scrollY >= maxScroll && dy > 0) || state.overscroll < 0) {
        const resistance = 1 / (1 + Math.abs(state.overscroll) * 0.016);
        state.overscroll = Math.min(0, state.overscroll - dy * resistance);
        state.overscrollVel = (-dy / dtMs) * 16;
      } else {
        state.scrollY = Math.max(0, Math.min(maxScroll, state.scrollY + dy));
        state.velocity = (dy / dtMs) * 16;
        window.scrollTo(0, state.scrollY);
      }
    };

    const handleTouchEnd = () => {
      state.isTouching = false;
    };

    let rafId = null;
    let lastFrameTime = performance.now();

    const stepPhysics = (now) => {
      const dt = Math.min(0.033, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      const maxScroll = getMaxScroll();
      const mass = 1.15;
      const gravityDamping = 0.915;
      const springStiffness = 190;
      const springDamping = 14.5;

      if (!state.isTouching) {
        state.scrollY += state.velocity;
        state.velocity *= Math.pow(gravityDamping, dt * 60);
        if (Math.abs(state.velocity) < 0.04) state.velocity = 0;

        if (state.scrollY < 0) {
          const penetration = -state.scrollY;
          state.overscroll += penetration * 0.72;
          state.overscrollVel += -state.velocity * 11;
          state.scrollY = 0;
          state.velocity = 0;
        } else if (state.scrollY > maxScroll) {
          const penetration = state.scrollY - maxScroll;
          state.overscroll -= penetration * 0.72;
          state.overscrollVel += -state.velocity * 11;
          state.scrollY = maxScroll;
          state.velocity = 0;
        }

        const springForce =
          -springStiffness * state.overscroll - springDamping * state.overscrollVel;
        const acceleration = springForce / mass;
        state.overscrollVel += acceleration * dt;
        state.overscroll += state.overscrollVel * dt;

        if (Math.abs(state.overscroll) < 0.06 && Math.abs(state.overscrollVel) < 0.06) {
          state.overscroll = 0;
          state.overscrollVel = 0;
        }
      }

      if (Math.abs(window.scrollY - state.scrollY) > 0.25) {
        window.scrollTo(0, state.scrollY);
      }

      const el = containerRef.current;
      if (el) {
        const clampedVel = Math.max(-22, Math.min(22, state.velocity));
        el.style.transform =
          Math.abs(state.overscroll) > 0.02
            ? `translate3d(0, ${state.overscroll.toFixed(2)}px, 0)`
            : "translate3d(0, 0px, 0)";
        el.style.setProperty("--scroll-vel", `${clampedVel.toFixed(2)}px`);
      }

      rafId = requestAnimationFrame(stepPhysics);
    };

    window.addEventListener("scroll", handleNativeScroll, { passive: true });
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    rafId = requestAnimationFrame(stepPhysics);

    return () => {
      window.removeEventListener("scroll", handleNativeScroll);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [containerRef]);
}