# Huurbaken

A Dutch/English property acquisition demo built with Next.js, Better Auth and
shadcn/ui. Use fictional account and property information only.

## Run locally

Install dependencies with `npm install`, then run `npm run dev` in this project.
Run the separate `huurbaken-server` project alongside it. The default addresses are:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

Restart the development servers after changing environment configuration.

### Frontend environment

Configure these values in `.env` without committing credentials:

- `MONGODB_URI`: Better Auth's MongoDB connection; uses `HuurbakenDB`.
- `BETTER_AUTH_SECRET`: a strong, private authentication secret.
- `BETTER_AUTH_URL`: the frontend origin, normally `http://localhost:3000`.
- `NEXT_PUBLIC_API_BASE_URL`: the backend origin, normally `http://localhost:5000`.
  Do not include `/api/v1`; the API actions append it.
- `IMGBB_API_KEY`: required for file uploads.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: optional Google sign-in.

The backend must use the same authentication database and the matching
`BETTER_AUTH_URL` for JWT/JWKS verification.

## Pages and permissions

- `/en` and `/nl`: Home, including backend-published properties.
- `/{locale}/how-it-works`: the process and reasons to sell to Huurbaken.
- `/{locale}/sign-in` and `/{locale}/sign-up`: authentication.
- `/{locale}/dashboard/seller`: the signed-in owner's properties.
- `/{locale}/dashboard/seller/sell-property`: property submission.
- `/{locale}/dashboard/seller/properties/{id}`: owned property details.
- `/{locale}/dashboard/admin`: overview, with properties and users subpages.
- `/{locale}/dashboard/profile`: profile for either role.

There is no About Us page. Privacy and demonstration notices open in dialogs.
Administrator status changes and account-management controls are not included.
Only owners of pending properties can edit or delete them; the backend enforces
these restrictions. Profile editing changes only the name and picture, never
email or role. Profile picture URLs must use HTTPS. File uploads accept JPG,
PNG and WebP up to 4 MB, with previews before saving.

## Backend integration

Server actions add the authenticated JWT to protected requests. Its custom
claims are `id`, `email` and `role`; tokens stay on the server.

The frontend uses the properties endpoints for create, list, details, update
and delete, plus `/api/v1/properties/recent` for the public portfolio. Profile
reads and updates use `/api/v1/users/me`; the admin user list uses
`/api/v1/users`.

`lib/core/property.ts` translates the backend's `size`, `units`,
`expectedSellingPrice`, `imageUrl`, `email` and `phone` fields to the frontend's
property names. Description is required. Acquisition prices and dates are
nullable, and no property locale field is assumed.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
