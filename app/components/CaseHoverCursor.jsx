import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { t } from "../i18n/index.js";
import "./CaseHoverCursor.css";

export default function CaseHoverCursor() {
  const ref = useRef(null);
  useEffect(() => {
    const cursor = ref.current;
    const enabled = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const position = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    const shape = { x: 1, y: 1 };
    const setX = gsap.quickSetter(cursor, "x", "px");
    const setY = gsap.quickSetter(cursor, "y", "px");
    const setAngle = gsap.quickSetter(cursor, "rotation", "deg");
    const setWidth = gsap.quickSetter(cursor, "scaleX");
    const setHeight = gsap.quickSetter(cursor, "scaleY");
    let activeCard = null;
    let tracking = false;

    function updateCard(card) {
      if (activeCard === card) return;
      activeCard = card;
      cursor.classList.toggle("is-visible", Boolean(card));
      cursor.firstElementChild.textContent = card ? t("exploreCase") : "";
      if (!card) {
        cursor.classList.remove("is-pressed");
        gsap.to(shape, { x: 1, y: 1, duration: .42, ease: "power2.out", overwrite: true });
      }
    }

    function tick() {
      const dx = pointer.x - position.x;
      const dy = pointer.y - position.y;
      const skew = Math.min(Math.hypot(dx, dy) * .001, .15) * 1.5;
      setX(position.x);
      setY(position.y);
      if (activeCard) {
        const width = 1 + skew * 1.18;
        const height = 1 - skew * .38;
        const recovering = width - height < shape.x - shape.y;
        gsap.to(shape, {
          x: width, y: height, duration: recovering ? .48 : .24,
          ease: recovering ? "power2.out" : "power3.out", overwrite: true,
        });
        setAngle(0);
        setWidth(shape.x);
        setHeight(shape.y);
        cursor.style.setProperty("--text-x", 1 / shape.x);
        cursor.style.setProperty("--text-y", 1 / shape.y);
      } else {
        setAngle(Math.atan2(dy, dx) * 180 / Math.PI);
        setWidth(1 + skew);
        setHeight(1 - skew * .5);
        cursor.style.setProperty("--text-x", 1);
        cursor.style.setProperty("--text-y", 1);
      }
    }

    function move(event) {
      if (event.pointerType === "touch" || !enabled.matches) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!tracking) {
        tracking = true;
        Object.assign(position, pointer);
        tick();
        gsap.ticker.add(tick);
        gsap.to(cursor, { opacity: 1, duration: .4, overwrite: true });
      }
      updateCard(event.target.closest("[data-case-hover]"));
      cursor.classList.toggle("is-inverse", Boolean(event.target.closest(".site-footer, [data-case-hover=dark]")));
      const button = event.target.closest(".home-button");
      cursor.classList.toggle("is-button", Boolean(button));
      const bounds = button?.getBoundingClientRect();
      gsap.to(position, {
        x: bounds ? pointer.x + (bounds.left + bounds.width / 2 - pointer.x) * .12 : pointer.x,
        y: bounds ? pointer.y + (bounds.top + bounds.height / 2 - pointer.y) * .12 : pointer.y,
        duration: button ? .42 : activeCard ? .84 : .55, ease: "expo.out", overwrite: true,
      });
    }
    function hide() {
      tracking = false;
      gsap.ticker.remove(tick);
      gsap.killTweensOf(position);
      gsap.to(cursor, { opacity: 0, duration: .3, overwrite: true });
      updateCard(null);
    }
    function syncCard() {
      if (tracking) updateCard(document.elementFromPoint(pointer.x, pointer.y)?.closest("[data-case-hover]") ?? null);
    }
    function press() { if (activeCard || cursor.classList.contains("is-button")) cursor.classList.add("is-pressed"); }
    function release() { cursor.classList.remove("is-pressed"); }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("blur", hide);
    document.addEventListener("pointerleave", hide);
    window.addEventListener("scroll", syncCard, { passive: true });
    enabled.addEventListener("change", hide);
    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf([cursor, position, shape]);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("blur", hide);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("scroll", syncCard);
      enabled.removeEventListener("change", hide);
    };
  }, []);
  return <div ref={ref} className="case-cursor" aria-hidden="true">
    <span className="case-cursor__pill" />
  </div>;
}
