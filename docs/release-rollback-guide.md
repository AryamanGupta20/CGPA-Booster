# Release rollback guide

Use this guide when a new release breaks an important student task.

1. Write down the page, time, device, and steps that caused the problem. Do not include passwords or private student details.
2. Check whether the issue affects one page or the whole site.
3. If a previous known-good release exists, restore it using the hosting provider's release controls.
4. Confirm the public site loads and that sign-in and the affected task work again.
5. Keep the broken version's logs and error details for diagnosis, while removing personal data from any notes.
6. Fix and review the issue on a preview release before sending it live again.
7. Record what changed, who checked it, and how to avoid the same problem.

Do not delete database records as a way to roll back a front-end release. Take a verified backup before any database change.