import { Download } from "lucide-react";
export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 40 32" aria-hidden>
        <g
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          stroke="currentColor"
        >
          <path d="M3 9Q10 2 19 6 M25 8Q31 10 37 4" />
          <path stroke="var(--accent)" d="M3 18C16 6 23 25 37 13" />
          <path d="M3 27Q9 21 15 23 M21 25Q30 29 37 22" />
        </g>
      </svg>
      nam<span>ı</span>
    </span>
  );
}
export function DownloadButton({ compact = false }) {
  return (
    <a
      href="#install"
      aria-label={compact ? "Download" : undefined}
      className="btn primary"
    >
      {compact ? (
        <Download />
      ) : (
        <svg viewBox="0 0 17 17" fill="currentColor" aria-hidden>
          <path d="M0 0h8v8H0zm9 0h8v8H9zM0 9h8v8H0zm9 0h8v8H9z" />
        </svg>
      )}
      Download{!compact && " for Windows"}
    </a>
  );
}
export function Button({
  className = "",
  ...props
}: React.ComponentProps<"button">) {
  return <button className={"btn " + className} {...props} />;
}
export function IconButton({
  label,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return <button title={label} aria-label={label} {...props} />;
}
export function Keycap({ children }: { children: React.ReactNode }) {
  return <kbd>{children}</kbd>;
}
export const links = ["Features", "How it works", "Install", "FAQ"];
export function Links() {
  return links.map((l) => (
    <a key={l} href={"#" + l.toLowerCase().replaceAll(" ", "-")}>
      {l}
    </a>
  ));
}

export function SectionDivider() {
  return <span aria-hidden="true" className="section-divider" />;
}
