"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "HOME" },
  { href: "/about", label: "ABOUT" },
  { href: "/portfolio", label: "PORTFOLIO" },
  { href: "/channels", label: "CHANNELS" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 left-0 z-50 flex w-full items-start justify-between bg-transparent px-8 py-6 md:px-16 md:py-8">
      <Link href="/" className="flex flex-col leading-none">
        <span className="font-display text-4xl font-extrabold tracking-tighter text-[#F4F4F5] md:text-5xl">
          T-BOB
        </span>
        <span className="mt-2 font-mono text-[10px] tracking-[0.2em] text-[#71717A]">
          THE BEGINNER OF BLENDER
        </span>
      </Link>

      <nav className="mr-2 mt-2 flex items-center gap-6 md:mr-6 md:gap-10">
        {links.map(({ href, label }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`border-b pb-1 font-mono text-xs uppercase tracking-widest transition-colors duration-200 ${
                active
                  ? "border-[#FF4D00] text-[#F4F4F5]"
                  : "border-transparent text-[#71717A] hover:text-[#F4F4F5]"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}