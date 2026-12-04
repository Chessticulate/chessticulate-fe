"use client";

import { ChangeEvent } from "react";
import { LoginSignupError } from "@/types";
import PixelInput from "@/components/ui/PixelInput";

type ChangeHandler = (e: ChangeEvent<HTMLInputElement>) => void;

interface Props {
  inputHint: string;
  inputValue: string;
  handleValueChange: ChangeHandler;
  errors: LoginSignupError[];
  autoComplete?: string;
}

export default function LoginSignupInput({
  inputHint,
  inputValue,
  handleValueChange,
  errors,
  autoComplete,
}: Props) {
  const hasErrors = errors.some((e) => e.show);
  const id = `field-${inputHint}`;

  return (
    <div>
      <PixelInput
        id={id}
        label={inputHint}
        type={
          inputHint === "password"
            ? "password"
            : inputHint === "email"
              ? "email"
              : "text"
        }
        placeholder={inputHint}
        value={inputValue}
        onChange={handleValueChange}
        invalid={hasErrors}
        autoComplete={autoComplete}
        aria-describedby={hasErrors ? `${id}-rules` : undefined}
      />
      {hasErrors && (
        <ul id={`${id}-rules`} className="mt-2 space-y-0.5 text-lg">
          {errors.map((err) => (
            <li className="flex items-center gap-2" key={err.message}>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center border-2 font-pixel text-[0.5rem] ${
                  err.show
                    ? "border-danger text-danger"
                    : "border-success text-success"
                }`}
                aria-hidden="true"
              >
                {err.show ? "X" : "OK"}
              </span>
              <span className={err.show ? "text-ink" : "text-muted"}>
                {err.message}
                <span className="sr-only">
                  {err.show ? " (not met)" : " (met)"}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
