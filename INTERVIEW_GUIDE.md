# Make My Marriage interview guide

## Resume entry

**Make My Marriage** · Next.js, React, TypeScript, MongoDB, Cloudflare R2

- Built a collaborative wedding planner with Admin and Manager roles, event scheduling, task assignments, guest lists, RSVP tracking, expense tracking, and vendor management.
- Implemented guest invitations with token-based RSVP links, Resend email delivery, WhatsApp sharing, and safeguards for duplicate sends and concurrent RSVP edits.
- Built a private photo gallery with direct-to-R2 uploads, server verification, signed photo links, and a printable guest gallery QR code.

Use the bullets that reflect your own contribution. For a live walkthrough, open `/demo` and show the sample RSVP, invitation preview, and gallery QR. The demo uses fictional wedding records and runs those interactions locally in the browser.

**30-second explanation.** “Make My Marriage is a collaborative wedding planner. Organisers use it to coordinate family members, events, guests, RSVPs, budgets, vendors, and photos. Guests participate through private invitation and gallery links. I built it as a modular Next.js application with MongoDB for business data, R2 for photos, and server-side adapters for email and vendor search.”

**Two-minute explanation.** Start with the organiser and guest journeys. Walk through one invitation, from the organiser’s preview to an account-free RSVP. Explain wedding-scoped data access, the RSVP revision check, and email idempotency. Then use the gallery to show where responsibilities change between the browser, the application server, MongoDB, and object storage. End by naming what you personally built and how you verified it.

**Alternative resume bullets**

- Full-stack focus. Developed a modular Next.js wedding workspace with React forms and dashboards, TypeScript and Zod validation, and wedding-scoped MongoDB queries.
- Backend focus. Implemented transactional onboarding, invitation acceptance, and RSVP updates with membership checks, unique indexes, and revision-aware writes.
- Integration focus. Integrated Resend, Cloudflare R2, and Google Places behind server-side adapters for invitation delivery, private photo sharing, and vendor discovery.
- Frontend focus. Built a responsive organiser workspace and an account-free guest experience with date and time-zone formatting, invitation previews, RSVP forms, and downloadable gallery QR codes.

Use measurements such as latency, traffic, or user counts only when you have actual measurements. The guest counts, reviews, and financial figures shown in the demo are fixtures.

## Project questions

### 1. What problem does the project solve?

Wedding planning often spans spreadsheets, chat threads, and shared folders. This project gives organisers one private workspace for the schedule, tasks, guest lists, expenses, vendors, and photos. Guests can follow a shared invitation link to RSVP or a gallery link to view photos without creating an account.

### 2. How would you describe the architecture?

It is a **modular monolith**. One Next.js application serves the UI and HTTP API. The App Router owns pages, layouts, and request entry points. Feature modules own validation, business rules, and Mongoose models. Server modules handle shared infrastructure such as database connections, HTTP session handling, and external provider adapters.

### 3. Why did you choose a modular monolith?

The workflows share models and permissions. For example, guests, tasks, expenses, vendors, and photos can all reference wedding events. One deployment and one database simplify local development and keep transactional workflows within MongoDB. The modules still define where each feature's rules belong.

### 4. What is the most useful feature to demonstrate in an interview?

Show the invitation flow end to end. Open a guest group, preview the invitation email or WhatsApp message, and follow the sample link to RSVP. Explain how the real workspace authorises the organiser, limits the public view to the invited group, and updates the group’s attendance count. The demo gives the interviewer a way to try the flow without preparing accounts or external services.

### 5. How do you keep one wedding’s data separate from another’s?

The server resolves the authenticated user’s wedding membership and scopes private reads and mutations to that wedding. It also validates related records, such as an event selected on an expense, against the same wedding. Guests use a share token and receive a limited set of fields. Admins and Managers can collaborate, while Admins control membership changes.

### 6. Why are transactions needed?

