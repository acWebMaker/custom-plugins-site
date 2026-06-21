# Security Notes for Custom Plugins

This is a static GitHub Pages website, so it cannot have a real server firewall or a truly private admin panel by itself.

What was added:

- Content Security Policy meta tags to reduce script injection risk.
- Hidden honeypot field on the order form to block basic bots.
- Input cleaning that removes angle brackets before displaying copied order text.
- Admin page password gate on both the homepage shortcut and `admin.html`.
- Password is stored as a SHA-256 hash instead of plain text.
- Login attempt lockout after repeated wrong attempts.
- Admin page has `noindex, nofollow` to discourage search engines.
- Admin edits use `textContent` / localStorage, not raw HTML.

Important limit:

Because GitHub Pages is static, visitors can still view the site code. This admin panel is fine for quick local edits, but it is not safe for real private business settings or real payments.

For real security, use one of these:

- GitHub Pages for the public site + remove `admin.html` before publishing.
- Netlify/Vercel with password-protected serverless functions.
- Firebase/Supabase auth with a real database.
- Stripe Payment Links or PayPal checkout for payments instead of collecting payment data yourself.
