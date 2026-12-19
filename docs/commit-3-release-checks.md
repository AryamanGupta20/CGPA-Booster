# Release checks

Run the project test command before a code release. Then run the read-only check script against the local server or public site:

`node scripts/check-release.mjs https://your-site.example`

It checks the public entry pages, security headers, database health probe, signed-out API protection, public bot configuration and release asset hashes. It does not create accounts or test private student data.

The script does not check email delivery, uploads, admin workflows, every browser, or hosted capacity. Follow the signed-in release checklist for those checks.

After changing public scripts, styles, images, or other listed assets, run `npm run release:manifest` and commit the updated `public/release.json`. The project tests check that the manifest matches the source files. The release check compares the listed assets with the deployed files. HTML pages are checked through their public routes.
