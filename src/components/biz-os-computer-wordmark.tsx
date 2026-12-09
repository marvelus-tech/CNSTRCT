import Link from "next/link";
import { HERO_COMPUTER_INTRINSIC, HERO_COMPUTER_SRC } from "@/lib/hero-computer-asset";
import { cn } from "@/lib/utils";

type BizOsComputerWordmarkProps = {
  href?: string;
  /** Nav / app chrome vs centered footer mark. */
  variant?: "nav" | "footer";
  className?: string;
};

function ComputerIcon({ variant }: { variant: "nav" | "footer" }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={cn(
        "biz-os-computer-wordmark__icon",
        variant === "footer" && "biz-os-computer-wordmark__icon--footer",
      )}
      src={HERO_COMPUTER_SRC}
      alt=""
      width={HERO_COMPUTER_INTRINSIC.width}
      height={HERO_COMPUTER_INTRINSIC.height}
      aria-hidden
      decoding="async"
    />
  );
}

/** Inline computer cutout tucked against the BizOS wordmark. */
export function BizOsComputerWordmark({
  href,
  variant = "nav",
  className,
}: BizOsComputerWordmarkProps) {
  const label = (
    <>
      <ComputerIcon variant={variant} />
      <span className="biz-os-computer-wordmark__type">BizOS</span>
    </>
  );

  const rootClass = cn(
    "biz-os-computer-wordmark",
    variant === "footer" && "biz-os-computer-wordmark--footer",
    className,
  );

  if (href != null) {
    return (
      <Link href={href} className={rootClass}>
        {label}
      </Link>
    );
  }

  return <span className={rootClass}>{label}</span>;
}