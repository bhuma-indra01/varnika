# MIM Digital Studio — website starter

A responsive, brand-led website for MIM Digital Studio. Built with plain HTML, CSS and JavaScript so it can be deployed to Cloudflare Pages without a build step or paid framework services.

## Included
- Responsive homepage and mobile navigation
- Premium minimalist MIM visual identity
- Product category filters
- Brand story, studio principles and journey sections
- Free downloadable idea-to-action worksheet
- Learning hub preview, contact email link and policy starter pages
- SVG favicon

## Run locally
Open `index.html` in a browser, or serve this folder with any static file server.

## Deploy to Cloudflare Pages
1. Create a GitHub repository and upload the contents of this folder.
2. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repository.
4. For this static starter, leave the build command empty and set the build output directory to `/` (or the repository root, as prompted by the dashboard).
5. Deploy. Cloudflare will provide a `*.pages.dev` URL.

## Important: current scope
This is a polished, working **front-end website starter**, not yet a production e-commerce backend. Product cards are intentionally marked “Coming soon”; there is no checkout, payment gateway, customer database, secure download entitlement, newsletter storage or authenticated admin dashboard. The contact link opens the visitor's email app. The free worksheet is a sample downloadable resource.

Do not accept payments or collect sensitive customer data until the backend, authentication, payment verification, privacy terms and secure file delivery have been implemented and tested.

## Before public launch
- Replace `hello@mimdigitalstudio.com` with an email address you control.
- Review and replace the starter Privacy Policy and Terms with terms that accurately describe your business and local legal requirements.
- Replace sample products and resource copy with final product details and original files.
- Add a custom domain only if/when you have one.

## Next development stage
Recommended Cloudflare stack: Pages/Workers for app delivery, D1 for products/orders, R2 for private digital files, Turnstile for spam protection, and a payment provider with server-side webhook verification. Keep admin credentials and API secrets in server-side environment bindings only.


## Admin dashboard (Google sign-in)

The `/admin/` dashboard is included. It uses Cloudflare Pages Functions, D1 and optional R2. Google sign-in is restricted by an email allowlist; it is not enabled until you complete the setup below.

### 1. Create the D1 database

In Cloudflare Dashboard → Storage & databases → D1 → Create database, create `mim-digital-studio`. Open its Console and run the complete contents of `schema.sql`.

Bind it to your Pages project:
- Settings → Functions → D1 database bindings
- Variable name: `DB`
- Select database: `mim-digital-studio`

### 2. Configure Google OAuth

1. Open Google Cloud Console → APIs & Services → Credentials.
2. Configure the OAuth consent screen (External or Internal as appropriate).
3. Create an OAuth 2.0 Client ID of type **Web application**.
4. Add your deployed site's exact origin under **Authorised JavaScript origins**, e.g. `https://YOUR-SITE.pages.dev`.
5. Add this exact redirect URI under **Authorised redirect URIs**: `https://YOUR-SITE.pages.dev/api/auth/callback`.
6. Copy the Client ID and Client Secret.

In Cloudflare Pages → Settings → Variables and Secrets, add these server-side variables/secrets:
- `GOOGLE_CLIENT_ID` — Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret (mark as secret)
- `GOOGLE_REDIRECT_URI` — exact callback URL above
- `ADMIN_EMAILS` — comma-separated allowlist of your Google account email(s), e.g. `you@example.com`

Do not put the Google client secret in HTML or JavaScript. Redeploy after adding variables.

### 3. Optional R2 file uploads

Create an R2 bucket and bind it under Settings → Functions → R2 bucket bindings:
- Variable name: `FILES`
- Bucket: your created bucket

The included API accepts uploads up to 25 MB. To keep uploaded files private, do not expose the bucket publicly. Note: this starter file endpoint is suitable for admin-managed public resources only; implement signed, entitlement-checked download URLs before selling protected files.

### 4. Deploy settings

For Cloudflare Pages with this plain HTML/CSS/JS site:
- Framework preset: None
- Build command: leave blank
- Build output directory: `.` if the repository root contains `index.html`; if using the folder as project root, select that folder as Root directory and use `.` as output.
- Root directory: the folder containing `index.html`, `functions/`, `admin/` and `schema.sql`.

