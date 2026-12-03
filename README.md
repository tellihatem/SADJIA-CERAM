<p align="center">
  <img src="assets/showcase/cover.png" alt="SADJIA CERAM: digital showroom and live m² price estimator" width="100%">
</p>

<h1 align="center">SADJIA CERAM: Digital Showroom</h1>

<p align="center">
  A digital showroom and live m² price estimator for a premium tile retailer in Es Senia, Oran.
</p>

<p align="center">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/Vanilla_JS-F7DF1E?logo=javascript&logoColor=black">
  <img alt="No build step" src="https://img.shields.io/badge/build-none-8B7355">
  <img alt="Responsive" src="https://img.shields.io/badge/responsive-mobile%20%7C%20tablet%20%7C%20desktop-2e5bff">
</p>

---

## Overview

Every enquiry at the SADJIA CERAM showroom used to go through the same bottleneck: a customer saw a tile somewhere, called the shop, described it, and waited for someone to work out the price of a whole room by hand.

This site turns the showroom into something customers use **before** they call. They browse the full catalogue, filter it by collection, dimension and tile type, and build a selection that is priced live in Algerian dinars as they enter each room's surface. Behind it, an admin dashboard lets the team add products, upload imagery and change dimensions and prices without touching code.

It is a static site with no build step: plain HTML, CSS and JavaScript, with the catalogue in a single JSON file.

## Key features

- **Product catalogue**: collections for floor and wall tiles, with filters by category and dimension (30×30, 60×60, 30×60, 80×80).
- **Product pages**: real dimensions and price per m² for each tile, with an inline estimate for the surface you enter.
- **Live project estimator**: add several tiles to a selection, set the m² for each, and get a running total formatted in DZD (`Intl.NumberFormat('fr-DZ')`). The selection persists in `localStorage`.
- **Admin dashboard**: catalogue statistics, a searchable product table, and add/edit/delete forms for products, dimensions, prices and images.
- **Contact everywhere**: WhatsApp, Instagram, TikTok, Facebook and the showroom's Google Maps location on every page.
- **Responsive and animated**: scroll reveals and hover states, from a 390px phone to a wide desktop.

## Visual showcase

### Walkthrough videos

| Desktop | Mobile |
| :---: | :---: |
| [▶ Desktop walkthrough (35s)](assets/showcase/demo-desktop.mp4) | [▶ Mobile walkthrough (28s)](assets/showcase/demo-mobile.mp4) |
| Home → catalogue filters → product page → add to selection → estimate → admin | Home → mobile menu → catalogue → product → selection → estimate |

### Screens

| Screen | Desktop (1440×900) | Mobile (390×844) |
| --- | :---: | :---: |
| **Home** | <img src="assets/showcase/desktop-home.png" width="480"> | <img src="assets/showcase/mobile-home.png" width="180"> |
| **Collections** | <img src="assets/showcase/desktop-categories.png" width="480"> | <img src="assets/showcase/mobile-categories.png" width="180"> |
| **Catalogue** | <img src="assets/showcase/desktop-products.png" width="480"> | <img src="assets/showcase/mobile-products.png" width="180"> |
| **Catalogue, wall tiles filter** | <img src="assets/showcase/desktop-products-wall-filter.png" width="480"> | <img src="assets/showcase/mobile-products-wall-filter.png" width="180"> |
| **Product page** | <img src="assets/showcase/desktop-product-details.png" width="480"> | <img src="assets/showcase/mobile-product-details.png" width="180"> |
| **Project estimate** | <img src="assets/showcase/desktop-selection-estimate.png" width="480"> | <img src="assets/showcase/mobile-selection-estimate.png" width="180"> |
| **Admin login** | <img src="assets/showcase/desktop-admin-login.png" width="480"> | <img src="assets/showcase/mobile-admin-login.png" width="180"> |
| **Admin dashboard** | <img src="assets/showcase/desktop-admin-dashboard.png" width="480"> | <img src="assets/showcase/mobile-admin-dashboard.png" width="180"> |
| **Admin, add a product** | <img src="assets/showcase/desktop-admin-add-product.png" width="480"> | — |

<details>
<summary><b>Full-page captures (desktop)</b></summary>

| Page | Capture |
| --- | --- |
| Home | [desktop-home-full.png](assets/showcase/desktop-home-full.png) |
| Collections | [desktop-categories-full.png](assets/showcase/desktop-categories-full.png) |
| Catalogue | [desktop-products-full.png](assets/showcase/desktop-products-full.png) |
| Product page | [desktop-product-details-full.png](assets/showcase/desktop-product-details-full.png) |
| Project estimate | [desktop-selection-estimate-full.png](assets/showcase/desktop-selection-estimate-full.png) |
| Admin dashboard | [desktop-admin-dashboard-full.png](assets/showcase/desktop-admin-dashboard-full.png) |

</details>

## Tech stack

| Layer | Choice |
| --- | --- |
| Markup and styles | HTML5, modular CSS (`base`, `layout`, `components`, `animations`, one file per page) |
| Behaviour | Vanilla JavaScript, no framework and no build step |
| Data | `data/products.json`: categories, dimensions and products |
| State | `localStorage` for the customer's selection and the admin session |
| Formatting | `Intl.NumberFormat` with the `fr-DZ` locale and DZD currency |

## Getting started

The site is static, so any web server works. It needs to be **served**, not opened as a file, because the catalogue is loaded with `fetch()`.

```bash
git clone https://github.com/tellihatem/SADJIA-CERAM.git
cd SADJIA-CERAM
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

Or with Node:

```bash
npx serve .
```

Or with Docker, without installing anything else:

```bash
docker run --rm -p 8080:80 -v "$PWD":/usr/share/nginx/html:ro nginx:alpine
```

### Admin dashboard

Open <http://localhost:8080/admin/login.html> and sign in with the demo account:

| Email | Password |
| --- | --- |
| `admin@showroom.fr` | `admin123` |

> [!NOTE]
> The login is a **client-side demo**: it checks the credentials in the browser and stores a flag in `localStorage`. It is not real authentication; a production deployment needs a backend to protect the admin and persist catalogue changes.

## Project structure

```
SADJIA-CERAM/
├── index.html               # Home: hero, collections, featured products
├── categories.html          # Floor and wall collections
├── products.html            # Catalogue with category and dimension filters
├── product-details.html     # Single product with inline m² estimate
├── selection-summary.html   # The customer's selection and total estimate
├── admin/
│   ├── login.html
│   └── dashboard.html       # Stats, product table, add/edit forms
├── data/products.json       # The catalogue
├── scripts/                 # main.js (shared), one script per page
├── styles/                  # base, layout, components, animations, per page
└── assets/
    ├── images/              # Product and category imagery
    └── showcase/            # Screenshots, videos and cover for this README
```

## License

Proprietary. See [LICENSE](LICENSE). Built by [THODZ SOLUTIONS](https://thodz.com) for SADJIA CERAM; the full case study is at [thodz.com/en/work/sadjia-ceram](https://thodz.com/en/work/sadjia-ceram).
