# Fit AI

Nathan's workout app: turns Instagram workout reels into workout cards.

- Web app: served by GitHub Pages from this repository's root (index.html, manifest, sw.js, ex/ clips).
- Android app: android/ is a thin Trusted Web Activity shell around the web app, with Instagram's Share menu wired in. The "Build Android app" workflow builds a signed APK and publishes it as a release, which Obtainium installs and updates.
