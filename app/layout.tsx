import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { origin } from "./site";
import "./style.css";
export const metadata = {
  metadataBase: origin ? new URL(origin) : undefined,
  title: "Nami — Your Localhost, Under Control.",
  description:
    "Discover localhost ports, inspect processes and resolve conflicts with Nami, a Windows utility in development. Try the simulated demo.",
  openGraph: origin ? { images: [origin + "/social.png"] } : undefined,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable + " " + GeistMono.variable}>
      <body>{children}</body>
    </html>
  );
}
