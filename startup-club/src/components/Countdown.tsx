"use client";
import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown({ to, caption }: { to: string; caption: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const t = new Date(to).getTime();
    const tick = () => setLeft(Math.max(0, t - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [to]);
  const s = left === null ? 0 : Math.floor(left / 1000);
  const cells = [["Days", Math.floor(s / 86400)], ["Hours", Math.floor((s % 86400) / 3600)], ["Min", Math.floor((s % 3600) / 60)], ["Sec", s % 60]] as const;
  return (
    <div>
      <p className="cd-cap" id="cd-cap">{caption}</p>
      {/* aria-live is off: a ticking region would be read out every second. The static sentence below is for screen readers. */}
      <div className="cd" role="timer" aria-labelledby="cd-cap">
        {cells.map(([l, n]) => (
          <div className="cd-cell" key={l}>
            <span className="cd-n" aria-hidden="true">{left === null ? "--" : pad(n)}</span>
            <span className="cd-l">{l}</span>
          </div>
        ))}
      </div>
      <p className="sr">{left === null ? "" : `${Math.floor(s / 86400)} days remaining`}</p>
    </div>
  );
}
