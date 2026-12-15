import { demoWedding } from "@/app/_data/demo-wedding";

export const guestGroups = [
  { id: "sharma", name: "Sharma family", limit: 4, status: "Attending", attending: 4, invitation: "Email sent" },
  { id: "mehta", name: "Mehta family", limit: 2, status: "Pending", attending: 0, invitation: "Ready to send" },
  { id: "rao", name: "Rao family", limit: 3, status: "Attending", attending: 2, invitation: "Email sent" },
  { id: "reddy", name: "Reddy family", limit: 2, status: "Not attending", attending: 0, invitation: "Email sent" },
] as const;

export const expenses = [
  { name: "Venue and catering", vendor: "The Courtyard", event: "Wedding ceremony", amount: 18500000, status: "Partially paid" },
  { name: "Photography", vendor: "Golden Hour Studio", event: "Wedding ceremony", amount: 4800000, status: "Paid" },
  { name: "Flowers and décor", vendor: "Marigold Events", event: "Sangeet", amount: 3250000, status: "Unpaid" },
] as const;

export const vendors = [
  { name: "The Courtyard", category: "Venue", status: "Booked", detail: "Venue and catering for the wedding ceremony" },
  { name: "Golden Hour Studio", category: "Photographer", status: "Booked", detail: "Wedding ceremony and portraits" },
  { name: "Marigold Events", category: "Decorator", status: "Shortlisted", detail: "Stage and floral arrangements for Sangeet" },
] as const;

export const expenseTotal = expenses.reduce((total, expense) => total + expense.amount, 0);
export const peopleAttending = guestGroups.reduce((total, group) => total + group.attending, 0);
export const galleryPhotos = [
  { title: "Mehendi details", event: "Mehendi", src: "/homepage/mehendi.webp" },
  { title: "Haldi preparations", event: "Haldi", src: "/homepage/haldi.webp" },
  { title: "Sangeet stage", event: "Sangeet", src: "/homepage/sangeet.webp" },
  { title: "Wedding mandap", event: "Wedding ceremony", src: "/homepage/ceremony.webp" },
] as const;

export const sampleInvitation = {
  guest: { name: guestGroups[1].name, maxGuests: guestGroups[1].limit, rsvpStatus: "PENDING" as const, attendingCount: null, revision: 0 },
  wedding: {
    brideName: demoWedding.bride, groomName: demoWedding.groom, title: null,
    weddingDate: demoWedding.date, timeZone: demoWedding.timeZone, location: demoWedding.location,
  },
  events: demoWedding.events.filter(({ id }) => id === "sangeet" || id === "wedding").map((event) => ({
    name: event.name, venueName: event.venue, address: demoWedding.location, dressCode: "Festive Indian attire",
    description: null, endsAt: null,
    startsAt: `${event.date}T${event.id === "sangeet" ? "19:00" : "18:30"}:00+05:30`,
  })),
};