Signup creates a user and their first session together. Wedding onboarding creates a wedding and its first Admin membership together. A transaction prevents either workflow from leaving half-finished records if a write fails. A unique membership index enforces the current one-wedding-per-user rule. Local development needs a MongoDB replica set or Atlas cluster to exercise these transactions.

### 7. What happens when two people update the same RSVP?

The client submits the revision it started editing. The server checks it against the saved revision before writing and enforces the guest group’s attendance limit. When a different response has already been saved, the UI shows the newer result and lets the guest review their choices before trying again. An identical retry preserves the existing response and its timestamp.

### 8. How do you handle lost responses and email retries?

The server checks the current recipient and invitation preview before it claims a send. It uses a Resend idempotency key for matching attempts and updates the sent timestamp when the provider accepts the email. This lets the organiser retry a lost response without creating a second send for the same attempt. The WhatsApp flow prepares a message for the organiser to send and tracks no delivery receipt.

### 9. How does the photo upload flow work?

The server authorises an upload and issues a short-lived signed PUT URL for the private R2 bucket. The browser sends the file directly to R2. The server verifies the stored size, MIME type, and file signature before publishing the photo. MongoDB keeps the photo’s metadata and wedding ownership. Viewing a ready photo uses a short-lived signed read URL.

### 10. What makes the guest gallery link revocable?

The gallery endpoint requires a valid token and enabled sharing. Turning off sharing blocks use of the link. The database stores both a token hash and an encrypted copy so organisers can retrieve the same link after turning sharing back on. A stable environment-specific key is required to decrypt previously issued links.

### 11. How did you handle time zones and money?

Events use timestamped instants and display in the wedding’s time zone. The countdown follows the wedding’s local calendar date, so a remote visitor’s device time zone does not shift the wedding day. Expense amounts are stored as integer paise and formatted for display in Indian rupees.

### 12. What would you build next?

Bulk invitation delivery and RSVP reminders are planned. I would keep the verified single-send path and design per-recipient status and retry handling for batches. I would measure duplicate sends, failed retries, and processing time before describing it as reliable at scale.

## Tech-stack questions

| Technology | Interview answer |
| --- | --- |
| **Next.js App Router and React** | The App Router provides the page and API structure. Server Components can resolve membership and fetch protected data on the server. Client Components handle forms, filters, previews, and other interactions. |
| **TypeScript and Zod** | TypeScript checks assumptions between application modules at build time. Zod validates incoming data at runtime, where a request can contain arbitrary values. Mongoose defines the database document shape and indexes. |
| **MongoDB and Mongoose** | MongoDB stores the application data. Mongoose provides models and query helpers. Wedding scoping, unique indexes, transactions, and revision checks address different constraints. |
| **Node.js and Argon2id** | The server runs on Node.js 24. Passwords are hashed with Argon2id. Sessions use opaque random tokens in HTTP-only, SameSite cookies, with a keyed hash and expiry stored in MongoDB. The cookie is marked Secure in production. |
| **Tailwind CSS and CSS Modules** | Tailwind supplies shared utilities. CSS Modules hold route and component styles, including responsive workspace layouts. |
| **Cloudflare R2 and AWS SDK** | The app uses the AWS SDK’s S3 client and presigner with R2’s S3-compatible endpoint. The server controls upload and read access through signed URLs. |
| **Resend and WhatsApp** | Resend handles member and single-group guest invitation emails. WhatsApp uses a prefilled message link that the organiser opens and sends. |
| **Google Places API (New)** | The server searches using a field mask. Saved vendors retain the provider Place ID and organiser-entered data. The app can retrieve the current provider listing on demand. |
| **GitHub Actions** | CI uses Node.js 24 and `npm ci`, then runs ESLint, TypeScript checks, and the production build for pull requests and pushes to `main`. |

**How did you verify the project?** CI covers lint, types, and the build. Browser checks covered mobile and desktop flows, and isolation and retry checks used development services, fixtures, or mocks as appropriate. The project status records which integrations were verified live and which checks used mocks. [Project status](docs/PROJECT_STATUS.md)

