"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { demoWedding } from "@/app/_data/demo-wedding";
import { useHydrated } from "@/lib/use-hydrated";
import dashboard from "../../../(dashboard)/app/dashboard.module.css";
import styles from "../demo.module.css";

export function WeddingSettings() {
  const hydrated = useHydrated();
  const [saved, setSaved] = useState("");
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = new FormData(event.currentTarget);
    const couple = `${details.get("groom")} & ${details.get("bride")}`;
    setSaved(`Sample details saved for ${details.get("title") || couple} in ${details.get("location")}.`);
  }

  return <>
    <form className={dashboard.planningCard} onSubmit={save} onChange={() => setSaved("")} onReset={() => setSaved("")}>
      <div className={styles.filters}>
        <label>Bride’s name<input name="bride" defaultValue={demoWedding.bride} required maxLength={100} /></label>
        <label>Groom’s name<input name="groom" defaultValue={demoWedding.groom} required maxLength={100} /></label>
        <label>Wedding date<input name="date" type="date" defaultValue={demoWedding.date} required /></label>
        <label>Location<input name="location" defaultValue={demoWedding.location} required maxLength={200} /></label>
        <label>Time zone<input name="timeZone" defaultValue={demoWedding.timeZone} required /></label>
        <label>Wedding title<input name="title" defaultValue={demoWedding.couple} maxLength={60} /></label>
        <label>Description<input name="description" defaultValue="A weekend of ceremonies and celebrations with our families." maxLength={240} /></label>
      </div>
      <div className={styles.actions}>
        <button className={dashboard.primaryAction} type="submit" disabled={!hydrated}>Save sample changes</button>
        <button className={dashboard.secondaryAction} type="reset">Reset</button>
      </div>
      {saved && <p role="status">{saved}</p>}
    </form>
    <div className={styles.actions}><Link className={dashboard.secondaryAction} href="/demo/onboarding">Preview wedding setup</Link></div>
  </>;
}