Pages Functions are deployed automatically from `functions/`.

### 5. Open the dashboard

Visit `https://YOUR-SITE.pages.dev/admin/` and choose **Continue with Google**. Only addresses listed in `ADMIN_EMAILS` can sign in.

### Admin capabilities included
- Overview counts
- Create/edit/delete products, free resources, blog posts, projects and journey milestones
- Edit basic studio settings
- Orders and customers sections (read-only empty states until checkout/customer backend is connected)
- Optional R2 file upload API
- Google OAuth sign-in with server-side session cookie and email allowlist

### Important scope and production notes
- Payment checkout, payment webhooks, customer registration and order creation are not implemented in this admin release; the orders/customers sections are placeholders until those systems exist.
- Product records marked `Published` are exposed through the public content API and can replace the starter product cards. This is not a paid checkout or protected-download system.
- R2 upload API is included, but the current dashboard form stores a file URL rather than providing a file picker UI. Use the API only after binding R2; a file-upload UI can be added in a later iteration.
- Google OAuth requires a real domain/origin and credentials. The ZIP cannot contain your secret credentials. Follow the setup steps above.
- Configure a restrictive `ADMIN_EMAILS` allowlist and never leave it blank.


## Admin dashboard (Google sign-in)

The `/admin/` dashboard is included. It uses Cloudflare Pages Functions, D1 and optional R2. Google sign-in is restricted by an email allowlist; it is not enabled until you complete the setup below.

### 1. Create the D1 database

In Cloudflare Dashboard → Storage & databases → D1 → Create database, create `mim-digital-studio`. Open its Console and run the complete contents of `schema.sql`.

Bind it to your Pages project:
- Settings → Functions → D1 database bindings
- Variable name: `DB`
- Select database: `mim-digital-studio`

### 2. Configure Google OAuth

1. Open Google Cloud Console → APIs & Services → Credentials.
2. Configure the OAuth consent screen (External or Internal as appropriate).
3. Create an OAuth 2.0 Client ID of type **Web application**.
4. Add your deployed site's exact origin under **Authorised JavaScript origins**, e.g. `https://YOUR-SITE.pages.dev`.
5. Add this exact redirect URI under **Authorised redirect URIs**: `https://YOUR-SITE.pages.dev/api/auth/callback`.
6. Copy the Client ID and Client Secret.

In Cloudflare Pages → Settings → Variables and Secrets, add these server-side variables/secrets:
- `GOOGLE_CLIENT_ID` — Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret (mark as secret)
- `GOOGLE_REDIRECT_URI` — exact callback URL above
- `ADMIN_EMAILS` — comma-separated allowlist of your Google account email(s), e.g. `you@example.com`

Do not put the Google client secret in HTML or JavaScript. Redeploy after adding variables.

### 3. Optional R2 file uploads

Create an R2 bucket and bind it under Settings → Functions → R2 bucket bindings:
- Variable name: `FILES`
- Bucket: your created bucket

The included API accepts uploads up to 25 MB. To keep uploaded files private, do not expose the bucket publicly. Note: this starter file endpoint is suitable for admin-managed public resources only; implement signed, entitlement-checked download URLs before selling protected files.

### 4. Deploy settings

For Cloudflare Pages with this plain HTML/CSS/JS site:
- Framework preset: None
- Build command: leave blank
- Build output directory: `.` if the repository root contains `index.html`; if using the folder as project root, select that folder as Root directory and use `.` as output.
- Root directory: the folder containing `index.html`, `functions/`, `admin/` and `schema.sql`.

Pages Functions are deployed automatically from `functions/`.

### 5. Open the dashboard

Visit `https://YOUR-SITE.pages.dev/admin/` and choose **Continue with Google**. Only addresses listed in `ADMIN_EMAILS` can sign in.

### Admin capabilities included
- Overview counts
- Create/edit/delete products, free resources, blog posts, projects and journey milestones
- Edit basic studio settings
- Orders and customers sections (read-only empty states until checkout/customer backend is connected)
- Optional R2 file upload API
- Google OAuth sign-in with server-side session cookie and email allowlist

