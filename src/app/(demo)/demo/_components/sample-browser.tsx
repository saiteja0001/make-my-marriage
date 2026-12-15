"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { demoWedding } from "@/app/_data/demo-wedding";
import { GalleryQr } from "../../../(dashboard)/app/photos/gallery-qr";
import dashboard from "../../../(dashboard)/app/dashboard.module.css";
import { galleryPhotos } from "../_data/workspace";
import styles from "../demo.module.css";

export type SampleRecord = {
  id: string;
  title: string;
  detail: string;
  label: string;
  category?: string;
  href?: string;
};

export function SampleBrowser({ records, filterLabel }: { records: SampleRecord[]; filterLabel: string }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const filters = [...new Set(records.map(({ label, category }) => category ?? label))];
  const visible = records.filter(({ title, detail, label, category }) =>
    (!filter || (category ?? label) === filter) && `${title} ${detail} ${label}`.toLowerCase().includes(query.trim().toLowerCase()));

  return <>
    <div className={styles.filters}>
      <label>Search<input type="search" value={query} onChange={(event) => setQuery(event.currentTarget.value)} /></label>
      <label>{filterLabel}<select value={filter} onChange={(event) => setFilter(event.currentTarget.value)}>
        <option value="">All</option>{filters.map((option) => <option key={option}>{option}</option>)}
      </select></label>
    </div>
    <ul className={styles.records}>
      {visible.map(({ id, title, detail, label, href }) =>
        <li id={id.replaceAll(" ", "-")} key={id} className={dashboard.planningCard}>
          <div><h2>{href ? <Link href={href}>{title}</Link> : title}</h2><p>{detail}</p></div>
          <span className={dashboard.taskStatus}>{label}</span>
        </li>)}
    </ul>
    {visible.length === 0 && <p role="status">No sample records match your search.</p>}
  </>;
}

const subscribe = () => () => {};
const guestGalleryPath = "/demo/photos/guest";
const galleryUrl = () => new URL(guestGalleryPath, window.location.origin).href;

export function SampleGallery({ guest }: { guest: boolean }) {
  const [selected, setSelected] = useState("");
  const [uploads, setUploads] = useState(false);
  const [selection, setSelection] = useState("");
  const url = useSyncExternalStore(subscribe, galleryUrl, () => null);
  return <>
    <div className={styles.filters}>
      <label>Event<select value={selected} onChange={(event) => setSelected(event.currentTarget.value)}>
        <option value="">All events</option>{galleryPhotos.map(({ event }) => <option key={event}>{event}</option>)}
      </select></label>
      {guest
        ? <Link className={dashboard.secondaryAction} href="/demo/photos">Organiser gallery</Link>
        : <Link className={dashboard.secondaryAction} href={guestGalleryPath}>Open guest gallery</Link>}
    </div>
    <ul className={styles.photos}>
      {galleryPhotos.filter(({ event }) => !selected || selected === event).map(({ title, event, src }) =>
        <li key={src} className={dashboard.planningCard}>
          <a href={src} target="_blank" rel="noreferrer" className={styles.photo}>
            <Image src={src} alt={title} fill sizes="(min-width: 64rem) 25vw, (min-width: 40rem) 40vw, 85vw" />
          </a>
          <h2>{title}</h2><p>{event} · <a href={src} download>Download</a></p>
        </li>)}
    </ul>
    <div className={styles.galleryTools}>
      {guest ? <section className={dashboard.planningCard}>
        <h2>Guest photo upload</h2>
        <p>Choose sample photos to preview the selection step. Files stay on your device.</p>
        <label className={styles.file}>Choose photos<input type="file" multiple accept="image/*"
          onChange={(event) => setSelection(Array.from(event.currentTarget.files ?? [], ({ name }) => name).join(", "))} /></label>
        {selection && <p role="status">Selected {selection}</p>}
      </section> : <section className={dashboard.planningCard}>
        <h2>Gallery sharing</h2>
        <label className={styles.toggle}><input type="checkbox" checked={uploads}
          onChange={(event) => setUploads(event.currentTarget.checked)} /> Allow guest uploads on the sample sign</label>
        <GalleryQr url={url} coupleNames={demoWedding.couple} uploadsEnabled={uploads} pending={false} />
      </section>}
    </div>
  </>;
}
