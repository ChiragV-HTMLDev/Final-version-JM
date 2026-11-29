# Joyous Mineral: free hosting, email setup, SEO and analytics

## 1. Where to upload for free

| Option | Contact form | Notes |
|---|---|---|
| **GitHub Pages** (free) | Works through the FormSubmit fallback (no PHP). | Easiest. Upload all files, Settings > Pages > Deploy from branch `main`. |
| **Netlify / Cloudflare Pages** (free) | Same as GitHub Pages (FormSubmit fallback). | Drag the folder in. Free HTTPS and custom domain. |
| **InfinityFree / free PHP hosts** | `contact.php` works, so the customer email is sent from your own domain. | Free, but slower and with usage limits. Upload everything to `htdocs/`. |
| **Paid shared hosting** (Hostinger, GoDaddy, etc.) | Best for `contact.php` and for mail reaching the inbox. | Recommended once the business is live. |

Upload the **contents** of the folder (index.html, contact.php, css/, js/, assets/, robots.txt, sitemap.xml) so `index.html` sits at the top level.

### GitHub Pages quick steps
1. Create a repository and upload every file in this folder.
2. Settings > Pages > Source: `main` branch, `/ (root)`.
3. Open the link GitHub gives you. Send one test enquiry, then click the **Activate** link that FormSubmit emails to `chirag.uidesigner@gmail.com` (see `FORM_EMAIL` in `js/main.js`).

## 2. Make the PHP form work and keep mail OUT of spam

Edit the settings at the top of `contact.php`:

1. `FROM_EMAIL`: a **real mailbox on your own domain**, such as `no-reply@yourdomain.com`. Create it in your hosting panel. Do not use a Gmail address here.
2. `SITE_URL`: your website address.
3. `TO_EMAIL`: where you want enquiries (already `joyousmineral@gmail.com`).
4. **Best delivery:** fill the `SMTP_*` settings with that mailbox (host, port 587, `tls`, user, password). The form then sends through a real mail account instead of the server's basic mail function.

Then add three DNS records at your domain provider. These are what stop Gmail and Outlook from sending your mail to spam:

- **SPF** (TXT on the domain): use the value your host shows, for example `v=spf1 include:_spf.yourhost.com ~all`.
- **DKIM**: in the hosting panel open *Email Deliverability* (or *Authentication*) and click **Install / Enable DKIM**.
- **DMARC** (TXT on `_dmarc`): `v=DMARC1; p=none; rua=mailto:joyousmineral@gmail.com`

Test with https://www.mail-tester.com (send one enquiry to the address it shows; aim for 9/10 or higher).

Tip: in Gmail, mark the first enquiry "Not spam" and add the From address to your contacts.

## 3. SEO: what to replace
Search the project for `YOUR-DOMAIN.com` and replace it with your real domain in: `index.html`, `robots.txt`, `sitemap.xml`, `contact.php`.

- Page title, description, keywords, canonical, Open Graph and Twitter tags are in the `<head>` of `index.html`.
- Structured data (schema.org JSON-LD: Organization, LocalBusiness, WebSite and two Products) is the `<script type="application/ld+json">` block. Check it at https://search.google.com/test/rich-results.
- Submit `https://yourdomain.com/sitemap.xml` in **Google Search Console**, and create a **Google Business Profile** for the Rajpardi plant (the biggest local-search boost).
- To update the schema later, edit the JSON-LD block only; keep prices out unless they are real.

## 4. Google Analytics (GA4)
1. analytics.google.com > Admin > Create property > Web data stream. Copy the **Measurement ID** (`G-XXXXXXXXXX`).
2. Open `js/main.js` and set `var GA_ID = 'G-YOURID';`.
3. Tracked automatically: page views, enquiry sent (`generate_lead`), WhatsApp enquiry, call clicks, catalog downloads, YouTube clicks.

## 5. YouTube button
In `js/main.js` set `var YOUTUBE_URL = 'https://www.youtube.com/@yourchannel';`. A "Watch us on YouTube" link then appears in the footer.
