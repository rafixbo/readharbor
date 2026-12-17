# Security Policy

ReadHarbor is local-first: no server, no account, no analytics. Article text is escaped before rendering, the Electron renderer runs with context isolation and no Node integration, and CI includes a secret scan.

To report a vulnerability, please open a GitHub issue with the label `security` (or a private security advisory if the detail is sensitive). We aim to respond within a few days and will credit reporters in the changelog unless anonymity is requested.
