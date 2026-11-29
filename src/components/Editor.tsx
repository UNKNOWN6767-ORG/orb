"use client";
import { useEffect, useRef, useState } from "react";
import {
  Command,
  FileCode2,
  FolderOpen,
  ShieldCheck,
  X,
  ChevronRight,
  Check,
  Terminal,
} from "lucide-react";
import { files, findings, railDescriptions, railNames } from "../lib/data";
const sources = [
  [
    "// Authentication boundary",
    "import { policy } from './policy';",
    "export function session(token: string) {",
    findings[0].before,
    "  return claims.subject;",
    "}",
  ],
  [
    "// Public API handlers",
    "import { db, client } from './services';",
    "export function user(req: Request) {",
    findings[1].before,
    "}",
    "",
    "export function upstream(req: Request) {",
    findings[2].before,
    "}",
  ],
  [
    "// Compatibility layer",
    "export function retiredAdapter() {",
    "  return 'legacy';",
    "}",
  ],
  [
    "// Interface configuration",
    "const serviceKey = '••••••••';",
    "export const label = 'Workspace';",
  ],
  [
    "// Result view",
    "export function title(result: Result) {",
    "  return result.name.trim();",
    "}",
  ],
];
export default function Editor({
  rail,
  setRail,
  requested,
}: {
  rail: number;
  setRail: (n: number) => void;
  requested: { index: number; revision: number };
}) {
  const [file, setFile] = useState(0),
    [sel, select] = useState(0),
    [fixed, fix] = useState<number[]>([]),
    [modal, show] = useState(""),
    [query, search] = useState(""),
    [menu, setMenu] = useState(""),
    [ask, setAsk] = useState(""),
    [answer, setAnswer] = useState("");
  const dialog = useRef<HTMLDialogElement>(null),
    f = findings[sel];
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal();
    } else dialog.current?.close();
  }, [modal]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search("");
        show("Commands");
      }
      if (e.key === "Escape") setMenu("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  function choose(i: number) {
    select(i);
    setFile(findings[i].file);
    setRail(2);
  }
  useEffect(() => {
    if (requested.revision) {
      select(requested.index);
      setFile(findings[requested.index].file);
    }
  }, [requested]);
  function openFile(i: number) {
    setFile(i);
    const j = findings.findIndex((f) => f.file === i);
    if (j >= 0) select(j);
  }
  function reset() {
    fix([]);
    choose(0);
    setAnswer("");
    setAsk("");
  }
  const commands = [
    ...files.map((name, i) => ({
      label: "Open src/" + name,
      run: () => openFile(i),
    })),
    ...railNames.map((name, i) => ({
      label: "Switch to " + name,
      run: () => setRail(i),
    })),
    {
      label: "Show security map",
      run: () => document.getElementById("map")?.scrollIntoView(),
    },
    { label: "Show findings", run: () => choose(0) },
    { label: "Reset demo", run: reset },
  ];
  const options: Record<string, { label: string; run: () => void }[]> = {
    File: commands.slice(0, 5),
    Edit: [commands.at(-1)!],
    View: commands.slice(5, 10),
    Go: commands.slice(10, 12),
    Help: [{ label: "Ask Orb", run: () => show("Ask Orb") }],
  };
  return (
    <div className="editor app-frame">
      <div className="editor-bar">
        <b>◉ ORB</b>
        <div className="menus">
          {Object.keys(options).map((m) => (
            <div key={m}>
              <button
                aria-expanded={menu === m}
                onClick={() => setMenu(menu === m ? "" : m)}
              >
                {m}
              </button>
              {menu === m && (
                <div className="popover">
                  {options[m].map((c) => (
                    <button
                      key={c.label}
                      onClick={() => {
                        c.run();
                        setMenu("");
                      }}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <button
          className="cmd"
          onClick={() => {
            search("");
            show("Commands");
          }}
          aria-label="Open command palette"
        >
          <Command size={14} /> K
        </button>
      </div>
      <div className="editor-body">
        <aside>
          <span className="mini">
            <FolderOpen size={14} /> EXPLORER
          </span>
          <p className="mono">⌄ src</p>
          {files.map((name, i) => (
            <button
              key={name}
              className={file === i ? "chosen" : ""}
              onClick={() => openFile(i)}
            >
              <FileCode2 size={13} />
              {name}
            </button>
          ))}
        </aside>
        <div className="code">
          <div className="filetab">
            <FileCode2 size={14} />
            {files[file]}
          </div>
          <pre>
            {sources[file].map((line, i) => {
              const idx = findings.findIndex(
                (a) => a.file === file && a.line === i + 1,
              );
              return (
                <span
                  key={i}
                  className={idx === sel && rail === 2 ? "highlight" : ""}
                >
                  <em>{String(i + 1).padStart(2, "0")}</em>
                  {idx >= 0 && fixed.includes(idx) ? findings[idx].after : line}
                </span>
              );
            })}
          </pre>
        </div>
        <div className="finding">
          <span className="mini">
            <ShieldCheck size={15} /> SECURITY RAIL
          </span>
          <label className="sr" htmlFor="rail">
            Security rail
          </label>
          <select
            id="rail"
            value={rail}
            onChange={(e) => setRail(+e.target.value)}
          >
            {railNames.map((r, i) => (
              <option key={r} value={i}>
                {r}
              </option>
            ))}
          </select>
          {rail === 2 ? (
            <>
              <label className="mini" htmlFor="finding">
                SAMPLE FINDINGS
              </label>
              <select
                id="finding"
                value={sel}
                onChange={(e) => choose(+e.target.value)}
              >
                {findings.map((x, i) => (
                  <option key={x.id} value={i}>
                    {x.id} · {x.name}
                  </option>
                ))}
              </select>
              <div className="severity">
                {fixed.includes(sel) ? "Patched" : f.severity + " severity"} ·{" "}
                {f.id}
              </div>
              <h3>{f.name}</h3>
              <p>{f.why}</p>
              <small>
                src/{files[f.file]} · L{f.line}
              </small>
              <button
                className="small-action"
                disabled={fixed.includes(sel)}
                onClick={() => show("Review patch")}
              >
                {fixed.includes(sel) ? (
                  <Check size={15} />
                ) : (
                  <ChevronRight size={15} />
                )}{" "}
                {fixed.includes(sel) ? "Patch applied" : "Review patch"}
              </button>
            </>
          ) : (
            <>
              <h3>{railNames[rail]}</h3>
              <p>{railDescriptions[rail]}</p>
              <p className="mono">
                {
                  [
                    "legacy.ts · unused adapter",
                    "ui.ts · veiled value",
                    "",
                    "view.ts · check nullable name",
                    "No sample entries",
                  ][rail]
                }
              </p>
              {rail !== 4 && (
                <button
                  className="small-action"
                  onClick={() => openFile([2, 3, 0, 4, 0][rail])}
                >
                  Open source <ChevronRight size={14} />
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <div className="editor-status">
        <span>
          <i className="dot" /> Local-only simulation
        </span>
        <button onClick={() => show("Ask Orb")}>
          <Terminal size={14} /> Ask Orb
        </button>
      </div>
      <dialog
        aria-labelledby="dialog-title"
        ref={dialog}
        onClose={() => show("")}
      >
        <div className="dialog-head">
          <h3 id="dialog-title">{modal}</h3>
          <button aria-label="Close dialog" onClick={() => show("")}>
            <X size={18} />
          </button>
        </div>
        {modal === "Commands" && (
          <>
            <label htmlFor="cmdSearch">Find a command</label>
            <input
              id="cmdSearch"
              autoFocus
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <div className="command-list">
              {commands
                .filter((c) =>
                  c.label.toLowerCase().includes(query.toLowerCase()),
                )
                .map((c) => (
                  <button
                    key={c.label}
                    onClick={() => {
                      show("");
                      c.run();
                    }}
                  >
                    {c.label}
                    <ChevronRight size={14} />
                  </button>
                ))}
            </div>
          </>
        )}
        {modal === "Review patch" && (
          <>
            <span className="mini">{f.id} · SIMULATED PATCH</span>
            <p>{f.fix}</p>
            <pre className="diff">
              − {f.before.trim()}
              {"\n"}+ {f.after.trim()}
            </pre>
            <div className="actions">
              <button onClick={() => show("")}>Cancel</button>
              <button
                className="primary"
                onClick={() => {
                  fix((old) => Array.from(new Set([...old, sel])));
                  setFile(f.file);
                  show("");
                }}
              >
                Confirm patch <Check size={15} />
              </button>
            </div>
          </>
        )}
        {modal === "Ask Orb" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAnswer(f.name + ". " + f.why + " " + f.fix);
            }}
          >
            <p>
              Ask about the selected sample finding. Responses use the local
              demo notes.
            </p>
            <label htmlFor="ask">Your question about {f.id}</label>
            <input
              id="ask"
              required
              value={ask}
              onChange={(e) => setAsk(e.target.value)}
            />
            <button className="small-action">Show finding context</button>
            <p aria-live="polite">{answer}</p>
          </form>
        )}
      </dialog>
    </div>
  );
}
