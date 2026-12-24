"use client";

import { useRef, type ReactNode } from "react";

/**
 * Thẻ vật lý nghiêng theo con trỏ/ngón tay — cảm giác 3D của React
 * Three Fiber nhưng 0 thư viện, chỉ transform. Nghiêng tối đa 6 độ,
 * trả về phẳng khi rời thẻ, tắt hẳn khi người dùng giảm chuyển động.
 * Nội dung bên trong giữ nguyên thứ tự đọc cho VoiceOver.
 */
export default function TiltCard({
  children,
  className = "",
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);

  function onPointerMove(event: React.PointerEvent<HTMLElement>) {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.dataset.tilting = "true";
    el.style.setProperty("--tilt-y", `${(px * 10).toFixed(2)}deg`);
    el.style.setProperty("--tilt-x", `${(-py * 8).toFixed(2)}deg`);
  }

  function reset() {
    const el = ref.current;
    if (!el) return;
    el.dataset.tilting = "false";
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <section
      ref={ref}
      aria-label={ariaLabel}
      className={`tilt-card ${className}`}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      onPointerUp={reset}
      onPointerCancel={reset}
    >
      {children}
    </section>
  );
}
