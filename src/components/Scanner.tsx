"use client";
import { useState } from "react";
import { ArrowUpRight, Network } from "lucide-react";
function hostname(input: string) {
  const raw = input.trim();
  if (!raw || /\s|\\/.test(raw)) return "";
  try {
    const u = new URL(raw.includes("://") ? raw : "https://" + raw);
    const h = u.hostname.toLowerCase();
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      u.port ||
      h.length > 253 ||
      !h
        .split(".")
        .every((x) => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/.test(x)) ||
      !/\.[a-z]{2,}$/.test(h) ||
      /\.(local|localhost|internal|test|invalid|example|lan|corp|onion|arpa|home|private)$/.test(
        h,
      )
    )
      return "";
    return h;
  } catch {
    return "";
  }
}
export default function Scanner() {
  const [value, setValue] = useState(""),
    [auth, authorize] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState("");
  return (
    <form
      className="scanner-panel"
      onSubmit={(e) => {
        e.preventDefault();
        const h = hostname(value);
        if (!h) {
          setError(
            "Enter a public domain or HTTPS URL. IP addresses and local names are excluded.",
          );
          return;
        }
        if (auth) setResult(h);
      }}
    >
      <span className="mini">
        <Network size={16} /> DEMONSTRATION MODE
      </span>
      <h3>Public workspace</h3>
      <label htmlFor="host">Domain or HTTPS URL</label>
      <input
        id="host"
        value={value}
        placeholder="example.com"
        aria-invalid={!!error}
        aria-describedby="domain-error"
        onChange={(e) => {
          setValue(e.target.value);
          setError("");
          setResult("");
          authorize(false);
        }}
      />
      <p id="domain-error" className="error" role="status">
        {error}
      </p>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={auth}
          onChange={(e) => {
            authorize(e.target.checked);
            setResult("");
          }}
        />
        I own this domain, or I am authorized to assess it.
      </label>
      <button className="primary" disabled={!auth}>
        Start assessment <ArrowUpRight size={17} />
      </button>
      <p>Local simulation. No requests are sent to the entered host.</p>
      {result && (
        <div className="sample-result" role="status">
          <b>Sample map opened for {result}</b>
          <div className="sample-map">
            <div>
              Edge <b>→ TLS</b>
            </div>
            <div>
              Mail &amp; DNS <b>→ SPF</b>
            </div>
            <div>
              Exposure <b>→ Cookies</b>
            </div>
          </div>
          <p>
            Sample finding: a session cookie is missing its Secure attribute in
            the fixture. Host security is unverified.
          </p>
          <a href="#map">Inspect sample map ↗</a>
        </div>
      )}
    </form>
  );
}
