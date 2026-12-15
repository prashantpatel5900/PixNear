import { useEffect, useRef } from "react";
import "./web.css";

export default function Web() {
  const ref = useRef();
  useEffect(() => {
    const cv = ref.current,
      box = cv.parentElement,
      ctx = cv.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -999, y: -999 };
    let w,
      h,
      dots = [],
      raf;
    const size = () => {
      const d = devicePixelRatio || 1;
      w = box.clientWidth;
      h = box.clientHeight;
      cv.width = w * d;
      cv.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      dots = Array.from({ length: Math.min(110, Math.floor(w / 8)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      }));
    };
    const line = (a, b, x, y, alpha, color) => {
      ctx.strokeStyle = `rgba(${color},${alpha})`;
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.lineTo(x, y);
      ctx.stroke();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of dots) {
        if (!still) {
          p.x += p.vx;
          p.y += p.vy;
        }
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      dots.forEach((p, i) => {
        for (let j = i + 1; j < dots.length; j++) {
          const d = Math.hypot(p.x - dots[j].x, p.y - dots[j].y);
          if (d < 120)
            line(
              p.x,
              p.y,
              dots[j].x,
              dots[j].y,
              (1 - d / 120) * 0.5,
              "255,255,255",
            );
        }
        const m = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (m < 190)
          line(p.x, p.y, mouse.x, mouse.y, (1 - m / 190) * 0.9, "255,138,31");
        ctx.fillStyle = "rgba(255,255,255,.8)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, 7);
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    const move = e => {
      const r = box.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => {
      mouse.x = mouse.y = -999;
    };
    size();
    draw();
    addEventListener("resize", size);
    box.addEventListener("mousemove", move);
    box.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      box.removeEventListener("mousemove", move);
      box.removeEventListener("mouseleave", leave);
    };
  }, []);
  return <canvas ref={ref} className="web" />;
}
