<picture>
  <source media="(prefers-color-scheme: dark)" srcset="huurbaken-brand-assets/logo-light.svg">
  <img src="huurbaken-brand-assets/logo.svg" alt="Huurbaken" width="340">
</picture>

# Huurbaken

**Your property. Your next chapter.**

A bilingual property-acquisition demo with a clear submission process, an owner
dashboard, and an administrator workspace. Designed around calm greens, generous
spacing, and straightforward communication.

## Project links

| Resource | Link |
| --- | --- |
| Live HTTPS website | [huurbakenimam.vercel.app](https://huurbakenimam.vercel.app) |
| English website | [Open English version](https://huurbakenimam.vercel.app/en) |
| Dutch website | [Open Dutch version](https://huurbakenimam.vercel.app/nl) |
| Alternate domain | [huurbaken-client.vercel.app](https://huurbaken-client.vercel.app) (same deployment) |
| GitHub repository | [imamrakib354/huurbaken-client](https://github.com/imamrakib354/huurbaken-client) |
| Backend API | [huurbaken-server.vercel.app](https://huurbaken-server.vercel.app) |
| Brand assets ZIP | [Download the submission package](huurbaken-brand-assets.zip) |
| Brand guidelines | [Colors, typography, and logo usage](huurbaken-brand-assets/BRAND_GUIDELINES.md) |

> This is a demonstration project. Use fictional property and contact information
> only. Submitting a property does not create a purchase agreement.

## Preview

![Huurbaken homepage](public/images/preview/desktop/home.webp)

| Seller dashboard | Administrator dashboard |
| --- | --- |
| ![Seller dashboard](public/images/preview/desktop/seller-dashboard.webp) | ![Administrator dashboard](public/images/preview/desktop/admin-dashboard.webp) |

More desktop and mobile screenshots are in
[`public/images/preview/`](public/images/preview/).

## Experience

### Public website

- **Home:** property introduction, published acquisitions, process overview, and FAQ.
- **How It Works:** a four-step process, reasons to sell to Huurbaken, and a clear
  call to action.
- **Dutch and English:** localized navigation, labels, dates, and currency.
- Responsive navigation and layouts for desktop and mobile.
- Privacy and demonstration notices open in dialogs rather than separate pages.

### Property owners

- Email/password registration and sign-in, with optional Google sign-in.
- A dashboard showing only the authenticated owner's properties.
- Summary counts for total, pending, under review, offers received, and purchased.
- Property submission with a required description and optional image.
- Individual property details, prefilled edit dialogs, and delete confirmation.
- Editing and deletion limited to owned properties that are still pending.
- Status refresh every 30 seconds and when the browser window regains focus.
- Click **Offer made** in the dashboard or property details to review Huurbaken's
  offered amount. Versioned offers support accept, reject, and counteroffer
  controls; these require the backend response contract documented below.
- A profile page with name and picture editing, URL/file previews, drag-and-drop
  uploads, and photo removal.

### Administrators

- An overview with live property counts, status distribution, and acquisition trend.
- Property search, type/status/city filters, and pagination.
- Status changes through the status badge/arrow in the property table.
- Offer and purchase prices, with optional homepage publication for purchased
  properties.
- A searchable user list with role filtering.
- Seller offer responses and counteroffer prices appear in the property table
  and status dialog when the backend returns negotiation metadata.
- Shared profile editing. Public profile updates cannot change email or role.

Administrator accounts are assigned manually in the database after normal
registration. The public sign-up flow creates seller accounts, not administrators.
Authorization and property ownership are enforced by the backend.

## Brand assets

The complete five-file handoff is available in
[`huurbaken-brand-assets/`](huurbaken-brand-assets/) and as a
[ZIP attachment](huurbaken-brand-assets.zip).

| File | Purpose |
| --- | --- |
| [logo.svg](huurbaken-brand-assets/logo.svg) | Primary logo for white or warm, light backgrounds |
| [logo-light.svg](huurbaken-brand-assets/logo-light.svg) | Light logo for dark-green backgrounds |
| [favicon.svg](huurbaken-brand-assets/favicon.svg) | Scalable house-mark favicon |
| [favicon.ico](huurbaken-brand-assets/favicon.ico) | Multi-size browser icon |
| [BRAND_GUIDELINES.md](huurbaken-brand-assets/BRAND_GUIDELINES.md) | Logo usage, colors, and typography |

Both logo SVGs use outlined lettering, so no external font, CSS, or network
request is required to display them.

### Color palette

| Color | Hex | Use |
| --- | --- | --- |
| Deep green | `#0B3D3B` | Primary brand color, navigation, buttons, and headings |
| Mint | `#A8E6CF` | Accent, highlights, selected navigation, and logo dot |
| Warm ivory | `#F7F5EE` | Main page background |
| Dark green text | `#172E2B` | Body text |
| Muted green-grey | `#647470` | Supporting text and labels |
| Soft border | `#DCE5DF` | Cards, dividers, and input borders |
| White | `#FFFFFF` | Cards and reversed wordmark |

### Typography

- **Lora:** headings and editorial emphasis.
- **Montserrat:** body copy, labels, navigation, buttons, and the wordmark.
- **Montserrat Bold (700):** exported logo wordmark.

The website loads Lora and Montserrat through `next/font/google`.

## Technology

| Area | Tools |
| --- | --- |
| Frontend | Next.js 16 App Router, React 19, TypeScript |
| Styling and components | Tailwind CSS 4, shadcn/ui, Base UI, Lucide icons |
| Localization | next-intl |
| Authentication | Better Auth with MongoDB adapter and JWT plugin |
| Charts | Recharts |
| Image uploads | ImgBB through an authenticated server route |
| Separate backend | Express, MongoDB native driver, Zod, JWT/JWKS verification |
| Hosting | Vercel |

## Local setup

### 1. Install

Use a current Node.js LTS release compatible with the project's Next.js version.

```bash
git clone https://github.com/imamrakib354/huurbaken-client.git
cd huurbaken-client
npm install
```

### 2. Configure the frontend

Create an untracked `.env` file with your own values:

```dotenv
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:3000
BETTER_AUTH_SECRET=replace-with-a-strong-private-secret
MONGODB_URI=replace-with-your-mongodb-connection-string
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
IMGBB_API_KEY=replace-with-your-imgbb-key
```

Google sign-in is optional. To enable it, also configure `GOOGLE_CLIENT_ID` and
`GOOGLE_CLIENT_SECRET`, and register the appropriate OAuth callback URL.

Never commit `.env`, passwords, database connection strings, OAuth secrets, or
API keys. Only the public API origin belongs in `NEXT_PUBLIC_API_BASE_URL`.

### 3. Start both applications

Start the separate backend using its own setup instructions, normally on port
5000. Then start this frontend:

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000). The authentication server uses
`HuurbakenDB`; the backend must use the same authentication database and a
matching `BETTER_AUTH_URL` for JWT/JWKS verification.

## Deployment

Configure environment variables separately in each Vercel project, then
redeploy after saving changes.

| Project | Variable | Production value |
| --- | --- | --- |
| Frontend | `BETTER_AUTH_URL` | `https://huurbakenimam.vercel.app` |
| Frontend | `BETTER_AUTH_TRUSTED_ORIGINS` | `https://huurbakenimam.vercel.app,https://huurbaken-client.vercel.app` |
| Frontend | `NEXT_PUBLIC_API_BASE_URL` | `https://huurbaken-server.vercel.app` |
| Backend | `BETTER_AUTH_URL` | `https://huurbakenimam.vercel.app` |

### Multiple domains

The site is served from `huurbakenimam.vercel.app` and `huurbaken-client.vercel.app`.
Sign-in works on every origin listed in `BETTER_AUTH_TRUSTED_ORIGINS` (exact HTTPS
origins, comma-separated; `http://localhost:3000` is allowed for development).
JWT issuer and audience always use the primary `BETTER_AUTH_URL`, so the backend
verifies tokens against one origin whichever domain the visitor used.

Both projects also need their private MongoDB configuration. The frontend needs
its authentication secret, image-hosting key, and optional OAuth credentials.
Do not use `localhost` as the backend URL in the deployed frontend.

The API base value is the **origin only**, without `/api/v1`. Frontend actions
append that prefix.

### Deployment verification

Before submitting the live project:

1. Confirm both language versions and How It Works load over HTTPS.
2. Verify registration, sign-in, and profile editing.
3. Verify property creation, details, owner updates, and deletion with fictional data.
4. Verify administrator property/user lists and property-status updates.
5. Confirm the owner can see administrator status changes.
6. Verify seller offer responses against the deployed offer-response API:
   acceptance, rejection, a positive counteroffer, duplicate-response prevention,
   ownership restrictions, and rejection of stale offer versions.
7. Check that the public `/api/v1/properties/recent` endpoint returns HTTP 200;
   an empty array is valid when no purchased properties have been published.

A successful backend `/` response alone does not verify database access.
If database-backed endpoints return HTTP 500, inspect the backend's Vercel
runtime logs, environment settings, and database initialization. Its actual
serverless entrypoint must await initialization before database routes run.

### Intermittent authentication errors on Vercel

`FAILED_TO_GET_SESSION` with `MongoTopologyClosedError: Topology is closed`
means the frontend authentication database connection failed; it is not caused
by the `/nl` or `/en` language prefix.

- `lib/mongodb.ts` shares one connection-initialization promise and pool per
  warm instance in development and production. Authentication waits for
  `client.connect()` before using the database.
- Failed initialization or a closed topology invalidates that connection.
  A later request creates a new client; `getAuth()` rebuilds the adapter against
  the recovered client. Healthy clients are not closed after requests.
- The pool starts with zero required idle connections, at most ten pooled
  connections per server, a 60-second idle timeout, and 10-second connection and
  server-selection timeouts. These limits are per instance, not per deployment;
  check Atlas connection metrics as traffic and instance counts increase.
- Check the frontend's production `MONGODB_URI`, Atlas network access, cluster
  availability, and the first connection error in Vercel logs. Application
  recovery cannot fix invalid credentials, blocked networking, or an outage.
- After deploying this frontend change, test fresh seller/admin logins, direct
  dashboard reloads in both languages, profile access, and the 30-second refresh.
  A successful build or a single successful login does not verify production
  connection recovery.

## Seller offer-response integration

**Integration status:** the frontend dialog, server action, translations, and
administrator response display are implemented. The separate backend now has
the offer-response endpoint and versioned negotiation fields in its local source.
Both applications must be deployed with the contract below; authenticated
end-to-end response persistence has not yet been verified. The production public
`/api/v1/properties/recent` endpoint returned HTTP 200 during the latest check;
this does not verify the frontend's separate authentication database connection.

Existing offers remain viewable, but response controls are disabled when pending
response metadata or a positive offer version is missing. Reissue a legacy offer
from the administrator status dialog to create a new version. There is no
simulated success or direct database-write fallback.

### User flow

1. The administrator issues an offer with the existing status endpoint.
2. The seller clicks **Offer made** and sees Huurbaken's offered price in euros.
3. The seller chooses **Accept offer**, **Reject offer**, or **Counteroffer**.
   Accept/reject require confirmation. Counteroffers require a positive amount.
4. The frontend sends the version of the offer that was displayed, not a newer
   version silently received while the dialog was open.
5. After a successful API response, the saved reply is displayed and repeat
   responses are disabled. Administrators see the reply and counteroffer amount.
6. A newly issued offer requires a new seller response. Accepting an offer does
   not mark a property purchased; the administrator completes that step separately.

### Backend contract

Private owner/admin property responses include these negotiation fields:

```ts
offerResponse: "pending" | "accepted" | "rejected" | "countered" | null
counterOfferPrice: number | null
offerVersion: number
offerRespondedAt: string | null
```

New properties start with a null response/counteroffer/response date and version
`0`. Issuing or revising an offer sets the response to `"pending"`, increments
`offerVersion`, and clears the previous response date and counteroffer. Existing
records need safe defaults or a non-destructive backfill. Unrelated status or
publication changes must not silently reset a seller's response.

Endpoint: **`PATCH /api/v1/properties/:id/offer-response`**, authenticated seller
owner only.

```json
{ "action": "accept", "offerVersion": 1 }
```

```json
{ "action": "reject", "offerVersion": 1 }
```

```json
{ "action": "counter", "offerVersion": 1, "counterOfferPrice": 275000 }
```

The backend must:

- Verify ownership from the authenticated seller ID, never a submitted email.
- Require an active, positive, unanswered offer and a matching offer version.
- Atomically match ownership, active status, version, and pending response.
- Validate counteroffers as positive numbers and reject unknown request fields.
- Keep the original `offerPrice` separate from the seller's `counterOfferPrice`.
- Store the response and timestamp without changing purchase/publication fields.
- Return HTTP 409 for a changed or already-answered offer, 403 for denied access,
  and 400 for invalid input.
- Return `{ success, message, data }` with the updated property on success. The
  property must contain the saved response and the same offer version that was
  answered. A counteroffer response also includes the saved counteroffer amount.
- Keep negotiation fields out of the public recent-properties projection.

The frontend waits for this confirmed API result before showing success.
Conflicts keep the dialog open and require **Load latest offer** before another
response. A revised offer can be issued through the existing administrator
status dialog; no chat service, payment flow, or new page is required.

## Implementation notes

- Protected API calls run through server actions and add a JWT Bearer token.
  Custom JWT claims are `id`, `email`, and `role`.
- `lib/core/property.ts` maps the backend's `size`, `units`,
  `expectedSellingPrice`, `imageUrl`, `email`, and `phone` to the frontend's
  property field names.
- Property description is required. Acquisition prices and dates are nullable;
  no property locale field is assumed.
- Property types are apartment, house, and residential building.
- Public acquisitions come from `/api/v1/properties/recent`, which exposes only
  purchased properties explicitly marked for publication. Owner contact details
  are not displayed in that section.
- Profile reads and updates use `/api/v1/users/me`; the administrator user list
  uses `/api/v1/users`.
- Profile image links must use HTTPS. File uploads accept JPG, PNG, and WebP up
  to 4 MB.

## Quality checks

```bash
npm run lint
npm run test:auth
npm run typecheck
npm run build
```

`test:auth` checks connection sharing, initialization failures, topology closure,
adapter replacement, and concurrent auth requests using a mocked driver. It
does not access or modify a database.

For a production build locally:

```bash
npm run build
npm start
```
