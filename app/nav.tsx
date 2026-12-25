"use client";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Logo, Links, IconButton, DownloadButton } from "./ui";
export default function Navbar() {
  const [light, set] = useState(false),
    [open, toggle] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("theme") === "light") {
      document.documentElement.dataset.theme = "light";
      queueMicrotask(() => set(true));
    }
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <div className="wrap bar">
        <a href="#" aria-label="Nami home">
          <Logo />
        </a>
        <nav
          className={open ? "visibleMenu" : ""}
          onClick={() => toggle(false)}
        >
          <Links />
        </nav>
        <div className="flex items-center gap-3">
          <IconButton
            label="Toggle light theme"
            aria-pressed={light}
            onClick={() => {
              const t = light ? "dark" : "light";
              document.documentElement.dataset.theme = t;
              localStorage.setItem("theme", t);
              set(!light);
            }}
          >
            {light ? <Moon /> : <Sun />}
          </IconButton>
          <DownloadButton compact />
          <IconButton
            className="menu"
            label="Menu"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </IconButton>
        </div>
      </div>
    </header>
  );
}
