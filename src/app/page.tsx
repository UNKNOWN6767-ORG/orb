"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Menu,
  Minus,
  Plus,
  Shield,
  SquareTerminal,
  Waypoints,
  X,
  Layers3,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Orb from "../components/Orb";
import Editor from "../components/Editor";
import Universe from "../components/Universe";
import Scanner from "../components/Scanner";
import {
  findings,
  railNames,
  railDescriptions,
  stages,
  topics,
} from "../lib/data";
const download = "https://kaynos.in/downloads",
  nav = [
    ["The IDE", "ide"],
    ["Scan", "scanner"],
    ["Security Map", "map"],
    ["How It Works", "method"],
  ];
function Logo() {
  return (
    <a className="logo" href="#home" aria-label="ORB by Kaynos, home">
      <img src="/orb-mark.svg" alt="" />
      <b>ORB</b>
      <span>by Kaynos</span>
    </a>
  );
}
function GetIDE() {
  return (
    <a className="primary" href={download}>
      Get the IDE <ArrowUpRight size={18} />
    </a>
  );
}
function Label({ n, text }: { n: string; text: string }) {
  return (
    <div className="section-label mono">
      <span>{n}</span>
      <i />
      {text}
    </div>
  );
}
const risks = [
  ...findings.map((f) => [f.name, f.why, f.fix]),
  [
    "Object authorization",
    "A record lookup accepts a caller-supplied identifier.",
    "Check access to the specific record before returning it.",
  ],
  [
    "Embedded credentials",
    "A sensitive value appears in a source file.",
    "Remove the value, rotate the credential and load it through a secret store.",
  ],
];
export default function Page() {
  const [menu, toggle] = useState(false),
    [active, setActive] = useState(""),
    [rail, setRail] = useState(2),
    [risk, setRisk] = useState(0),
    [requested, request] = useState({ index: 0, revision: 0 }),
    [step, setStep] = useState(0),
    [topic, setTopic] = useState("TLS");
  const reduced = useReducedMotion(),
    root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const progress = root.current?.querySelector(".reading-progress");
    if (progress) {
      gsap.fromTo(
        progress,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: true },
        },
      );
    }
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".hero .orb-stage", {
        yPercent: 10,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.fromTo(
        ".closing-orb .orb-stage",
        { scale: 1.17 },
        {
          scale: 0.91,
          scrollTrigger: {
            trigger: ".final",
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );
      gsap.from(".editor", {
        y: 24,
        clipPath: "inset(8% 0 8% 0 round 12px)",
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".editor",
          start: "top bottom",
          end: "top 53%",
          scrub: 0.35,
        },
      });
    });
    media.add(
      "(min-width: 981px) and (prefers-reduced-motion: no-preference)",
      () => {
        const cleanups = [
          ["#rails", setRail],
          ["#method", setStep],
        ].map(([selector, change]) => {
          const section = document.querySelector(selector as string);
          if (!section) return null;
          return ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) =>
              (change as (n: number) => void)(
                Math.min(4, Math.floor(self.progress * 5)),
              ),
          });
        });
        return () => cleanups.forEach((item) => item?.kill());
      },
    );
    const observer = new IntersectionObserver(
      (list) => {
        for (const e of list) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-28% 0px -55%" },
    );
    root.current
      ?.querySelectorAll("section[id]")
      .forEach((el) => observer.observe(el));
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", esc);
    return () => {
      if (progress)
        gsap.getTweensOf(progress).forEach((tween) => {
          tween.scrollTrigger?.kill();
          tween.kill();
        });
      media.revert();
      observer.disconnect();
      window.removeEventListener("keydown", esc);
    };
  }, []);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="navwrap">
          <Logo />
          <nav
            className={menu ? "nav open" : "nav"}
            aria-label="Main navigation"
            id="nav"
          >
            {nav.map(([name, id]) => (
              <a
                key={id}
                aria-current={active === id ? "location" : undefined}
                href={"#" + id}
                onClick={() => toggle(false)}
              >
                {name}
              </a>
            ))}
            <a href="https://kaynos.in">
              Kaynos <ArrowUpRight size={12} />
            </a>
          </nav>
          <div className="nav-actions">
            <GetIDE />
            <button
              className="hamb"
              aria-expanded={menu}
              aria-controls="nav"
              aria-label={menu ? "Close menu" : "Open menu"}
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main" ref={root}>
        <div className="reading-progress" aria-hidden="true" />
        <section id="home" className="hero" data-enter>
          <div className="hero-grid" />
          <div className="stars" aria-hidden="true">
            {Array.from({ length: 58 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 47.79) % 100) + "%",
                  top: ((i * 29.37) % 100) + "%",
                  opacity: 0.2 + (i % 5) * 0.13,
                }}
              />
            ))}
          </div>
          <div className="wrap hero-stage">
            <div className="hero-copy">
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="eyebrow mono">
                  <i /> INDIA <span>/</span> SECURITY-FOCUSED CODE EDITOR
                </div>
                <h1 aria-label="Code beyond the visible.">
                  <span className="headline-mask" aria-hidden="true">
                    <span>Code beyond</span>
                  </span>
                  <span className="headline-mask" aria-hidden="true">
                    <span>
                      the <em>visible.</em>
                    </span>
                  </span>
                </h1>
                <p>
                  India’s first security-focused code editor. VAPT on source,
                  security architecture, and confirm-before-change — built into
                  your workspace.
                </p>
                <div className="actions">
                  <GetIDE />
                  <a className="secondary" href="#ide">
                    Explore ORB <ArrowDown size={16} />
                  </a>
                </div>
              </motion.div>
            </div>
            <Orb />
          </div>
          <div className="wrap hero-bottom">
            <a href="#ide" className="scroll mono">
              <ArrowDown size={14} /> SCROLL TO EXPLORE
            </a>
            <div className="position">
              <b /> <i /> <i /> <i />
            </div>
            <span className="mono">
              <b>01</b> / 09
            </span>
          </div>
        </section>
        <section className="chapter" id="ide">
          <div className="wrap">
            <Label n="02" text="THE WORKSPACE" />
            <div className="chapter-head">
              <h2>Enter the editor.</h2>
              <p>
                Open a source file, trace a sample finding, and review the patch
                before it changes a line.
              </p>
            </div>
            <Editor rail={rail} setRail={setRail} requested={requested} />
          </div>
        </section>
        <section className="chapter map-chapter" id="map">
          <div className="wrap split">
            <div>
              <Label n="03" text="SECURITY MAP" />
              <h2>
                The security
                <br />
                <em>universe.</em>
              </h2>
              <p>
                Follow the relationships between edge controls, mail
                infrastructure, and exposed assets. Select a node to inspect its
                role.
              </p>
            </div>
            <Universe />
          </div>
        </section>
        <section className="chapter" id="source">
          <div className="wrap">
            <Label n="04" text="VAPT ON SOURCE" />
            <h2>
              Find the risk before
              <br />
              it finds you.
            </h2>
            <div className="risk-layout">
              <div className="rows">
                {[
                  "JWT verification",
                  "SQL injection",
                  "SSRF",
                  "IDOR",
                  "Credentials & secrets",
                ].map((r, i) => (
                  <button
                    key={r}
                    aria-pressed={risk === i}
                    onClick={() => setRisk(i)}
                  >
                    <span className="mono">0{i + 1}</span>
                    {r}
                    <ArrowDownRight size={18} />
                  </button>
                ))}
              </div>
              <div className="risk-detail" aria-live="polite">
                <Shield size={29} />
                <div className="mini">SAMPLE SOURCE REVIEW</div>
                <h3>{risks[risk][0]}</h3>
                <p>{risks[risk][1]}</p>
                <div className="flow-trace" key={risk}>
                  <span>
                    {
                      [
                        "token",
                        "request.id",
                        "query.url",
                        "object.id",
                        "source",
                      ][risk]
                    }
                  </span>
                  <i aria-hidden="true" />
                  <span>
                    {
                      ["claims", "query", "upstream", "record", "credential"][
                        risk
                      ]
                    }
                  </span>
                </div>
                <hr />
                <span className="mini">SUGGESTED REMEDIATION</span>
                <p>{risks[risk][2]}</p>
                {risk < 3 && (
                  <a
                    href="#ide"
                    onClick={() => {
                      setRail(2);
                      request((old) => ({
                        index: risk,
                        revision: old.revision + 1,
                      }));
                    }}
                  >
                    Review in editor <ArrowRight size={16} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
        <section className="chapter rails" id="rails">
          <div className="wrap">
            <Label n="05" text="EDITOR NAVIGATION" />
            <h2>Five security rails.</h2>
            <div className="rail-selector">
              {railNames.map((n, i) => (
                <button
                  aria-pressed={rail === i}
                  key={n}
                  onClick={() => setRail(i)}
                >
                  <span>0{i + 1}</span>
                  {n}
                </button>
              ))}
            </div>
            <div className="rail-feature">
              <div className="rail-glyph">
                {rail === 2 ? (
                  <Shield />
                ) : rail === 1 ? (
                  <Layers3 />
                ) : rail === 3 ? (
                  <Waypoints />
                ) : (
                  <SquareTerminal />
                )}
              </div>
              <div>
                <span className="mini">RAIL 0{rail + 1}</span>
                <h3>{railNames[rail]}</h3>
                <p>{railDescriptions[rail]}</p>
                <a href="#ide">
                  Open this rail <ArrowRight size={16} />
                </a>
              </div>
            </div>
          </div>
        </section>
        <section className="chapter" id="scanner">
          <div className="wrap split">
            <div>
              <Label n="06" text="PUBLIC WORKSPACE" />
              <h2>
                Prove the <em>host.</em>
              </h2>
              <p>
                Explore the authorized domain assessment workflow. ORB’s
                methodology uses passive, low-impact observations within an
                agreed scope.
              </p>
            </div>
            <Scanner />
          </div>
        </section>
        <section className="chapter method" id="method">
          <div className="wrap">
            <Label n="07" text="SECURITY METHODOLOGY" />
            <h2>
              Your agent of record
              <br />
              is the evidence.
            </h2>
            <div className="method-steps">
              {stages.map(([s], i) => (
                <button
                  key={s}
                  aria-pressed={step === i}
                  onClick={() => setStep(i)}
                >
                  <span className="mono">0{i + 1}</span>
                  <b>{s}</b>
                </button>
              ))}
            </div>
            <div className="step-detail">
              <span className="mono">STEP 0{step + 1} / 05</span>
              <h3>{stages[step][0]}</h3>
              <p>{stages[step][1]}</p>
              <button onClick={() => setStep((step + 1) % 5)}>
                Next stage <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
        <section className="chapter" id="coverage">
          <div className="wrap">
            <Label n="08" text="SECURITY COVERAGE" />
            <h2>Inside the coverage.</h2>
            <div className="coverage">
              {Object.keys(topics).map((n) => (
                <button
                  key={n}
                  aria-pressed={topic === n}
                  onClick={() => setTopic(n)}
                >
                  {n}
                  {topic === n ? <Minus size={17} /> : <Plus size={17} />}
                </button>
              ))}
            </div>
            <div className="topic" aria-live="polite">
              <Check size={20} />
              <b>{topic}</b>
              {topics[topic]}
            </div>
          </div>
        </section>
        <section className="chapter final" id="download">
          <div className="wrap">
            <Label n="09" text="ORB BY KAYNOS" />
            <Orb closing />
            <h2>
              The future of secure
              <br />
              development starts <em>here.</em>
            </h2>
            <p>
              Open the editor. Understand the architecture. Find the risk.
              Verify the fix.
            </p>
            <div className="actions">
              <GetIDE />
              <a className="secondary" href="https://kaynos.in/#contact">
                Talk to Kaynos <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Logo />
          <span>Kaynos Private Limited</span>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