## Feature walkthrough

| Area | What to show | Engineering detail worth explaining |
| --- | --- | --- |
| Accounts and onboarding | Sign up, create a wedding, then open the dashboard | Signup and wedding setup each have their own transaction. The first organiser becomes Admin. |
| Members | Invite a collaborator, then inspect their role | The invitation is tied to an email address. Acceptance checks eligibility, status, and expiry. |
| Events | Create a ceremony and archive it when appropriate | Archiving preserves historical relationships while excluding that event from new active selections. |
| Tasks | Assign a task, set a due date, and update its status | Assignments refer to membership records. Edits use revisions where supported. |
| Guests | Create a group, select its events, and set capacity | A group can represent a family. Attendance is counted in people, while RSVP progress also counts responding groups. |
| Invitations | Preview email and WhatsApp for a single group | Resend handles email. WhatsApp opens a composed message for the organiser to send. Both use the same group link. |
| Guest RSVP | Accept, decline, or revisit the RSVP link to edit | The server enforces capacity and revision. Guests only see details for their invitation. |
| Expenses | Add an expense, associate an event and vendor, and view totals | Amounts are stored in paise. Links are validated within the wedding. |
| Vendors | Search the directory, discover a listing, and save it | Discovery results are transient. The saved record keeps a Place ID and organiser-entered data. |
| Gallery | Upload, filter by event, open a photo, and show the QR | Direct upload, verification, sharing access, and object reads each have separate checks. |
| Public demo | Explore from the dashboard without an account | The demo uses sample data and browser-local simulations, including the RSVP and invitation preview. |

## Follow-up interview questions

### Architecture, data, and API design

**13. What happens when an organiser opens their dashboard?** The page resolves the session and wedding membership on the server, then reads the wedding-scoped records needed for the overview. The dashboard displays planning summaries and links into the workflows. Interactive forms and filters have client-side behavior.

**14. What is the difference between authentication and authorisation here?** Authentication identifies the signed-in account. Authorisation checks its wedding membership and role, and uses that membership to scope queries. A valid session by itself grants no access to a record from another wedding.

**15. How are documents related?** A wedding owns memberships and planning records. An event can be referenced by tasks, guests, expenses, vendors, and photos. A task can reference a member, and an expense can reference a vendor. The application checks relationships when accepting new references.

**16. Which constraints belong in MongoDB?** Unique indexes enforce constraints even when two requests hit separate application processes. Examples include a normalized account email and one wedding membership per user. Query-specific indexes support lookups such as finding a session by token hash. Application validation still supplies better errors and checks business context.

**17. When would you use an aggregation?** Use it when the page needs totals or grouped counts rather than a full list of source documents. For example, the expense summary and RSVP summary derive totals from saved records. The server scopes the input to the wedding before aggregating.

**18. What does a route handler do?** It reads the request, resolves authentication and scope, validates the input, calls the domain operation, and maps the result to an HTTP response. This gives the client a clear API while keeping feature rules in the owning module.

**19. Why are some records archived?** Existing guests, tasks, or expenses can refer to an event or vendor after it becomes inactive. Archiving gives historical views a stable reference. Rules for creating a new link can continue to require an active record.

**20. Why use transactions and revision checks together?** They solve different problems. Transactions group writes into one outcome. Revision checks let a request confirm that the record still matches the version the user reviewed. For example, accepting a member invitation affects several records, while an editing conflict can be detected by checking one revision.

**21. How are retries for creating records handled?** Several create flows accept a client request key. Repeating a matching request can recover the previously created record after the client loses the first response. This addresses duplicate records caused by retries. A new request key represents a new operation.

**22. What HTTP errors would you explain in an interview?** A missing session can produce `401`. Permission or origin checks can produce `403`. A missing or out-of-scope record can produce `404`. Stale edits can produce `409`, rate limits can produce `429`, and temporary service failures can produce `503`. The exact response depends on the route.

