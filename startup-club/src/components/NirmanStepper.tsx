import { site } from "@/config/site";
export function NirmanStepper() {
  return (
    <ol className="stepper">
      {site.nirman.rounds.map((r) => (
        <li className="step" key={r.n}>
          <span className="step-n" aria-hidden="true">{r.n}</span>
          <h3><span className="sr">Round {r.n}: </span>{r.title}</h3>
          <p className="win">{r.window}</p>
          <p style={{ margin: 0 }}>{r.body}</p>
          <ul className="facts">{[...r.facts, r.result].map((f) => <li key={f}>{f}</li>)}</ul>
        </li>
      ))}
    </ol>
  );
}
