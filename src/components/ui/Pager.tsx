import PixelButton from "@/components/ui/PixelButton";

type Props = {
  page: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
};

export default function Pager({
  page,
  canPrev,
  canNext,
  onPrev,
  onNext,
}: Props) {
  return (
    <div className="flex items-center justify-center gap-4">
      <PixelButton
        size="sm"
        onClick={onPrev}
        disabled={!canPrev}
        aria-label="Previous page"
      >
        &lt; Prev
      </PixelButton>
      <span className="font-pixel text-px-xs text-muted">
        PG {String(page).padStart(2, "0")}
      </span>
      <PixelButton
        size="sm"
        onClick={onNext}
        disabled={!canNext}
        aria-label="Next page"
      >
        Next &gt;
      </PixelButton>
    </div>
  );
}
