import { BizOsComputerWordmark } from "@/components/biz-os-computer-wordmark";

export function Wordmark({ href = "/" }: { href?: string }) {
  return <BizOsComputerWordmark href={href} variant="nav" />;
}