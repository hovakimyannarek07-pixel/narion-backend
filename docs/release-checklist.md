# Release checklist

- Before merging, verify Render environment: strong SECRET_KEY, DATABASE_URL, DEBUG=False, explicit ALLOWED_HOSTS (no wildcard), ALLOWED_ORIGINS for website, and CORS_ALLOW_ALL_ORIGINS=False. Verify Cloudinary settings and back up PostgreSQL. No credentials belong in this repository.
- Confirm all CI checks pass; preview frontend and test against a staging backend, including more than 24 listings, empty and failed requests, three languages, login/logout, guest/account favorites, permissions, maps, inquiries and admin. Test after a cold start and with a warm service. Check mobile browser layout.
- The short-lived tab-local public catalog snapshot is labelled while refreshing and expires after two minutes; it is not a substitute for a continuously running API. On first visit there is no snapshot. Upgrade Render compute only with approval.
- Do not move the service root directories or rename the repo until Vercel and Render deployment settings and backups are confirmed. Consolidate frontend patches and migrate to fingerprinted assets in a separate tested change. Review dependency updates, token storage and admin bootstrap separately.
