# ProductIQ local

A standalone ProductIQ barcode catalog demo. It uses plain HTML, CSS, and JavaScript; no packages or build step are required.

The public catalog is bundled in `catalog.json` and contains 22,081 records. It is loaded locally by the page, so barcode lookup does not depend on an external API. Product data is derived from Open Food Facts through the PackSense India release; see [CATALOG-LICENSE.md](CATALOG-LICENSE.md) for attribution, selection details, and the ODbL license.

## Run locally

Double-click `run-local.bat` to start the local server and open ProductIQ at <http://localhost:8765>. Leave the server window open while using the app, and press **Ctrl+C** there to stop it. The localhost URL gives the browser the secure local origin required for camera access.

The app stores custom catalog records and recent scans in the current browser's local storage. Camera scanning depends on browser support for `BarcodeDetector` and camera permissions. Manual lookup and demo products work without camera access.