### Accounts, invitations, and privacy

**23. How do login and logout work?** Login verifies the password hash, creates a database-backed session, and sets a cookie containing an opaque random token. Later requests look up the keyed hash and check expiry. Logout revokes the stored session and clears the cookie. The same account can have multiple sessions.

**24. How are passwords and sessions stored?** Passwords use Argon2id. Session tokens come from cryptographically random bytes. The database stores a purpose-specific HMAC of the token. A TTL index can clean up expired sessions, and the session lookup enforces expiry at request time.

**25. What is the trade-off with database-backed sessions?** The server can revoke a session immediately by deleting its record. The trade-off is that authenticated flows depend on a database lookup. For a larger deployment I would measure lookup latency and session collection growth before adding caching.

**26. How do you protect browser mutations?** The relevant routes check the browser’s `Origin` against the app origin. The session cookie also uses `HttpOnly` and `SameSite=Lax`, with `Secure` in production. A request still has to pass membership checks and input validation.

**27. How is a member invitation different from a guest invitation?** A member invitation grants an organiser role after the recipient signs in with the matching email and accepts a pending, unexpired invitation. A guest invitation represents a guest group and supports ceremony details and RSVP. A gallery link represents the wedding’s shared photo gallery.

**28. How do you avoid exposing sensitive data through public pages?** Return purpose-specific guest views and avoid including private organiser data. Token-bearing invitation and gallery routes have privacy headers and are excluded from incoming request logging. These links should be handled as credentials because possession grants the corresponding access while the link is valid.

**29. What happens when the email recipient changes during an attempt?** The server checks the current recipient, preview version, and previous send timestamp before claiming delivery. The claim coordinates with guest edits and deletion while dispatch is in flight. An old preview must be refreshed before a new send can proceed.

**30. What does the email sent timestamp prove?** It records that Resend accepted the submission. Email inbox delivery is a separate outcome. The project status records the workflow checks with mocked Resend and the outstanding live guest-email verification.

**31. How are public submissions kept from overwhelming the app?** Public RSVP and guest-photo endpoints apply rate limits to their tracked scopes. Email delivery has guest and wedding limits and a shared provider dispatch limit. Rate-limited clients receive a bounded retry signal where the route supports it.

### Photos, vendor search, and frontend

**32. Why are uploads staged before publication?** A signed upload URL is permission to write to a staging key. The final gallery object is published only after stored properties and the file signature pass verification. The workflow checks the staged object version when reading and copying it, and the final object uses a different key.

**33. What if upload succeeds but confirmation is lost?** The client can retry the confirmation for the same upload. The server checks the saved upload metadata. If it already reached the ready state, the existing photo is returned. If the reservation has expired, the client needs a fresh upload.

**34. What happens when guest photo uploads are paused?** New reservations and publication of pending guest uploads are subject to the current sharing settings. Turning off guest viewing affects the gallery link itself. The app treats an already-published photo differently from a pending upload during a retry.

**35. What role does CORS play in an R2 upload?** The browser makes a request directly to the bucket endpoint, so the bucket needs to recognise the app origin and the requested method and headers. The signed URL authorises the object operation. CORS allows the browser to complete it from the app.

**36. Why keep Google Places calls on the server?** The server owns the key and controls which fields it requests. It also handles rate limits and result shaping. The saved vendor stores the provider Place ID and organiser-entered fields, and the app can retrieve live listing details separately.

**37. How would you explain the demo’s separation from live data?** The demo uses fixture records for the couple and wedding. RSVP and sample send behavior update component state, and the gallery upload selection stays on the device. The public demo can be explored without a database connection or provider credentials.

**38. What happens before the demo hydrates?** The server can render the sample pages and forms immediately. The sample RSVP and settings submit buttons become active after the browser attaches the React handlers. That keeps a fast click from submitting a form before its client-side simulation is ready.

