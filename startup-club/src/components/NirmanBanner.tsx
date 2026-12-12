import Link from "next/link";
import { nirmanRegistration } from "@/lib/dates";
import { site } from "@/config/site";

export function NirmanBanner({ cta = true }: { cta?: boolean }) {
  const { state, closes } = nirmanRegistration();
  const days = Math.max(0, Math.ceil((closes.getTime() - Date.now()) / 86_400_000));
  if (state === "upcoming")
    return <div className="banner info" role="status"><span className="grow">Round 1 registration opens 15 December and closes 31 December.</span></div>;
  if (state === "closed")
    return <div className="banner bad" role="status"><span className="grow">Round 1 registration closed on 31 December. PPT uploads for registered teams stay open until 10 January.</span></div>;
  return (
    <div className="banner warn" role="status">
      <span className="grow">Round 1 registration closes <b>31 December</b> · {days} {days === 1 ? "day" : "days"} left · {site.nirman.maxTeams} team slots</span>
      {cta && <Link className="btn btn-orange btn-sm" href="/nirman/register">Register your team</Link>}
    </div>
  );
}
