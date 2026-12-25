import { Github } from "lucide-react";
import { Suspense } from "react";
import { SectionDivider } from "./ui";

const repo = "https://github.com/vaibhav29-ed/Nami";
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

async function fetchStarCount() {
  try {
    const response = await fetch(
      "https://api.github.com/repos/vaibhav29-ed/Nami",
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Nami-website",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(3500),
      },
    );
    if (response.ok) {
      const count: unknown = (await response.json()).stargazers_count;
      if (
        typeof count === "number" &&
        Number.isSafeInteger(count) &&
        count >= 0
      )
        return count;
    }
  } catch {
    // Offline builds and upstream failures must leave the repository accessible.
  }
  return null;
}
async function StarCount() {
  const count = await fetchStarCount();
  if (count !== null)
    return (
      <span className="star-value">
        <span aria-hidden>{compact.format(count).toLowerCase()}</span>
        <span className="sr-only">
          {count} {count === 1 ? "star" : "stars"}
        </span>
      </span>
    );
  return <span className="star-value">GitHub</span>;
}

export function GitHubStars() {
  return (
    <a
      className="github-stars"
      href={repo}
      target="_blank"
      rel="noopener noreferrer"
      title="Star Nami on GitHub"
    >
      <Github aria-hidden />
      <span className="sr-only">Star Nami on GitHub (opens in a new tab) </span>
      <Suspense fallback={<span className="star-placeholder" aria-hidden />}>
        <StarCount />
      </Suspense>
    </a>
  );
}

export function GitHubUpdates() {
  return (
    <section className="updates" aria-labelledby="updates-heading">
      <SectionDivider />
      <div>
        <h2 id="updates-heading">Get updates</h2>
        <p>New releases and features, no spam.</p>
      </div>
      <a
        className="btn"
        href={repo + "/releases"}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Github aria-hidden />
        Watch releases on GitHub
        <span className="sr-only"> (opens releases in a new tab)</span>
      </a>
    </section>
  );
}
