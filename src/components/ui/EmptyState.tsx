import { ReactNode } from "react";

export default function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="border-2 border-dashed border-line px-4 py-8 text-center text-xl text-muted">
      {children}
    </div>
  );
}
