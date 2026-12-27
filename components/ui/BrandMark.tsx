import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  showLabel = true,
  size = "md",
}: {
  className?: string;
  showLabel?: boolean;
  size?: "sm" | "md";
}) {
  const boxSize = size === "sm" ? "h-7 w-7" : "h-8 w-8";
  const textSize = size === "sm" ? "text-sm" : "text-[15px]";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-lg bg-ink text-paper shadow-xs",
          boxSize
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className={size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5"}
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6.5 4.5h8.25L18.5 8.25v11.25h-12V4.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 11h5.5M9.5 14.5h3.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="15.5" cy="14.5" r="1.2" fill="#8fb0ff" />
        </svg>
      </span>
      {showLabel && (
        <span className={cn("font-semibold tracking-tight text-ink", textSize)}>
          Note Keber
        </span>
      )}
    </span>
  );
}
