# Emara — emaracont.com rebuild

Modern static rebuild of [emaracont.com](https://www.emaracont.com/) for **Ahmed Emara & Partners Contracting Co.**, a general contractor based in Al Khobar, Saudi Arabia (est. 2006). Plain HTML5 + a single CSS file + a small vanilla JS file. No frameworks, no build step.

## Structure

```
index.html                  Home
about.html                  Company profile
services.html               Services overview
civil-construction.html     Service detail (DIV-01)
mechanical-construction.html  Service detail (DIV-02)
energy-services.html        Service detail (DIV-03)
transportation.html         Service detail (DIV-04)
landscaping.html            Service detail (DIV-05)
clients.html                Client logos
policies.html               Company policies
contact.html                Contact details + map
404.html                    Not-found page
css/style.css               The only stylesheet
js/main.js                  Nav toggle, reveal animations, counters, gallery
images/                     Photos, logos, certificates, client logos
robots.txt / sitemap.xml    SEO infrastructure
```

## Preview locally

```sh
python3 -m http.server
```

Then open http://localhost:8000/.

## Deploy

- Works on any static host (Netlify, Cloudflare Pages, GitHub Pages, S3 + CloudFront, plain nginx/Apache).
- Configure the host to serve `404.html` for not-found routes (Netlify and GitHub Pages do this automatically; on nginx use `error_page 404 /404.html;`).
- Fonts load from Google Fonts; replace with self-hosted font files if the CSP or privacy requirements demand it.
- Canonical URLs, `sitemap.xml` and `robots.txt` assume the site is served at `https://www.emaracont.com/` — update them if the domain changes.

## Attribution

Photographs and client logos belong to their respective owners and are used to represent Emara's own projects and client relationships.
