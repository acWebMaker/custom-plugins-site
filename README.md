# Custom Plugins Website

A Minecraft plugin commission website for selling custom Paper/Spigot plugin builds.

## Files

- `index.html` — main public website
- `styles.css` — full design and color scheme
- `script.js` — animations, order form, hidden admin shortcut, and safety checks
- `admin.html` — hidden admin editor page
- `admin.js` — admin login, lockout, and editable text/prices
- `SECURITY.md` — security notes and limits

## Hidden admin panel

Open it from the homepage by pressing:

`Ctrl + Shift + A`

Or click the invisible bottom-left corner button.

Password:

`400406`

The admin panel lets you edit wording and prices in your current browser. Since this is a static website, these changes are saved in your browser localStorage. They do not update the public site for everyone unless you edit the actual files and push them to GitHub.

## Make the site public with GitHub Pages

1. Go to https://github.com and create a new repository.
2. Name it something like `custom-plugins-site`.
3. Upload all files inside this folder, not the ZIP itself.
4. Commit the files.
5. Go to repository `Settings`.
6. Click `Pages` on the left side.
7. Under `Build and deployment`, set Source to `Deploy from a branch`.
8. Choose branch `main` and folder `/root`.
9. Click Save.
10. Wait a minute, then GitHub will show your public website link.

## Payment buttons

In `index.html`, search for `https://discord.com/` and replace those links with your real Stripe, PayPal, Cash App, or Discord order link.

## Security warning

GitHub Pages is static hosting. It does not support a real server firewall or fully private admin panel. This site includes front-end protections, but for real admin safety use Netlify, Vercel, Firebase, Supabase, or another backend login system.


## Latest redesign
This version has a more unique animated SMP/control-room look, upgraded plugin cards, build lab section, package popups, and the order message popup. Upload the unzipped files to GitHub Pages to replace the old site.
