"use client";
import dynamic from "next/dynamic";
import orbPoster from "../../public/orb.webp";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, Rotate3d } from "lucide-react";
const Canvas = dynamic(() => import("./OrbCanvas"), { ssr: false });
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function Orb({ closing = false }: { closing?: boolean }) {
  const el = useRef<HTMLDivElement>(null),
    [visible, setVisible] = useState(false),
    [visited, visit] = useState(false),
    [paused, setPaused] = useState(false),
    [view, setView] = useState(0),
    [ready, setReady] = useState(false),
    [gl, setGl] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const probe = document.createElement("canvas").getContext("webgl2");
    setGl(!!probe);
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
    const io = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) visit(true);
    });
    io.observe(el.current!);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div className={closing ? "instrument closing-orb" : "instrument"} ref={el}>
      <div className="orb-stage">
        <img
          className="poster"
          src={orbPoster.src}
          alt="A glossy dark orb with a charcoal rim and two luminous eyes"
          style={{
            opacity: ready ? 0 : 1,
            transform: ready ? undefined : "rotate(" + view * 13 + "deg)",
          }}
        />
        {gl && visited && (
          <Boundary>
            <Canvas
              paused={paused || !visible}
              view={view}
              onReady={() => setReady(true)}
            />
          </Boundary>
        )}
      </div>
      {!closing && (
        <div className="instrument-id mono">
          FIG. 01 <i /> ORBITAL CORE
        </div>
      )}
      <div className="scene-tools">
        <button
          aria-label="Change orbital viewpoint"
          title="Change viewpoint"
          onClick={() => setView((v) => (v + 1) % 3)}
        >
          <Rotate3d size={17} />
        </button>
        {gl && (
          <button
            aria-label={paused ? "Play rotation" : "Pause rotation"}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        )}
      </div>
    </div>
  );
}

