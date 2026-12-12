import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="section"><div className="wrap">
      <p className="eyebrow">404</p><h1>That page does not exist.</h1>
      <p><Link className="btn btn-navy" href="/">Back to the corridor</Link></p>
    </div></main>
  );
}
