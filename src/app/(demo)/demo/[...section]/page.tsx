import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { demoWedding } from "@/app/_data/demo-wedding";
import { formatInr } from "@/lib/inr";
import { formatWeddingDate } from "@/modules/wedding/wedding-date";
import { GuestInvitation } from "../../../invite/[token]/guest-invitation";
import { GuestInvitationDelivery } from "../../../(dashboard)/app/guests/[guestId]/invitation-delivery";
import dashboard from "../../../(dashboard)/app/dashboard.module.css";
import { SampleBrowser, SampleGallery } from "../_components/sample-browser";
import { WeddingSettings } from "../_components/wedding-settings";
import { expenseTotal, expenses, guestGroups, peopleAttending, sampleInvitation, vendors } from "../_data/workspace";
import styles from "../demo.module.css";

const sections = {
  events: { title: "Events", description: "See the ceremony schedule, times, and venues for the wedding." },
  tasks: { title: "Wedding tasks", description: "See who owns each task, when it’s due, and what’s already done." },
  guests: { title: "Guest List", description: "Browse guest groups, party limits, and invitation status." },
  "guests/rsvps": { title: "RSVP Summary", description: "Track group responses and see how many guests are attending." },
  invitations: { title: "Invitation delivery", description: "Preview a guest group’s email and WhatsApp invitation. Try sending a sample email in the preview." },
  "invitations/guest": { title: "Sample guest invitation", description: "View the guest itinerary and try responding to the invitation." },
  expenses: { title: "Expenses", description: "Track wedding costs and payment status alongside events and vendors." },
  vendors: { title: "My Vendors", description: "Keep track of booked and shortlisted vendors and what they’re helping with." },
  "vendors/discover": { title: "Discover Vendors", description: "Explore example vendor search results for Hyderabad. The organiser workspace uses live Google Places search." },
  photos: { title: "Wedding Gallery", description: "Browse photos by event and preview the sharing and printable QR options." },
  "photos/guest": { title: "Guest gallery", description: "See the photos guests can view and try selecting photos to contribute." },
  edit: { title: "Wedding Details", description: "Try editing the sample wedding details. Changes stay on this page." },
  members: { title: "Wedding Members", description: "Admin and Manager roles, plus a sample invitation awaiting acceptance." },
  onboarding: { title: "Wedding setup", description: "See the steps a couple takes to create a wedding workspace." },
};

type Section = keyof typeof sections;
type Props = { params: Promise<{ section: string[] }> };

