import type { Metadata } from "next";
import { site } from "@/config/site";
import { PageHead } from "@/components/PageHead";
import { Faq } from "@/components/Faq";

export const metadata: Metadata = { title: "Contact and FAQ", description: "Email, social links, campus address and answers to common questions about tickets, entry and certificates." };

export default function Contact() {
  const c = site.contact;
  return (
    <>
      <PageHead eyebrow="Contact" title="Talk to the club.">Questions about tickets, sponsorship, Nirman 2.0 or joining the team.</PageHead>
      <section className="section">
        <div className="wrap grid g3">
          <div className="card accent"><h3>Email</h3><p><a href={`mailto:${c.email}`}>{c.email}</a></p></div>
          <div className="card accent c2"><h3>Social</h3><p><a href={c.instagram} target="_blank" rel="noopener noreferrer">Instagram</a><br /><a href={c.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></p></div>
          <div className="card accent c3"><h3>Campus</h3><address style={{ fontStyle: "normal" }}>{c.address.map((l) => <div key={l}>{l}</div>)}</address></div>
        </div>
      </section>
      <section className="section grey" id="faq" aria-labelledby="faqh">
        <div className="wrap"><p className="eyebrow">FAQ</p><h2 id="faqh">Good questions</h2><Faq /></div>
      </section>
    </>
  );
}
