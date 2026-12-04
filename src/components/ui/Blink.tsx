import { ReactNode } from "react";

/** Arcade-style hard blink (disabled under prefers-reduced-motion). */
export default function Blink({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`animate-blink ${className}`}>{children}</span>;
}
