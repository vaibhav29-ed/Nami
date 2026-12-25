"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import {
  LayoutDashboard,
  Radio,
  Search,
  Bookmark,
  Settings,
  RefreshCw,
  Copy,
  X,
  ArrowUpDown,
  Square,
  Minus,
  Ellipsis,
  Terminal,
  ChevronUp,
  Check,
  Monitor,
} from "lucide-react";
import { SectionDivider, Button, IconButton, Logo, Keycap } from "./ui";
const data = (
  [
    [3000, "Next.js", 14280, 2.4, 124, "node", "2h 14m"],
    [5173, "Vite", 18240, 1.2, 86, "node", "48m"],
    [4000, "Express", 9120, 3.1, 152, "node", "1h 09m"],
    [8000, "Python", 11204, 1.5, 92, "python", "22m"],
    [27017, "MongoDB", 6048, 0.8, 210, "mongod", "4h 10m"],
    [6379, "Redis", 8216, 0.2, 24, "redis-server", "3h 21m"],
  ] as const
).map(([Port, Process, PID, CPU, RAM, exe, time]) => ({
  Port,
  Process,
  PID,
  CPU,
  RAM,
  exe,
  time,
  Protocol: "TCP",
}));
type Row = (typeof data)[number];
const cols = ["Port", "Process", "PID", "Protocol", "CPU", "RAM"] as const;
const tabs = [
  "Overview",
  "Active Ports",
  "Port Finder",
  "Bookmarks",
  "Settings",
];
const icons = [LayoutDashboard, Radio, Search, Bookmark, Settings];
const commands = [
  "kill 3000",
  "open 5173",
  "find node",
  "free port",
  "refresh",
];
function StatusIndicator() {
  return <i className="dot" aria-label="Running" />;
}
function SearchInput({
  value,
  change,
  inputRef,
}: {
  value: string;
  change: (s: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}) {
  return (
    <label className="search">
      <Search />
      <input
        ref={inputRef}
        type="search"
        placeholder="Search ports, processes, PIDs…"
        aria-label="Search ports, processes, PIDs"
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      {inputRef && <Keycap>Ctrl K</Keycap>}
    </label>
  );
}
function CopyButton({ value }: { value: string }) {
  const [state, set] = useState("");
  return (
    <Button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          set("Copied");
        } catch {
          set(value);
        }
        setTimeout(() => set(""), 2200);
      }}
    >
      {state === "Copied" ? <Check className="copied" /> : <Copy />}
      {state || "Copy"}
    </Button>
  );
}
function ProcessDetails({ row: r }: { row: Row }) {
  return (
    <dl>
      {Object.entries({
        Process: r.Process,
        Port: r.Port,
        PID: r.PID,
        Protocol: r.Protocol,
        CPU: r.CPU + "%",
        RAM: r.RAM + " MB",
        Uptime: r.time,
        Executable: "C:\\Tools\\" + r.exe + ".exe",
      }).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
function PortFinder({ rows }: { rows: Row[] }) {
  const [value, set] = useState("3000");
  const n = Number(value),
    valid = /^\d+$/.test(value) && n > 0 && n <= 65535;
  const busy = (p: number) => rows.find((r) => r.Port === p);
  let free = n;
  while (valid && busy(free)) free = (free % 65535) + 1;
  return (
    <div className="stack">
      <label>
        Port number
        <input
          className="field"
          inputMode="numeric"
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <div aria-live="polite">
        {!valid ? (
          "Enter a port from 1 to 65535."
        ) : (
          <>
            {busy(n) && (
              <p>In use by {busy(n)?.Process}. Try this port instead.</p>
            )}
            <div className="line">
              <span className="green">{free} available</span>
              <CopyButton key={free} value={String(free)} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
function Modal({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector("input")?.focus();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Simulated demo"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="stack">
        <div className="line">
          Simulated demo
          <IconButton label="Close" onClick={close}>
            <X />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function CommandPalette({ run }: { run: (s: string) => void }) {
  const [q, set] = useState(""),
    [index, select] = useState(0);
  const list = commands.filter((c) => c.includes(q.toLowerCase()));
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape") e.currentTarget.querySelector("input")?.blur();
        if (!list.length) return;
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          select(
            (index + (e.key === "ArrowUp" ? -1 : 1) + list.length) %
              list.length,
          );
        }
        if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
          e.preventDefault();
          run(list[index]);
        }
      }}
    >
      <input
        className="field"
        placeholder="Type a command…"
        aria-label="Command search"
        value={q}
        onChange={(e) => {
          set(e.target.value);
          select(0);
        }}
      />
      {list.map((c, i) => (
        <button
          key={c}
          className={"option " + (index === i ? "selected" : "")}
          onClick={() => run(c)}
        >
          <Terminal />
          {c}
        </button>
      ))}
      {!list.length && "No matching commands"}
    </div>
  );
}
type Actions = {
  inspect: (r: Row) => void;
  stop: (r: Row) => void;
  save: (r: Row) => void;
  saved: number[];
};
function PortRow({
  row: r,
  actions: a,
  selected,
}: {
  row: Row;
  actions: Actions;
  selected: boolean;
}) {
  const saved = a.saved.includes(r.Port);
  return (
    <tr className={selected ? "highlight" : ""} onClick={() => a.inspect(r)}>
      <td>
        <StatusIndicator />
      </td>
      <td>
        <button aria-label={"Inspect " + r.Port}>{r.Port}</button>
      </td>
      <td>{r.Process}</td>
      <td>{r.PID}</td>
      <td>{r.Protocol}</td>
      <td>{r.CPU}%</td>
      <td>{r.RAM} MB</td>
      <td onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-end">
          <IconButton
            label={"Bookmark " + r.Port}
            aria-pressed={saved}
            onClick={() => a.save(r)}
          >
            <Bookmark fill={saved ? "currentColor" : "none"} />
          </IconButton>
          <IconButton
            label={"Stop " + r.Port}
            className="stop"
            onClick={() => a.stop(r)}
          >
            <Square />
          </IconButton>
          <IconButton label={"Details " + r.Port} onClick={() => a.inspect(r)}>
            <Ellipsis />
          </IconButton>
        </div>
      </td>
    </tr>
  );
}
function PortTable({
  rows,
  actions,
  sort,
  order,
  index,
}: {
  rows: Row[];
  actions: Actions;
  sort: (k: (typeof cols)[number]) => void;
  order: string;
  index: number;
}) {
  return (
    <table>
      <thead>
        <tr>
          <th aria-label="Status" />
          {cols.map((c) => (
            <th key={c}>
              <button onClick={() => sort(c)}>
                {c}
                {order.endsWith(c) ? order[0] : <ArrowUpDown />}
              </button>
            </th>
          ))}
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <PortRow
            key={r.Port}
            row={r}
            selected={index === i}
            actions={actions}
          />
        ))}
      </tbody>
    </table>
  );
}
function Sidebar({ tab, go }: { tab: number; go: (i: number) => void }) {
  return (
    <aside>
      {tabs.map((name, i) => {
        const Icon = icons[i];
        return (
          <button
            className={"option " + (tab === i ? "selected" : "")}
            key={name}
            aria-label={name}
            onClick={() => go(i)}
          >
            <Icon />
            <span>{name}</span>
          </button>
        );
      })}
    </aside>
  );
}
function FeatureSection({
  title,
  copy,
  children,
}: {
  title: string;
  copy: string;
  children: ReactNode;
}) {
  return (
    <article>
      <div>
        <h2>{title}</h2>
        <p>{copy}</p>
      </div>
      <div className="panel stack">
        <small>Simulated demo</small>
        {children}
      </div>
      <SectionDivider />
    </article>
  );
}
export default function ApplicationWindow() {
  const [rows, update] = useState(data),
    [scan, rescan] = useState(0),
    [saved, mark] = useState<number[]>([]),
    [tab, setTab] = useState(1),
    [query, search] = useState(""),
    [protocol, filter] = useState("All"),
    [order, sort] = useState(""),
    [index, select] = useState(-1),
    [row, pick] = useState<Row>(data[0]),
    [modal, show] = useState(""),
    [notice, tell] = useState(""),
    [mini, find] = useState(""),
    [detail, choose] = useState(0),
    [tray, expand] = useState(true),
    [result, message] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const matches = (r: Row, s: string) =>
    [r.Port, r.Process, r.PID, r.exe]
      .join(" ")
      .toLowerCase()
      .includes(s.trim().toLowerCase());
  const list = rows.filter(
    (r) =>
      matches(r, query) &&
      (protocol === "All" || protocol === r.Protocol) &&
      (tab !== 3 || saved.includes(r.Port)),
  );
  if (order) {
    const key = order.slice(1) as (typeof cols)[number];
    list.sort(
      (a, b) =>
        String(a[key]).localeCompare(String(b[key]), "en", { numeric: true }) *
        (order[0] === "↑" ? 1 : -1),
    );
  }
  const go = (i: number) => {
    setTab(i);
    search("");
    filter("All");
    select(-1);
    tell("");
  };
  const reset = () => {
    go(1);
    sort("");
    update(data);
    mark([]);
    find("");
    message("");
    tell("Demo reset");
  };
  const actions: Actions = {
    inspect: (r) => {
      pick(r);
      show("details");
    },
    stop: (r) => {
      pick(r);
      show("stop");
    },
    save: (r) =>
      mark(
        saved.includes(r.Port)
          ? saved.filter((n) => n !== r.Port)
          : [...saved, r.Port],
      ),
    saved,
  };
  const active = rows.find((r) => r.Port === 3000);
  const focus = (q = "") => {
    go(1);
    search(q);
    location.hash = "demo";
    requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
  };
  const refresh = () => {
    rescan((n) => n + 1);
    tell("Refreshed at " + new Date().toLocaleTimeString());
    message("Refreshed · " + rows.length + " active ports");
  };
  const open = (r?: Row) => {
    message(
      r ? "Simulated open · http://localhost:" + r.Port : "Service unavailable",
    );
    show("result");
  };
  const run = (c: string) => {
    show("");
    if (c === "kill 3000") {
      if (active) actions.stop(active);
      else {
        message("3000 is available");
        show("result");
      }
    } else if (c === "open 5173") open(rows.find((r) => r.Port === 5173));
    else if (c === "find node") focus("node");
    else if (c === "free port") show("finder");
    else {
      refresh();
      show("result");
    }
  };
  const count = (
    <span className="count">
      <StatusIndicator />
      {rows.length} active
    </span>
  );
  return (
    <>
      <div id="demo" className="art">
        <SectionDivider />
        <div
          className="window"
          data-scan={scan === 0 ? "initial" : scan % 2 ? "odd" : "even"}
          aria-label="Simulated port manager"
          role="region"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.ctrlKey) {
              const k = e.key.toLowerCase();
              if (k === "p" && e.shiftKey) show("commands");
              else if (k === "k") focus();
              else if (k === "r") refresh();
              else if (k === "enter") open(list[Math.max(index, 0)]);
              else return;
              e.preventDefault();
            } else if (e.key === "Escape") go(1);
            else if (e.target === input.current && list.length) {
              if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                select(
                  index < 0
                    ? 0
                    : (index + (e.key === "ArrowDown" ? 1 : -1) + list.length) %
                        list.length,
                );
              }
              if (e.key === "Enter") {
                e.preventDefault();
                actions.inspect(list[Math.max(index, 0)]);
              }
            }
          }}
        >
          <div className="titlebar">
            <Logo />
            <small>Simulated demo</small>
            <div aria-hidden className="flex gap-6">
              <Minus />
              <Square />
              <X />
            </div>
          </div>
          <div className="workspace">
            <Sidebar tab={tab} go={go} />
            <div className="content">
              <div className="heading">
                <strong>{tabs[tab]}</strong>
                {count}
                <IconButton label="Refresh ports" onClick={refresh}>
                  <RefreshCw
                    key={scan}
                    className={scan ? "scanning" : undefined}
                  />
                </IconButton>
              </div>
              {tab === 1 || tab === 3 ? (
                <>
                  <div className="tools">
                    <SearchInput
                      inputRef={input}
                      value={query}
                      change={(s) => {
                        search(s);
                        select(-1);
                      }}
                    />
                    <select
                      aria-label="Protocol"
                      value={protocol}
                      onChange={(e) => filter(e.target.value)}
                    >
                      <option value="All">All</option>
                      <option>TCP</option>
                      <option>UDP</option>
                    </select>
                  </div>
                  {list.length ? (
                    <PortTable
                      rows={list}
                      actions={actions}
                      index={index}
                      order={order}
                      sort={(c) => sort((order === "↑" + c ? "↓" : "↑") + c)}
                    />
                  ) : (
                    <div className="empty">
                      {tab === 3 && !saved.length
                        ? "Bookmark a port to see it here."
                        : "No matching ports."}
                      <Button onClick={() => go(1)}>View active ports</Button>
                    </div>
                  )}
                </>
              ) : tab === 2 ? (
                <PortFinder rows={rows} />
              ) : tab === 4 ? (
                <div className="stack">
                  Restore all simulated processes and clear bookmarks.
                  <Button onClick={reset}>Reset demo</Button>
                </div>
              ) : (
                <div className="stack">
                  {saved.length} bookmarked · {rows.length} TCP services
                  <Button onClick={() => go(1)}>View active ports</Button>
                  <Button onClick={() => show("commands")}>
                    Command palette
                  </Button>
                </div>
              )}
            </div>
          </div>
          <div className="footline">
            <span role="status">{notice || "Localhost"}</span>
            <button onClick={() => show("commands")}>
              <Terminal />
              Commands
            </button>
            <button onClick={reset}>Reset demo</button>
          </div>
        </div>
      </div>
      <div className="chips">
        Try searching
        {["3000", "5173", "node", "python", "redis"].map((c) => (
          <button
            key={c}
            aria-pressed={tab === 1 && query.toLowerCase() === c}
            onClick={() => focus(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <section id="features">
        <FeatureSection
          title="Find what is running."
          copy="Search by port, process name or PID. Select a match to see what’s listening."
        >
          <SearchInput value={mini} change={find} />
          {rows
            .filter((r) => matches(r, mini))
            .slice(0, 3)
            .map((r) => (
              <button
                className="line"
                key={r.Port}
                onClick={() => actions.inspect(r)}
              >
                <StatusIndicator />
                {r.Port} · {r.Process}
                <span>PID {r.PID}</span>
              </button>
            ))}
          {!rows.some((r) => matches(r, mini)) && (
            <Button onClick={reset}>No matches · Reset</Button>
          )}
        </FeatureSection>
        <FeatureSection
          title="Free a port in seconds."
          copy="Inspect the service blocking your server before you decide to stop it."
        >
          {active ? (
            <>
              <code className="red">EADDRINUSE · localhost:3000</code>
              <Button onClick={() => actions.inspect(active)}>
                Inspect Next.js
              </Button>
            </>
          ) : (
            <>
              <span className="green">3000 available</span>
              <Button onClick={reset}>Reset demo</Button>
            </>
          )}
        </FeatureSection>
        <FeatureSection
          title="Find a free port."
          copy="Check a port before starting your server. If it’s taken, copy the next available number."
        >
          <PortFinder rows={rows} />
        </FeatureSection>
        <FeatureSection
          title="Know your processes."
          copy="Identify a service by its executable and see how long it’s been running."
        >
          <select
            aria-label="Process sample"
            value={detail}
            onChange={(e) => choose(+e.target.value)}
          >
            {data.map((r, i) => (
              <option value={i} key={i}>
                {r.Process} · sample
              </option>
            ))}
          </select>
          <ProcessDetails row={data[detail]} />
        </FeatureSection>
        <FeatureSection
          title="One shortcut away."
          copy="Search the command palette, use the arrow keys to choose a command and press Enter."
        >
          <Button onClick={() => show("commands")}>
            <Terminal />
            Command palette<Keycap>Ctrl Shift P</Keycap>
          </Button>
          {result}
        </FeatureSection>
        <FeatureSection
          title="Always within reach."
          copy="Check active ports or find an open one from the proposed Windows tray menu."
        >
          {tray && (
            <>
              <button className="line" onClick={() => focus()}>
                Active Ports {count}
              </button>
              <button className="line" onClick={() => show("finder")}>
                Port Finder
                <Search />
              </button>
            </>
          )}
          <button
            className="line"
            aria-expanded={tray}
            onClick={() => expand(!tray)}
          >
            <ChevronUp />
            <Logo />
            <Monitor />
          </button>
        </FeatureSection>
      </section>
      {modal && (
        <Modal close={() => show("")}>
          {modal === "details" ? (
            <>
              <ProcessDetails row={row} />
              <div className="line">
                <CopyButton value={"http://localhost:" + row.Port} />
                <Button className="red" onClick={() => show("stop")}>
                  Stop process
                </Button>
              </div>
            </>
          ) : modal === "stop" ? (
            <>
              <h3>
                Stop {row.Process} on {row.Port}?
              </h3>
              Only the simulated service will stop.
              <div className="line">
                <Button onClick={() => show("")}>Cancel</Button>
                <Button
                  className="red"
                  onClick={() => {
                    update(rows.filter((r) => r !== row));
                    mark(saved.filter((n) => n !== row.Port));
                    tell(row.Port + " available");
                    message(row.Port + " available");
                    show("");
                  }}
                >
                  Confirm stop
                </Button>
              </div>
            </>
          ) : modal === "commands" ? (
            <CommandPalette run={run} />
          ) : modal === "finder" ? (
            <PortFinder rows={rows} />
          ) : (
            result
          )}
        </Modal>
      )}
    </>
  );
}
