import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL("https://kaynos.in"),
  title: "ORB by Kaynos — Security-focused code editor",
  description:
    "Explore ORB, India's security-focused code editor. Review source findings, inspect security architecture, and confirm each change.",
  openGraph: {
    title: "ORB by Kaynos",
    description:
      "Code beyond the visible. Explore the security-focused editor.",
    images: ["/orb.webp"],
  },
  icons: { icon: "/orb-mark.svg" },
  other: { "page-type": "software", "site-kind": "software" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-type="software">
      <body>
        <noscript>
          <style>
            {".hero-copy>div{opacity:1!important;transform:none!important}"}
          </style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
