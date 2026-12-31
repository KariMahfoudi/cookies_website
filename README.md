# Crave Cookies

## Local development

Run `npm install` and `npm run dev`. Open the URL printed by Vite.
The owner dashboard is available at `/admin` and from the storefront footer.

On first start, the server prints a randomly generated owner password once.
To generate a new password, run `npm run admin:password` and save the printed password securely.
Changing the password invalidates existing owner sessions.

## Catalog management

The dashboard manages cookies, dough ingredients, chocolates and toppings.
Changes are saved to `.data/catalog.json` and appear when the storefront is reloaded.
The initial menu comes from `data/catalog-seed.json` when no saved catalog exists.
Owner password hashes are stored in `.data/owner.json`. Keep the `.data` directory private and back it up.

## Production

Run `npm run build`, then `npm start`. The default address is `http://127.0.0.1:4173`.
Set `PORT` and `HOST` to change the listening address.
For an HTTPS deployment, terminate TLS at a trusted reverse proxy and set `CRAVE_SECURE_COOKIE=1`.
Use a persistent private disk for `.data` and run a single server instance, since sessions and catalog writes are managed by that process.
