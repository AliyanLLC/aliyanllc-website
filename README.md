# aliyanllc.com — 2026 redesign

A static website for GitHub Pages. No build step is needed to publish it.

## Publish

1. Open the GitHub repository that serves aliyanllc.com.
2. Replace the repository's files with the contents of this folder. Keep `CNAME` and `.nojekyll`.
3. Old pages that no longer exist (none were removed) and old files such as `assets/img/og-image.png` can be deleted.
4. Commit to the branch GitHub Pages publishes from. The site updates within a few minutes.

## One required setting: contact emails

Open `assets/js/contact-config.js` and type the two addresses between the quotation marks:

- `wholesale`: wholesale and supplier inquiries
- `info`: general business inquiries and customer care

Every email link, the copy buttons and the inquiry form read from this file. Until it is filled in, email links point to the Contact page.

## Optional: send the form without the visitor's email app

The inquiry form opens the visitor's own email app with the message ready to send. To receive submissions directly instead, create a form endpoint with a service such as Formspree or Basin, then add it to the form in `contact.html`:

    <form class="inq" novalidate data-endpoint="https://your-form-endpoint" ...>

## Structure

- `index.html` home, `about.html`, `wholesale-partners.html`, `faq.html`, `contact.html`
- `customer-support.html`, `shipping-policy.html`, `return-refund-policy.html`, `privacy-policy.html`, `terms-of-service.html`
- `catalog/` catalog with search, plus 11 category pages
- `products/` 59 product-line pages
- `shop.html`, `terms-and-conditions.html`, `refund-policy.html`, `returns.html`, `about-us.html`, `contact-us.html` redirect to the right pages
- `assets/css/site.css`, `assets/js/site.js`, `assets/img/p/` self-hosted WebP product photos (Unsplash and Pexels licenses)
