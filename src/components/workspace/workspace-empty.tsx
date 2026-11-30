import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";

export function WorkspaceEmpty({
  title,
  body,
  href,
  label,
}: {
  title: string;
  body: string;
  href: string;
  label: string;
}) {
  return (
    <div className="grid min-h-full place-items-center px-6">
      <div className="max-w-md text-center">
        <Wordmark />
        <h1 className="mt-6 text-4xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 text-muted">{body}</p>
        <div className="mt-6">
          <Button asChild>
            <Link href={href}>{label}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}