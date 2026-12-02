import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({
  id,
  title,
  href,
  label,
  alignRight = false,
}: {
  id: string;
  title: string;
  href: string;
  label: string;
  alignRight?: boolean;
}) {
  return (
    <div className={alignRight ? "space-y-4 lg:text-right" : "space-y-4"}>
      <h2
        id={id}
        className="font-display text-3xl leading-[1.05] font-bold tracking-tight text-[#111] sm:text-4xl lg:text-5xl"
      >
        {title}
      </h2>
      <div
        className={
          alignRight
            ? "hidden h-px w-12 bg-neutral-300 lg:ml-auto lg:block"
            : "hidden h-px w-12 bg-neutral-300 lg:block"
        }
      />
      <div>
        <Link
          href={href}
          className="group inline-flex items-center gap-2 border-b border-[#111]/30 pb-1 font-mono text-xs font-semibold tracking-[0.16em] text-[#111] uppercase transition-colors hover:border-[#111]"
        >
          <span>{label}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
