import { readFile } from "node:fs/promises";
import { Plus } from "lucide-react";
import CopyCommand from "./copy-command";
import { SectionDivider } from "./ui";

const script = "https://namiiapp.vercel.app/install.ps1";
const repo = "vaibhav29-ed/Nami";
type Asset = { name: string; state: string; size: number; browser_download_url: string };

function request(url: string) {
  return fetch(url, {
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(4000),
    headers: { "User-Agent": "Nami-website" },
  });
}

async function stableInstaller() {
  try {
    const response = await request(`https://api.github.com/repos/${repo}/releases/latest`);
    if (!response.ok) return null;
    const { draft, prerelease, tag_name: tag, assets } = await response.json();
    if (draft !== false || prerelease !== false || typeof tag !== "string" ||
        !/^v\d+\.\d+\.\d+$/.test(tag) || !Array.isArray(assets)) return null;

    const base = `https://github.com/${repo}/releases/download/${tag}/`;
    const asset = (name: string): Asset | undefined =>
      assets.find((a: Asset) => a.name === name && a.state === "uploaded" &&
        Number.isSafeInteger(a.size) && a.size > 0 && a.browser_download_url === base + name);
    const exe = asset("Nami-setup.exe");
    const checksum = asset("Nami-setup.exe.sha256");
    if (!exe || !checksum) return null;

    const [live, local, hash, download] = await Promise.all([
      request(script),
      readFile("public/install.ps1", "utf8"),
      request(checksum.browser_download_url),
      fetch(exe.browser_download_url, { method: "HEAD", signal: AbortSignal.timeout(4000) }),
    ]);
    if (!live.ok || live.redirected || !hash.ok || !download.ok ||
        !/^[a-f0-9]{64}$/i.test((await hash.text()).trim()) ||
        (await live.text()).replaceAll("\r\n", "\n") !== local.replaceAll("\r\n", "\n")) return null;
    return { tag, url: exe.browser_download_url, size: exe.size };
  } catch {
    return null;
  }
}

export default async function Installation() {
  const release = await stableInstaller();
  return (
    <section id="install" aria-labelledby="install-title">
      <SectionDivider />
      <div className="install-body">
        <h2 id="install-title">{release ? "Install in one line." : "Windows installation preview"}</h2>
        <p>{release ? <>One command. No developer tools.<br />Run it again whenever you want to update Nami.</> :
          "Installation is unavailable until the script and Windows release are verified."}</p>
        <div className="install-bar">
          <label>
            <svg viewBox="0 0 17 17" fill="currentColor" aria-hidden>
              <path d="M0 0h8v8H0zm9 0h8v8H9zM0 9h8v8H0zm9 0h8v8H9z" />
            </svg>
            <select aria-label="Platform" defaultValue="Windows"><option>Windows</option></select>
          </label>
          <span>PowerShell {release ? "" : "(preview only)"}</span>
        </div>
        <CopyCommand command={`irm ${script} | iex`} enabled={!!release} />
        <div className="install-links">
          <a href="/install.ps1">View installation script</a>
          {release && <a href={release.url}>Download Windows installer &middot; {release.tag} &middot; {(release.size / 1e6).toFixed(2)} MB</a>}
        </div>
        <p className="install-warning">
          <code>iex</code> runs downloaded code immediately with your permissions.
          Review the script first. Only run it if you trust the source.
        </p>
        <details>
          <summary>Installation and troubleshooting <Plus aria-hidden /></summary>
          <p>Requires Windows 10 or later on x64 and PowerShell 5.1 or later. Wait for a verified release before running the command.</p>
          <p>Open PowerShell as a regular user, paste the command and follow setup.
            To update, quit Nami from the tray and run it again. You can also download and open the installer directly.</p>
          <p>The script checks the installer against the release SHA-256 checksum.
            This cannot protect you if someone replaces both files or changes the script after review.</p>
          <p>If GitHub is unreachable, check your connection and retry later.
            If the checksum fails or Windows blocks setup, stop and verify the release with the publisher. Leave security protections enabled.</p>
        </details>
      </div>
    </section>
  );
}
