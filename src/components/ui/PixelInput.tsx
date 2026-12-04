import { forwardRef, InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  invalid?: boolean;
};

const PixelInput = forwardRef<HTMLInputElement, Props>(function PixelInput(
  { label, invalid = false, className = "", id, ...rest },
  ref,
) {
  const input = (
    <input
      ref={ref}
      id={id}
      className={`w-full border-2 bg-bg px-3 py-2 font-body text-xl text-ink caret-pink placeholder:text-muted/70 focus:border-cyan focus:shadow-glow-cyan focus:outline-none ${
        invalid ? "border-danger" : "border-line"
      } ${className}`}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  );
  if (!label) return input;
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 block font-pixel text-px-xs uppercase text-muted">
        {label}
      </span>
      {input}
    </label>
  );
});

export default PixelInput;
