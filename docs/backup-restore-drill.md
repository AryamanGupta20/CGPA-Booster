# Database restore drill

A backup is useful only if it can be restored. Run a restore drill in a separate test environment before relying on a backup for recovery.

1. Record the backup date and the system it came from.
2. Restore it to a test database, never over the live database during a drill.
3. Check that expected tables and sample records are present.
4. Confirm private fields remain protected and test access is limited to the right account.
5. Try one normal student flow using test data.
6. Record the time taken, missing data, and any errors.
7. Remove the test copy safely after the review.

Never put a backup file or real student records in a public repository. Follow the university's retention rules for backup copies.