**39. How do event dates differ from task due dates?** An event combines a local time in the wedding’s time zone with an instant that can be compared and formatted consistently. A date-only deadline is interpreted as a calendar day in the wedding’s time zone. This prevents the visitor’s device time zone from deciding which wedding day a record belongs to.

**40. What would you measure before scaling the system?** Start with the specific workflows likely to change, such as write-conflict rates for RSVPs, provider acceptance and retries for email, upload completion rates, and time spent loading the dashboard. Use those measurements to decide whether queues, indexes, or different read patterns would address the observed limit.

## Code walkthrough map

| Domain | Main source | Interview starting point |
| --- | --- | --- |
| Account and request handling | [Auth service](src/modules/auth/service.ts), [HTTP helpers](src/server/auth/http.ts), [Session adapter](src/server/auth/session.ts) | Follow a login from request validation to session creation and cookie handling. |
| Wedding and membership | [Wedding service](src/modules/wedding/service.ts), [Member service](src/modules/wedding/member-service.ts) | Explain the onboarding and invitation acceptance transaction boundaries. |
| Events and tasks | [Event service](src/modules/events/service.ts), [Task service](src/modules/tasks/service.ts) | Trace references, edit revisions, and archive handling. |
| Guest list and invitations | [Guest service](src/modules/guests/service.ts), [Guest invitation and RSVP](src/modules/guests/invitations.ts), [Delivery](src/modules/guests/delivery.ts) | Follow the wedding scope, the public token, and the email send claim. |
| Photo storage and gallery | [Photo service](src/modules/photos/service.ts), [Gallery sharing](src/modules/photos/sharing.ts), [R2 adapter](src/server/storage/r2.ts) | Trace reservation, direct upload, verification, publication, and signed reads. |
| Expenses and vendors | [Expense service](src/modules/expenses/service.ts), [Vendor service](src/modules/vendors/service.ts), [Vendor discovery](src/modules/vendors/discovery.ts) | Explain reference validation and what data the directory keeps. |
| Delivery providers and build | [Resend adapter](src/server/email/resend.ts), [Google Places adapter](src/server/places/google.ts), [CI workflow](.github/workflows/ci.yml) | Show where provider requests and integration checks are handled. |

## API routes to know

| Flow | Representative routes |
| --- | --- |
| Health and session | `GET /api/health`, `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` |
| Wedding and members | `POST /api/wedding`, `PATCH /api/wedding`, `GET /api/members`, `POST /api/members/invitations`, `POST /api/member-invitations/[token]/accept` |
| Planning | `GET /api/events`, `POST /api/events`, `GET /api/tasks`, `PATCH /api/tasks/[taskId]` |
| Guest list and delivery | `GET /api/guests`, `GET /api/guests/rsvp-summary`, `GET /api/guests/[guestId]/invitation-link`, `POST /api/guests/[guestId]/send-invitation` |
| Guest response | `GET /api/public/invitations/[token]`, `POST /api/public/invitations/[token]/rsvp` |
| Expenses and vendors | `GET /api/expenses/summary`, `GET /api/vendors`, `GET /api/vendor-discovery/search`, `POST /api/vendors/from-place` |
| Gallery | `POST /api/photos/upload-url`, `POST /api/photos`, `PATCH /api/gallery/settings`, `GET /api/public/galleries/[token]/photos` |

## Required configuration

### Run the demo

Install Node.js 24 and run these commands from the repository root. The homepage, demo, and health endpoint work without service credentials.

```sh
npm ci
npm run dev
```

