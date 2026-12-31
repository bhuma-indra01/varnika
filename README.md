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
