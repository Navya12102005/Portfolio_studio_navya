import { site } from "@/config/site";
export function Faq() {
  return (
    <div className="faq">
      {site.faq.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
