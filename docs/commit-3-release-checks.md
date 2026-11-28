# Release checks

Run the project test command before a code release. Then run the read-only check script against the local server or public site:

`node scripts/check-release.mjs https://your-site.example`

It checks the public entry pages, security headers, database health probe, signed-out API protection, public bot configuration and release asset hashes. It does not create accounts or test private student data.

The script does not check email delivery, uploads, admin workflows, every browser, or hosted capacity. Follow the signed-in release checklist for those checks.
