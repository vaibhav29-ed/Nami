import { GitHubStars, GitHubUpdates } from "./github";
import Navbar from "./nav";
import ApplicationWindow from "./demo";
import { Logo, SectionDivider, DownloadButton, Keycap, Links } from "./ui";
import {
  ArrowUp,
  CirclePlay,
  Plus,
  Search,
  Cpu,
  CircleCheck,
  Clock3,
} from "lucide-react";
const faq = [
  [
    "What is Nami?",
    "Nami is a Windows utility in development for discovering localhost ports and managing the processes behind them. Its name means wave in Japanese.",
  ],
  [
    "Is it free?",
    "You can try the web demo for free. Desktop pricing hasn’t been announced.",
  ],
  [
    "Does it work offline?",
    "The desktop app is designed to inspect and manage ports offline.",
  ],
  [
    "Which Windows versions are supported?",
    "Supported versions will be listed here once compatibility testing is complete.",
  ],
  [
    "Does it require administrator permissions?",
    "Permissions depend on the process. Managing protected services may require administrator access.",
  ],
  [
    "Can it stop development servers?",
    "That’s planned for the desktop app. Here, stopping a process only changes the simulated list.",
  ],
  [
    "Can it find available ports?",
    "Yes. Try Port Finder with 3000 to see a suggested alternative in the sample data.",
  ],
  [
    "Does it collect data?",
    "This demo uses sample data and never reads your ports. It saves your theme preference in this browser. Desktop data practices are still to be confirmed.",
  ],
  [
    "Is macOS or Linux support planned?",
    "Windows is the current focus. No other platforms have been announced.",
  ],
];
function Accordion() {
  return (
    <section id="faq" className="reading">
      <SectionDivider />
      <h2>Frequently asked questions</h2>
      {faq.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Plus />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
function Footer() {
  return (
    <footer>
      <SectionDivider />
      <div className="wrap">
        <div className="footer-grid">
          <div className="signature">
            <a href="#" aria-label="Nami home">
              <Logo />
            </a>
            <p>Keep your development flowing.</p>
          </div>
          <div className="footer-links">
            <strong>Product</strong>
            <Links />
          </div>
          <div className="footer-links">
            <strong>Connect</strong>
            <a href="https://github.com/vaibhav29-ed">GitHub</a>
            <a href="https://www.linkedin.com/in/vaibhav-singh-680910217/">
              LinkedIn
            </a>
            <a href="https://x.com/devxninja">X</a>
            <a href="mailto:vaibhavsingh.work.29@gmail.com">Email</a>
          </div>
        </div>
        <div className="credit">
          <span>Built by Vaibhav Singh</span>
          <a href="#privacy">Privacy</a>
          <a href="#">
            Back to top <ArrowUp />
          </a>
        </div>
      </div>
      <div className="tide" aria-hidden="true">
        <svg width="100%" height="86" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="ripples"
              width="88"
              height="44"
              patternUnits="userSpaceOnUse"
            >
              {[
                [0, 0],
                [88, 0],
                [44, 22],
                [0, 44],
                [88, 44],
              ].map(([x, y]) => (
                <g
                  key={x + "-" + y}
                  transform={"translate(" + x + " " + y + ")"}
                >
                  {[44, 37, 30, 23, 16, 9].map((r) => (
                    <circle
                      key={r}
                      r={r}
                      stroke="currentColor"
                      strokeWidth="1"
                      fill="var(--footer)"
                    />
                  ))}
                </g>
              ))}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ripples)" />
        </svg>
      </div>
    </footer>
  );
}
export const revalidate = 3600;
export default function Home() {
  return (
    <div className="website-shell">
      <Navbar>
        <GitHubStars />
      </Navbar>
      <main className="wrap">
        <div className="hero">
          <div className="intro">
            <span lang="ja" aria-label="Nami">
              波
            </span>
            A little utility for a smoother development workflow.
          </div>
          <h1>
            Your localhost, under control<span>.</span>
          </h1>
          <p>
            <span className="description">
              Find what is running, free occupied ports and get back to
              building.
            </span>
            <span className="support">
              A Windows utility that works on your machine.
            </span>
          </p>
          <div className="actions">
            <DownloadButton />
            <a href="#demo" className="btn">
              <CirclePlay />
              Try the demo
            </a>
          </div>
        </div>
        <ApplicationWindow />
        <section id="how-it-works">
          <SectionDivider />
          <h2>How it works</h2>
          <div className="steps">
            {[
              [
                "Find",
                "Search for the port in your error log.",
                "localhost:3000",
              ],
              [
                "Inspect",
                "Check which process owns the port.",
                "Next.js · PID 14280",
              ],
              [
                "Resolve",
                "Confirm the stop or pick another port.",
                "3001 available",
              ],
            ].map(([t, d, v], i) => {
              const Icon = [Search, Cpu, CircleCheck][i];
              return (
                <div key={t}>
                  <code>
                    <Icon />
                    {v}
                  </code>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              );
            })}
          </div>
        </section>
        <section className="reading">
          <SectionDivider />
          <h2>Keyboard shortcuts</h2>
          <p>
            Proposed desktop shortcuts. Try them with focus inside the demo
            window.
          </p>
          {[
            ["Command palette", "Ctrl Shift P"],
            ["Search", "Ctrl K"],
            ["Refresh", "Ctrl R"],
            ["Open service (simulated)", "Ctrl Enter"],
            ["Close", "Esc"],
            ["Navigate search results", "↑ ↓"],
          ].map(([label, keys]) => (
            <div className="line shortcut" key={label}>
              {label}
              <div>
                {keys.split(" ").map((k) => (
                  <Keycap key={k}>{k}</Keycap>
                ))}
              </div>
            </div>
          ))}
        </section>
        <section id="privacy" className="reading">
          <SectionDivider />
          <h2>Small utility. Big difference.</h2>
          <p>
            We’re designing Nami to work offline through native Windows
            integration. The goal is to keep process information on your
            machine, with no mandatory account. This browser demo runs entirely
            on sample data.
          </p>
        </section>
        <section id="install">
          <SectionDivider />
          <h2>Ready when you are.</h2>
          <p>Nami for Windows is in development.</p>
          <span className="btn">
            <Clock3 />
            Coming soon
          </span>
        </section>
        <Accordion />
        <GitHubUpdates />
      </main>
      <Footer />
    </div>
  );
}
