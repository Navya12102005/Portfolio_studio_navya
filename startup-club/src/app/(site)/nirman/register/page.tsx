import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { NirmanBanner } from "@/components/NirmanBanner";
import { NirmanForm } from "@/components/NirmanForm";
import { nirmanRegistration } from "@/lib/dates";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Register your team: Nirman 2.0" };
export const dynamic = "force-dynamic";

export default function Register() {
  const { state } = nirmanRegistration();
  return (
    <>
      <PageHead eyebrow="Nirman 2.0 · Round 1" title="Register your team.">Teams of up to {site.nirman.maxMembers}. Registration is {site.nirman.registrationFee === 0 ? "free" : `₹${site.nirman.registrationFee}`} and separate from StartUp Synergy tickets.</PageHead>
      <section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
        <div style={{ marginBottom: "1.5rem" }}><NirmanBanner cta={false} /></div>
        <NirmanForm open={state === "open"} />
      </div></section>
    </>
  );
}
