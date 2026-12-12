import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { SubmissionForm } from "@/components/SubmissionForm";
import { store } from "@/lib/store";
import { safeEqual, sha256 } from "@/lib/crypto";
import { submissionOpen } from "@/lib/dates";

export const metadata: Metadata = { title: "Submit your PPT: Nirman 2.0", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Submission({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ key?: string }> }) {
  const [{ id }, { key = "" }] = await Promise.all([params, searchParams]);
  const t = await store.getTeam(id);
  if (!t || !safeEqual(sha256(key), t.keyHash)) notFound();
  return (
    <>
      <PageHead eyebrow={`Nirman 2.0 · ${t.ref}`} title={`Idea deck for ${t.name}`}>Uploads close on 10 January.</PageHead>
      <section className="section"><div className="wrap"><SubmissionForm teamId={t.id} keyStr={key} open={submissionOpen()} current={t.ppt?.originalName} /></div></section>
    </>
  );
}