async function getSection(params: Props["params"]) {
  const key = (await params).section.join("/");
  if (!Object.hasOwn(sections, key)) notFound();
  return key as Section;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section: section.split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${sections[await getSection(params)].title} · Demo` };
}

function DemoMetrics({ items }: { items: readonly (readonly [string, string | number])[] }) {
  return <dl className={`${dashboard.metrics} ${styles.metrics}`}>{items.map(([label, value]) =>
    <div key={label} className={dashboard.metric}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function SectionContent({ section }: { section: Exclude<Section, "invitations/guest"> }) {
  switch (section) {
    case "events":
      return <SampleBrowser filterLabel="Ceremony" records={demoWedding.events.map(({ id, name, date, time, venue }) =>
        ({ id, title: name, detail: `${formatWeddingDate(date)} · ${time} · ${venue}`, category: name, label: "Scheduled" }))} />;
    case "tasks":
      return <SampleBrowser filterLabel="Status" records={demoWedding.tasks.map(({ id, name, dueDate, assignee, status }) =>
        ({ id, title: name, detail: `${assignee} · Due ${formatWeddingDate(dueDate)}`, label: status }))} />;
    case "guests":
    case "guests/rsvps": {
      const rsvps = section === "guests/rsvps";
      return <>
        <DemoMetrics items={[["Guest groups", guestGroups.length], ["Responded", demoWedding.guests.responseCount], ["People attending", peopleAttending]]} />
        <div className={styles.actions}>
          <Link className={dashboard.secondaryAction} href={rsvps ? "/demo/guests" : "/demo/guests/rsvps"}>{rsvps ? "Guest List" : "RSVP Summary"}</Link>
          <Link className={dashboard.primaryAction} href="/demo/invitations">Invitation delivery</Link>
        </div>
        <SampleBrowser filterLabel="RSVP status" records={guestGroups.map(({ id, name, limit, attending, invitation, status }) =>
          ({ id, title: name, detail: rsvps ? `${attending} attending · Up to ${limit} invited` : `Up to ${limit} invited · ${invitation}`,
            label: status, href: id === "mehta" ? "/demo/invitations" : undefined }))} />
      </>;
    }
    case "invitations": {
      const url = "/demo/invitations/guest";
      const message = `Hi ${sampleInvitation.guest.name},\n\nWe’d love for you to celebrate our wedding with us on ${formatWeddingDate(demoWedding.date)}.\n\n${demoWedding.couple}`;
      return <GuestInvitationDelivery guestId="mehta" guestName={sampleInvitation.guest.name} rsvpLabel="Pending"
        edit="/demo/guests" timeZone={demoWedding.timeZone} demoPreview={{
          url, email: "mehta.family@example.com", phone: "+91 ••••• ••210", hasWhatsappNumber: true,
          subject: `Wedding invitation from ${demoWedding.couple}`, message, whatsappMessage: `${message}\n\nView invitation & RSVP: ${url}`,
          whatsappUrl: "", invitationSentAt: null, previewVersion: "demo",
        }} />;
    }
    case "expenses":
      return <>
        <DemoMetrics items={[["Total expenses", formatInr(expenseTotal)], ["Expenses", expenses.length]]} />
        <SampleBrowser filterLabel="Payment status" records={expenses.map(({ name, vendor, event, amount, status }) =>
          ({ id: name, title: name, detail: `${formatInr(amount)} · ${event} · ${vendor}`, label: status }))} />
        <Link className={dashboard.secondaryAction} href="/demo/vendors">View linked vendors</Link>
      </>;
    case "vendors":
      return <>
        <div className={styles.actions}><Link className={dashboard.primaryAction} href="/demo/vendors/discover">Discover Vendors</Link></div>
        <SampleBrowser filterLabel="Category" records={vendors.map(({ name, detail, status, category }) =>
          ({ id: name, title: name, detail: `${category} · ${detail}`, category, label: status }))} />
      </>;
    case "vendors/discover":
      return <SampleBrowser filterLabel="Category" records={[
        { id: "lotus", title: "Lotus Lens Studio", detail: "Hyderabad · Sample rating 4.8", category: "Photographer", label: "Photographer" },
        { id: "jasmine", title: "Jasmine Courtyard", detail: "Hyderabad · Sample rating 4.6", category: "Venue", label: "Venue" },
        { id: "saffron", title: "Saffron Table", detail: "Hyderabad · Sample rating 4.7", category: "Caterer", label: "Caterer" },
      ]} />;
    case "photos":
    case "photos/guest":
      return <SampleGallery guest={section === "photos/guest"} />;
    case "edit":
      return <WeddingSettings />;
    case "members":
      return <SampleBrowser filterLabel="Role" records={[
        { id: "saiteja", title: demoWedding.groom, detail: "Manages wedding details, planning, and member access.", label: "Admin" },
        { id: "jyothika", title: demoWedding.bride, detail: "Collaborates on events, guests, expenses, vendors, and photos.", label: "Manager" },
        { id: "family-invite", title: "Family coordinator", detail: "Pending invitation · Manager access", category: "Manager", label: "Invited" },
      ]} />;
    case "onboarding":
      return <>
        <ol className={styles.records}>
          <li className={dashboard.planningCard}><div><h2>1. Couple details</h2><p>{demoWedding.couple}</p></div></li>
          <li className={dashboard.planningCard}><div><h2>2. Wedding details</h2><p>{formatWeddingDate(demoWedding.date)} · {demoWedding.location}</p></div></li>
          <li className={dashboard.planningCard}><div><h2>3. Personalise your wedding</h2><p>Add a workspace title and a welcome message.</p></div></li>
        </ol>
        <div className={styles.actions}>
          <Link className={dashboard.primaryAction} href="/signup">Create an account</Link>
          <Link className={dashboard.secondaryAction} href="/login">Sign in</Link>
        </div>
      </>;
  }
}

export default async function DemoSection({ params }: Props) {
  const section = await getSection(params);
  if (section === "invitations/guest") return <GuestInvitation initial={sampleInvitation} demo />;
  const { title, description } = sections[section];

  return <main className={dashboard.overview}>
    <header className={styles.heading}><h1>{title}</h1><p>{description}</p></header>
    <SectionContent section={section} />
  </main>;
}
