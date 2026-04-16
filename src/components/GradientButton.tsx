import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

export interface GradientButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: Variant;
}

const base =
  "inline-flex min-h-11 min-w-[5.5rem] items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-transform duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-br from-red-500 to-orange-500 text-white shadow-lg shadow-red-900/30 focus-visible:outline-orange-400",
  secondary:
    "border border-white/15 bg-white/5 text-foreground hover:bg-white/10 focus-visible:outline-white/40",
  ghost: "text-muted hover:text-foreground focus-visible:outline-white/30",
};

/** 主操作渐变按钮与次要样式，可复用 */
export function GradientButton({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...rest
}: GradientButtonProps) {
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
