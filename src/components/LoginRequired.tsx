import Link from "next/link";
import { pixelButtonClass } from "@/components/ui/PixelButton";
import Blink from "@/components/ui/Blink";

export default function LoginRequired({ what }: { what: string }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-6 px-4 py-16 text-center">
      <p className="font-pixel text-px-lg uppercase text-pink glow-pink">
        <Blink>Insert coin</Blink>
      </p>
      <p className="text-2xl text-muted">
        Log in or create an account to access {what}.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/login" className={pixelButtonClass("secondary", "md")}>
          Log in
        </Link>
        <Link href="/signup" className={pixelButtonClass("primary", "md")}>
          Sign up
        </Link>
      </div>
    </div>
  );
}