Open [the app](http://localhost:3001), [the sample workspace](http://localhost:3001/demo), or [the health endpoint](http://localhost:3001/api/health).

### Enable account and integration flows

Copy [.env.example](.env.example) to `.env.local`. The local file is Git-ignored. Store deployment credentials in the hosting platform’s environment settings and restart the local server after changing its values.

| Feature | Environment variables | Setup |
| --- | --- | --- |
| Accounts and private workspace | `MONGODB_URI`, `SESSION_SECRET`, optional `SESSION_TTL_DAYS` | Use a development replica set or Atlas cluster. Generate a private session secret of at least 32 bytes. Session lifetime defaults to 7 days and accepts whole days from 1 to 400. |
| Public links and request origin | `NEXT_PUBLIC_APP_URL` | Use `http://localhost:3001` locally and the reachable HTTPS origin for hosted use. The browser address must match the configured scheme, hostname, and port for origin-checked mutations. |
| Member and guest invitation email | `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_APP_URL` | Configure a verified Resend sender. Use an app origin recipients can reach for real invitations. Copy-link and WhatsApp sharing use the app URL. |
| Private photo storage | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | Create a private bucket with scoped credentials. Allow the exact app origin in bucket CORS, with `PUT`, `GET`, `HEAD`, and the `Content-Type` request header. |
| Guest gallery and printable QR | `GALLERY_TOKEN_KEY`, `NEXT_PUBLIC_APP_URL`, and the R2 variables | Generate a separate 64-character hexadecimal key and keep it stable in each environment. Enable guest viewing in the gallery settings. Use an origin guests can reach from their phones. |
| Vendor discovery | `VENDOR_DISCOVERY_MODE`, `GOOGLE_PLACES_API_KEY` for live search | Unset mode uses samples in development. Use `sample` for fixtures or `disabled` to hide search. Use `google` with a server-side key and a billing-enabled Places API (New) project. Follow the live activation requirements in the README. |

Run the following command separately for each secret value.

```sh
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Run the same three checks as CI. For a local production build on the configured port, run `npm start -- --port 3001` after building.

```sh
npm run lint
npm run typecheck
npm run build
```

### Setup by environment

1. **Demo only.** Run `npm ci` and `npm run dev`, then open `/demo`. Use the sample flows for a resume walkthrough.
2. **Private workspace.** Add the MongoDB URI and session secret, set the app URL to the exact origin you use in the browser, and restart. Sign up with a test account and create a test wedding. Start with events, tasks, guests, and expenses.
3. **Email.** Add a Resend key and a verified sender. Use a test inbox to check the message and the link it contains. The sender configuration belongs to the server, and a link that recipients open needs a reachable origin.
4. **Gallery.** Configure a private R2 bucket, credentials, and CORS. Check an upload, the confirmation step, a signed read, and a download. Set the stable gallery key, enable sharing, and verify that the guest link and QR open the same gallery from a second browser.
5. **Vendor search.** Start in sample mode when checking the UI with predictable fixtures. Enable the live provider only as needed, following the activation and attribution notes in the README.
6. **Hosted configuration.** Set the deployment environment values, use the deployment’s HTTPS origin, and build with the intended `NEXT_PUBLIC_APP_URL`. Verify private permissions and public links using a separate test wedding. Keep development and hosted secrets separate.

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| A form returns `403 FORBIDDEN` with “This request must come from Make My Marriage.” | Compare the URL in the browser with `NEXT_PUBLIC_APP_URL`, including the port and hostname. For this repo, use `http://localhost:3001` in both places. Restart after changing `.env.local`. |
| The app repeatedly reloads even though the routes return HTTP 200 | Distinguish network or database errors from dev-server reloads. In a previous local incident, Chrome showed repeated Fast Refresh reload messages. Restarting with a fresh generated Next.js development cache stopped the loop. |
| Signup or wedding creation fails in local MongoDB | Check the connection URI and whether the instance supports the project’s transactions. Use a development replica set or Atlas cluster. |
| The session unexpectedly expires or login breaks after changing secrets | Check `SESSION_TTL_DAYS` and the environment’s session secret. Changing that secret changes the keyed hashes used for existing session lookups. Sign in again after an intentional rotation. |
| Upload works through the server but the browser reports an R2 error | Check that the browser origin is an exact match for the bucket’s CORS setting. Check the method, request headers, reservation expiry, and whether upload and confirmation agree on file metadata. |
| A share QR works on the laptop and fails on a phone | Inspect the link embedded in the QR. A laptop’s `localhost` points to the phone’s own device when opened on that phone. Use the configured reachable app origin, then regenerate the sign. |
| A previously issued gallery link cannot be retrieved after moving environments | Check which gallery key encrypted it and which database is in use. A guest gallery URL can be recovered only with the relevant environment’s encryption key. Also check whether sharing is enabled. |
| An invitation can be previewed but email fails | Check Resend credentials, sender verification, and the send response. A working preview confirms link generation. The send action also requires the provider setup. |
| Discover Vendors shows samples or is hidden | Check the mode. Samples are the development default when mode is unset. `disabled` hides search. The `google` mode requires the Places key. |

## Interview demo and testing notes

### Five-minute demo

1. Open `/demo` and show the wedding countdown, guest totals, RSVP count, expenses, and vendor count.
2. Open **Guest List**, choose the Mehta sample flow, and preview email and WhatsApp.
3. Open the sample guest invitation, submit an RSVP, and edit the response. Explain what the real server checks for a submitted revision and party limit.
4. Open the organiser gallery, filter by event, and show the QR. Open the guest gallery to demonstrate the separate view and local photo selection.
5. Finish with **Expenses** or **Discover Vendors** and describe how membership scope and external provider boundaries affect that workflow.

### Test cases to discuss

- **Wedding isolation.** Use two test weddings. Verify that each organiser can read and mutate records in their own wedding and that cross-wedding records and references are rejected.
- **Concurrency.** Open the same RSVP in two sessions. Save different responses and check the conflict and review behavior. Retry an identical response and verify that its original timestamp is preserved.
- **Lost responses.** Simulate losing a successful email response or upload confirmation. Retry the same operation and verify that one email or one ready photo is recorded as appropriate.
- **Gallery privacy.** Enable sharing, view a photo without an account, disable access, and check that the gallery endpoint stops serving it through the share link. Re-enable sharing and verify that the same link works.
- **Demo isolation.** Open the demo with a fresh browser session and exercise its interactions while observing the network. The recorded regression checks verified all 15 demo routes and confirmed that the tested demo interactions made no app API requests.
- **Provider boundaries.** Explain the difference between a mocked Resend dispatch, live R2 upload and read checks, and live Places search verification. Record only the behavior actually observed for each integration.

### Interview stories based on actual project work

**Debugging a seemingly stuck page.** HTTP requests succeeded, but the browser kept refreshing. A clean Chrome profile reproduced repeated development reload requests. After restarting with a fresh generated cache, the homepage, login, and demo each loaded once. This is a concrete example of checking browser behavior when server health checks alone pass.

**Handling a lost invitation response.** A network failure can hide a successful provider response. The dispatch claim coordinates edits while email is in flight, and the provider idempotency key identifies matching attempts. Regression checks covered stale previews and retries using mocked Resend.

**Keeping history when plans change.** Weddings change as plans evolve. Archived events and vendors can still explain older tasks, guest plans, or expenses. New references are checked against active records, so the UI can preserve history while guiding the organiser to current choices.

### Current scope and follow-up ideas

- **Implemented and demonstrated.** Private wedding planning, member collaboration, single-group guest invitations, guest RSVP, expenses, vendor management and search, galleries, and printable gallery QR.
- **Planned.** Bulk invitation delivery, batch progress, and pending-RSVP reminders. The product requirements also describe a themed wedding website and livestream capability.
- **Useful discussion topics.** If asked how you would operate this at a larger scale, explain how you would measure delivery outcomes, verify retries under load, and monitor upload confirmation and database queries. Describe these as next design steps and connect each one to a workflow.

## Follow-up reading

- [README and route map](README.md)
- [System design](docs/SYSTEM_DESIGN.md)
- [Database design](docs/DATABASE_DESIGN.md)
- [API design](docs/API_DESIGN.md)
- [Product requirements](docs/PRD.md)
- [Project status and verification history](docs/PROJECT_STATUS.md)
