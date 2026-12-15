import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { demoWedding, formatDemoDate } from "@/app/_data/demo-wedding";
import { formatInr } from "@/lib/inr";
import { daysUntilWedding, formatWeddingDate } from "@/modules/wedding/wedding-date";
import { WeddingCountdown } from "../../(dashboard)/app/wedding-countdown";
import styles from "../../(dashboard)/app/dashboard.module.css";
import { expenseTotal, peopleAttending, vendors } from "./_data/workspace";

export const metadata: Metadata = { title: "Saiteja & Jyothika · Demo workspace" };

export default function DemoDashboard() {
  const { couple, date, location, timeZone, events, tasks, guests } = demoWedding;
  const metrics = [
    { label: "Events", value: events.length, link: "View events", href: "/demo/events" },
    { label: "Tasks completed", value: `${tasks.filter(({ status }) => status === "Completed").length} / ${tasks.length}`, link: "View tasks", href: "/demo/tasks" },
    { label: "Guest groups", value: guests.totalGroups, link: "View guest list", href: "/demo/guests" },
    { label: "RSVP responses", value: guests.responseCount, link: `${peopleAttending} people attending`, href: "/demo/guests/rsvps" },
    { label: "Total expenses", value: formatInr(expenseTotal), link: "View expenses", href: "/demo/expenses" },
    { label: "Active vendors", value: vendors.length, link: "View vendors", href: "/demo/vendors" },
  ];

  return <main className={styles.overview}>
    <section className={styles.hero} aria-labelledby="demo-couple">
      <div className={styles.heroDetails}>
        <h1 id="demo-couple">{couple}</h1>
        <dl className={styles.details}>
          <div><dt>Wedding date</dt><dd><time dateTime={date}>{formatWeddingDate(date)}</time></dd></div>
          <div><dt>Location</dt><dd>{location}</dd></div>
        </dl>
        <p className={styles.description}>Explore a sample wedding, from planning the ceremonies to sharing photos with guests.</p>
        <div className={styles.actions}>
          <Link href="/demo/edit" className={styles.primaryAction}>Wedding details</Link>
          <Link href="/demo/members" className={styles.secondaryAction}>Wedding members</Link>
        </div>
      </div>
      <div className={styles.countdownPanel}>
        <Image src="/wedding-hero.jpg" alt="" fill preload sizes="(min-width: 64rem) 35vw, 94vw" className={styles.heroImage} />
        <WeddingCountdown weddingDate={date} timeZone={timeZone} initialDays={daysUntilWedding(date, timeZone)} />
        <p className={styles.timeZone}>{timeZone}</p>
      </div>
    </section>

    <section className={styles.summary} aria-labelledby="demo-planning">
      <div className={styles.sectionHeading}><h2 id="demo-planning">Planning at a glance</h2></div>
      <dl className={styles.metrics}>{metrics.map(({ label, value, link, href }) =>
        <div key={href} className={styles.metric}><dt>{label}</dt><dd>{value}
          <Link href={href} className={styles.metricLink}>{link}</Link>
        </dd></div>)}</dl>
    </section>

    <div className={styles.planningLists}>
      <section className={styles.planningCard} aria-labelledby="demo-schedule">
        <div className={styles.sectionHeading}><h2 id="demo-schedule">Wedding schedule</h2></div>
        <ul className={styles.previewList}>{events.map((event) =>
          <li key={event.id}><time dateTime={event.date} className={styles.eventDate}>
            <span>{formatDemoDate(event.date, { month: "short" })}</span>
            <strong>{formatDemoDate(event.date, { day: "numeric" })}</strong>
          </time><div>
            <h3><Link href={`/demo/events#${event.id}`}>{event.name}</Link></h3><p>{event.time} · {event.venue}</p>
          </div></li>)}</ul>
      </section>
      <section className={styles.planningCard} aria-labelledby="demo-tasks">
        <div className={styles.sectionHeading}><h2 id="demo-tasks">Open tasks</h2></div>
        <ul className={styles.previewList}>{tasks.filter(({ status }) => status !== "Completed").map((task) =>
          <li key={task.id} className={styles.task}><div>
            <h3><Link href={`/demo/tasks#${task.id}`}>{task.name}</Link></h3>
            <p>{task.assignee} · Due {formatWeddingDate(task.dueDate)}</p>
          </div><span className={styles.taskStatus}>{task.status}</span></li>)}</ul>
      </section>
    </div>
  </main>;
}
