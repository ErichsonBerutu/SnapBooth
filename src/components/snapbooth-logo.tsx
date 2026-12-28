import { cn } from "@/lib/utils";

interface SnapBoothLogoProps {
  className?: string;
  size?: "sm" | "md";
}

export function SnapBoothLogo({ className, size = "md" }: SnapBoothLogoProps) {
  const iconSize = size === "sm" ? "size-8 rounded-xl" : "size-9 rounded-[14px]";
  const textSize = size === "sm" ? "text-lg" : "text-xl";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex items-center justify-center bg-gradient-to-br from-[#8c63f2] via-[#b07ff7] to-[#ee86b7] shadow-[0_6px_16px_-6px_rgba(124,92,250,0.55)]",
          iconSize
        )}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5 text-white"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="4.2"
            y="3.5"
            width="9.5"
            height="17"
            rx="2.6"
            transform="rotate(-8 4.2 3.5)"
            fill="white"
            fillOpacity="0.96"
          />
          <rect
            x="6.1"
            y="6"
            width="5.9"
            height="4.4"
            rx="1"
            transform="rotate(-8 6.1 6)"
            fill="#a78bfa"
          />
          <rect
            x="7"
            y="12"
            width="5.9"
            height="4.4"
            rx="1"
            transform="rotate(-8 7 12)"
            fill="#f472b6"
          />
          <path
            d="M17.5 6.2L18.4 8.6L20.8 9.5L18.4 10.4L17.5 12.8L16.6 10.4L14.2 9.5L16.6 8.6L17.5 6.2Z"
            fill="white"
          />
        </svg>
      </span>
      <span
        className={cn(
          "font-display font-bold tracking-tight text-foreground",
          textSize
        )}
      >
        Snap<span className="text-gradient-pastel">Booth</span>
      </span>
    </span>
  );
}
