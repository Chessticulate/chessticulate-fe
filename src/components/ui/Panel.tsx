import { ReactNode } from "react";

type Accent = "cyan" | "pink" | "yellow" | "muted";

const ACCENTS: Record<Accent, string> = {
  cyan: "text-cyan",
  pink: "text-pink",
  yellow: "text-yellow",
  muted: "text-muted",
};

type Props = {
  title?: ReactNode;
  actions?: ReactNode;
  accent?: Accent;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
};

export default function Panel({
  title,
  actions,
  accent = "cyan",
  className = "",
  bodyClassName = "p-3",
  children,
}: Props) {
  return (
    <section
      className={`border-2 border-line bg-surface/95 shadow-pixel ${className}`}
    >
      {title && (
        <header className="flex items-center justify-between gap-2 border-b-2 border-line bg-surface-2 px-3 py-2">
          <h2 className={`font-pixel text-px-xs uppercase ${ACCENTS[accent]}`}>
            {title}
          </h2>
          {actions}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}
