# ProductIQ local

A standalone ProductIQ barcode catalog demo. It uses plain HTML, CSS, and JavaScript; no packages or build step are required.

## Run locally

Double-click `run-local.bat` to start the local server and open ProductIQ at <http://localhost:8765>. Leave the server window open while using the app, and press **Ctrl+C** there to stop it. The localhost URL gives the browser the secure local origin required for camera access.

The app stores its catalog and recent scans in the current browser's local storage. Camera scanning depends on browser support for `BarcodeDetector` and camera permissions. Manual lookup and demo products work without camera access.
