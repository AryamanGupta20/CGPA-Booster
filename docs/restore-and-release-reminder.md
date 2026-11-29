# Restore and release reminder

Before changing a live release, confirm the GitHub commit and Cloudflare build refer to the same version. Review the release checklist and verify the public site after deployment.

Keep database backups separate from the production database and restrict access to them. A backup is useful only if a restore has been tested. Local SQLite restore checks do not prove that a Cloudflare D1 restore will work.

After a real data migration, verify database health, signed-in access, saved records and admin access using an approved test account. Never use a student’s live data as a test fixture.
