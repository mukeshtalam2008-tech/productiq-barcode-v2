# ProductIQ Barcode Prototype

This app uses a local, verified product catalog. It does not contact a product database or guess missing food details.

## Add Indian products

1. Open the scanner page.
2. Scan or manually enter a barcode.
3. If the product is unknown, add its name, brand, ingredients, and allergens in the local record form.
4. Use **Export local catalog** to download a JSON array.
5. Use **Import catalog** to load a JSON array or barcode-keyed object.

Use `catalog.template.json` as the record format. All food-safety statements should come from the printed package or a verified manufacturer record.

## Run locally

Open the folder through a local HTTPS server. Barcode camera access requires HTTPS or localhost.

## Library availability

ZXing performs barcode decoding. Tesseract performs browser OCR. These libraries improve recognition but do not provide product information.
