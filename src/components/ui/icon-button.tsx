import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function IconButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn("grid min-h-11 min-w-11 place-items-center rounded-full", className)}
      {...props}
    />
  );
}
