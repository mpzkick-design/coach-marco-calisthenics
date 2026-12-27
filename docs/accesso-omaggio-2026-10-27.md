# Accesso omaggio

Original project: appgprj_6ab2860a32dc8191b810ea6b0a7aea36.

The owner signs in using the Sites account with verified email mpzkick@gmail.com. The Premium card (including Settings/Profile) shows Accesso omaggio only after the server confirms administrator status. All admin API operations independently authorize the platform identity. Mutations require same-origin JSON. No shared codes, checkout, payment or renewal is involved.

Grants are assigned by normalized email, pending first authenticated sign-in, then permanently tied to the Site user ID. Revocation disables only the gift. Existing Paddle purchases, subscriptions and trials remain independent. Current clients refresh status every 60 seconds and when returning to the page; server-protected requests recheck immediately.

Migration 0006 adds a separate table. Home assets, prices and Paddle handlers were not changed.

Validation: 44 automated tests passed, including two isolated accounts (gift and normal) against the actual Worker using SQLite and all migrations. Tested binding, revocation, regrant, paid entitlement preservation, non-admin/anonymous rejection, CSRF and invalid input rejection. Browser QA tested grant and revoke against the actual Worker with a local-only administrator identity and in-memory database. No fabricated identities or test gifts were sent to production. Production authentication with two real user accounts was not exercised.
