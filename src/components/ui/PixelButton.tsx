"use client";

import { ButtonHTMLAttributes, forwardRef } from "react";
import { sfx } from "@/lib/sound";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "border-pink bg-pink text-bg hover:bg-ink hover:border-ink hover:shadow-glow-pink",
  secondary:
    "border-cyan bg-surface text-cyan hover:bg-cyan hover:text-bg hover:shadow-glow-cyan",
  ghost: "border-line bg-surface text-ink hover:border-ink hover:bg-surface-2",
  danger: "border-danger bg-surface text-danger hover:bg-danger hover:text-bg",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "px-2.5 py-2 text-px-xs",
  md: "px-3.5 py-3 text-px-sm",
  lg: "px-5 py-4 text-px-base sm:text-px-lg",
};

export function pixelButtonClass(
  variant: ButtonVariant = "secondary",
  size: ButtonSize = "md",
  block = false,
) {
  return [
    "inline-flex items-center justify-center gap-2 border-2 font-pixel uppercase",
    "shadow-pixel-sm transition-[transform,box-shadow,background-color,color] duration-75",
    "active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
    "disabled:pointer-events-none disabled:opacity-40",
    "select-none whitespace-nowrap",
    VARIANTS[variant],
    SIZES[size],
    block ? "w-full" : "",
  ].join(" ");
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  /** skip the click blip (e.g. when the action plays its own sound) */
  silent?: boolean;
};

const PixelButton = forwardRef<HTMLButtonElement, Props>(function PixelButton(
  {
    variant = "secondary",
    size = "md",
    block = false,
    silent = false,
    className = "",
    type = "button",
    onClick,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`${pixelButtonClass(variant, size, block)} ${className}`}
      onClick={(e) => {
        if (!silent) sfx.blip();
        onClick?.(e);
      }}
      {...rest}
    />
  );
});

export default PixelButton;
