"use client";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Logo, SectionDivider, Links, IconButton, DownloadButton } from "./ui";
export default function Navbar({ children }: { children: React.ReactNode }) {
  const [light, set] = useState(false),
    [open, toggle] = useState(false);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const menu = nav.current!;
    const header = menu.closest("header")!;
    const anchors = Array.from(menu.querySelectorAll("a"));
    const sections = anchors.map((a) =>
      document.getElementById(a.hash.slice(1))!,
    );
    const update = () => {
      const current = sections.reduce(
        (last, section, i) =>
          section.getBoundingClientRect().top <= 121 ? i : last,
        -1,
      );
      anchors.forEach((a, i) => {
        if (i === current) {
          a.setAttribute("aria-current", "location");
          menu.style.setProperty("--start", a.offsetLeft + "px");
          menu.style.setProperty("--length", String(a.offsetWidth));
        } else a.removeAttribute("aria-current");
      });
    };
    let observer: IntersectionObserver;
    const watch = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(update, {
        rootMargin: "0px 0px -" + Math.max(0, innerHeight - 120) + "px 0px",
      });
      sections.forEach((section) => observer.observe(section));
      update();
    };
    const top = new IntersectionObserver(([entry]) =>
      header.classList.toggle("scrolled", !entry.isIntersecting),
    );
    top.observe(document.querySelector(".page-start")!);
    const resize = new ResizeObserver(watch);
    resize.observe(menu);
    window.addEventListener("resize", watch);
    watch();
    return () => {
      resize.disconnect();
      observer.disconnect();
      top.disconnect();
      window.removeEventListener("resize", watch);
    };
  }, []);
  useEffect(() => {
    if (localStorage.getItem("theme") === "light") {
      document.documentElement.dataset.theme = "light";
      queueMicrotask(() => set(true));
    }
  }, []);
  return (
    <>
      <div className="page-start" aria-hidden />
      <header
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            toggle(false);
            e.currentTarget.querySelector<HTMLButtonElement>(".menu")?.focus();
          }
        }}
      >
        <div className="wrap bar">
          <a href="#" aria-label="Nami home">
            <Logo />
          </a>
          <nav
            ref={nav}
            id="site-menu"
            aria-label="Main"
            className={open ? "visibleMenu" : ""}
            onClick={() => toggle(false)}
          >
            <Links />
          </nav>
          <div className="flex items-center gap-3">
            {children}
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
              aria-controls="site-menu"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              {open ? <X /> : <Menu />}
            </IconButton>
          </div>
        </div>
        <SectionDivider />
      </header>
    </>
  );
}
