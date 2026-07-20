import Link from "next/link";
import type { ComponentProps } from "react";

import {
  BrandMark,
  BrandWordmark,
} from "@/features/marketing/components/brand-mark";

function LinkedinIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0ZM.5 8.25h4.9V24H.5V8.25Zm7.9 0h4.7v2.15h.07c.65-1.23 2.25-2.53 4.63-2.53 4.95 0 5.86 3.26 5.86 7.5V24h-4.9v-6.98c0-1.66-.03-3.8-2.32-3.8-2.32 0-2.67 1.81-2.67 3.68V24H8.4V8.25Z" />
    </svg>
  );
}

function XIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

function GithubIcon(props: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.32.47-2.39 1.24-3.23-.12-.31-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.18.77.84 1.24 1.91 1.24 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}

const footerColumns = [
  {
    title: "Product",
    links: ["Features", "Templates", "Pricing", "Changelog"],
  },
  {
    title: "Company",
    links: ["About", "Careers", "Blog", "Contact"],
  },
  {
    title: "Resources",
    links: ["Guides", "Prompt Library", "Support", "Community"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "Security", "Cookies"],
  },
];

const socials = [
  { label: "LinkedIn", icon: LinkedinIcon },
  { label: "X", icon: XIcon },
  { label: "GitHub", icon: GithubIcon },
];

export function Footer() {
  return (
    <footer className="relative mt-8 border-t border-[#0a1a2f]/8 bg-white/60">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6">
          <div className="col-span-2">
            <Link href="#top" className="flex items-center gap-2.5">
              <BrandMark />
              <BrandWordmark />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#5a6b81]">
              Write smarter. Get hired faster. The AI prompt engineering hub
              built for LinkedIn professionals.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socials.map((social) => (
                <Link
                  key={social.label}
                  href="#"
                  aria-label={social.label}
                  className="flex size-10 items-center justify-center rounded-full border border-[#0a1a2f]/8 bg-white text-[#5a6b81] transition-colors hover:border-[#0A66C2]/30 hover:text-[#0A66C2]"
                >
                  <social.icon className="size-4" />
                </Link>
              ))}
            </div>
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold text-[#0a1a2f]">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link}>
                    <Link
                      href="#"
                      className="text-sm text-[#5a6b81] transition-colors hover:text-[#0A66C2]"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#0a1a2f]/8 pt-8 sm:flex-row">
          <p className="text-sm text-[#5a6b81]">
            &copy; {new Date().getFullYear()} PromptIn. All rights reserved.
          </p>
          <p className="text-sm text-[#5a6b81]">
            Crafted for students, graduates &amp; professionals.
          </p>
        </div>
      </div>
    </footer>
  );
}
