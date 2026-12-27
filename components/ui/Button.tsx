import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-ink text-paper hover:bg-[#2c2c28] active:bg-[#11110f] shadow-xs",
      accent:
        "bg-accent text-paper hover:bg-accent-hover active:bg-[#182e70] shadow-xs",
      secondary:
        "bg-paper text-ink border border-line hover:bg-canvas hover:border-line-strong shadow-2xs",
      ghost: "bg-transparent text-ink-muted hover:bg-canvas hover:text-ink",
      danger:
        "bg-[#b42318] text-paper hover:bg-[#912018] active:bg-[#7a1b14] shadow-xs",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-xs font-medium rounded-lg gap-1.5",
      md: "h-9.5 px-4 text-sm font-medium rounded-lg gap-2",
      lg: "h-11 px-5 text-sm font-medium rounded-xl gap-2",
      icon: "h-8 w-8 rounded-lg inline-flex items-center justify-center",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
