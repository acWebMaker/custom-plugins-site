# Security Notes

This website is built for GitHub Pages, which is static hosting.

## What this version includes
- Content Security Policy meta tag
- Hidden admin access
- Admin page password prompt
- Basic lock separation with sessionStorage
- Input cleaning for the order message generator
- Honeypot anti-bot field
- No external scripts

## Important limit
A static website cannot have a truly private admin panel, database, or real firewall. Anyone can inspect front-end code if they know how.

For real production security, use:
- Vercel / Netlify functions
- Firebase Auth
- Supabase Auth
- Cloudflare Turnstile
- Stripe Checkout
- A backend database

For now, this site is good for showcasing services, generating order messages, and sending customers to Discord/email.