### Important scope and production notes
- Payment checkout, payment webhooks, customer registration and order creation are not implemented in this admin release; the orders/customers sections are placeholders until those systems exist.
- Product records marked `Published` are exposed through the public content API and can replace the starter product cards. This is not a paid checkout or protected-download system.
- R2 upload API is included, but the current dashboard form stores a file URL rather than providing a file picker UI. Use the API only after binding R2; a file-upload UI can be added in a later iteration.
- Google OAuth requires a real domain/origin and credentials. The ZIP cannot contain your secret credentials. Follow the setup steps above.
- Configure a restrictive `ADMIN_EMAILS` allowlist and never leave it blank.


## Admin dashboard (Google sign-in)

The `/admin/` dashboard is included. It uses Cloudflare Pages Functions, D1 and optional R2. Google sign-in is restricted by an email allowlist; it is not enabled until you complete the setup below.

### 1. Create the D1 database

In Cloudflare Dashboard → Storage & databases → D1 → Create database, create `mim-digital-studio`. Open its Console and run the complete contents of `schema.sql`.

Bind it to your Pages project:
- Settings → Functions → D1 database bindings
- Variable name: `DB`
- Select database: `mim-digital-studio`

### 2. Configure Google OAuth

1. Open Google Cloud Console → APIs & Services → Credentials.
2. Configure the OAuth consent screen (External or Internal as appropriate).
3. Create an OAuth 2.0 Client ID of type **Web application**.
4. Add your deployed site's exact origin under **Authorised JavaScript origins**, e.g. `https://YOUR-SITE.pages.dev`.
5. Add this exact redirect URI under **Authorised redirect URIs**: `https://YOUR-SITE.pages.dev/api/auth/callback`.
6. Copy the Client ID and Client Secret.

In Cloudflare Pages → Settings → Variables and Secrets, add these server-side variables/secrets:
- `GOOGLE_CLIENT_ID` — Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret (mark as secret)
- `GOOGLE_REDIRECT_URI` — exact callback URL above
- `ADMIN_EMAILS` — comma-separated allowlist of your Google account email(s), e.g. `you@example.com`

Do not put the Google client secret in HTML or JavaScript. Redeploy after adding variables.

### 3. Optional R2 file uploads

Create an R2 bucket and bind it under Settings → Functions → R2 bucket bindings:
- Variable name: `FILES`
- Bucket: your created bucket

The included API accepts uploads up to 25 MB. To keep uploaded files private, do not expose the bucket publicly. Note: this starter file endpoint is suitable for admin-managed public resources only; implement signed, entitlement-checked download URLs before selling protected files.

### 4. Deploy settings

For Cloudflare Pages with this plain HTML/CSS/JS site:
- Framework preset: None
- Build command: leave blank
- Build output directory: `.` if the repository root contains `index.html`; if using the folder as project root, select that folder as Root directory and use `.` as output.
- Root directory: the folder containing `index.html`, `functions/`, `admin/` and `schema.sql`.

Pages Functions are deployed automatically from `functions/`.

### 5. Open the dashboard

Visit `https://YOUR-SITE.pages.dev/admin/` and choose **Continue with Google**. Only addresses listed in `ADMIN_EMAILS` can sign in.

### Admin capabilities included
- Overview counts
- Create/edit/delete products, free resources, blog posts, projects and journey milestones
- Edit basic studio settings
- Orders and customers sections (read-only empty states until checkout/customer backend is connected)
- Optional R2 file upload API
- Google OAuth sign-in with server-side session cookie and email allowlist

### Important scope and production notes
- Payment checkout, payment webhooks, customer registration and order creation are not implemented in this admin release; the orders/customers sections are placeholders until those systems exist.
- Product records marked `Published` are exposed through the public content API and can replace the starter product cards. This is not a paid checkout or protected-download system.
- R2 upload API is included, but the current dashboard form stores a file URL rather than providing a file picker UI. Use the API only after binding R2; a file-upload UI can be added in a later iteration.
- Google OAuth requires a real domain/origin and credentials. The ZIP cannot contain your secret credentials. Follow the setup steps above.
- Configure a restrictive `ADMIN_EMAILS` allowlist and never leave it blank.
