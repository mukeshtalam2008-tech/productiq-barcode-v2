# Product catalog data and attribution

The shared catalog contains 22,075 named records selected from the PackSense India product catalogue, release 2026-12-03. ProductIQ keeps source rows with a valid GTIN check digit and a non-empty product name. The six sample records that were already in this project are also retained, for 22,081 records total.

Attribution: **Open Food Facts**, via the [PackSense India product catalogue](https://huggingface.co/datasets/PackSense/packsense-india). Source dataset release: 2026-12-03. The source database and this modified catalog are shared under the [Open Database License 1.0 (ODbL)](https://opendatacommons.org/licenses/odbl/1-0/). Individual database contents are under the [Database Contents License](https://opendatacommons.org/licenses/dbcl/1-0/).

The source is community-submitted. Product records can be incomplete, inaccurate, or out of date. The source has no ingredient text, and allergen or nutrition fields are available only where contributors supplied them. Some records may be unverified; the app shows the source status when present. Always verify the physical package. Product images are not included.

Reported prices are matched by barcode from the Open Food Facts **Open Prices** daily public export, downloaded 2026-12-25. The snapshot matched 432 of 22,081 catalog records; the other products have no matching public price report in that export. The catalog stores the latest matched report by report date, with its reported currency, date, and location where available. Prices are community-submitted snapshots and may be old or vary by store. The Open Prices database is shared under ODbL 1.0; see the [Open Prices data guide](https://openfoodfacts.github.io/open-prices/guides/data/).

For products without a report, ProductIQ stores an **estimate in INR** from a simple product-type rate multiplied by the pack size when it can be read. The rates are broad illustrative assumptions, rounded to about ₹5 increments; when size is missing, the estimate assumes 100 g/ml. These estimates are not researched retail prices or current quotes. The app marks them as estimates and links to a web search for current listings.
