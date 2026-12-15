# Release notes

Repository: `aidilazharo/tech-cockpit`

Generated from Git ancestry. Published means a GitHub release exists; tagged or draft is not proof of deployment.
Schoolday platform markers are listed separately and do not imply store approval.

Tracked source commits: **14**. Release groups: **0**.

## Unreleased

### Updates

- Initial commit
- initial commit

### Documentation

- docs(dev): standardize Tech Cockpit local preview and development contract
- docs: list Windows x64 compatible locked dependencies
- docs: describe nested ATGV checkout and no-install Windows workflow

### Features

- feat: add Windows x64 portable Tech Cockpit packaging
- feat: declare required Windows x64 offline dependencies for ATGV
- feat: build split Windows npm archives and lockfile-bound inventories

### Build, testing and maintenance

- ci: build portable Windows Tech Cockpit archive
- ci: publish ATGV dependency archives directly to main
- ci: rebuild offline archives after binary attributes update
- build: refresh ATGV Windows x64 npm dependencies

### Fixes

- fix: make dependency fingerprints independent of Git line endings
- fix: preserve offline archive chunk bytes during Git checkout
