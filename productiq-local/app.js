const $ = (selector) => document.querySelector(selector);

const storageKeys = {
  catalog: 'productiq.local.catalog.v1',
  history: 'productiq.local.history.v1',
  ingredients: 'productiq.local.ingredients.v1',
  prices: 'productiq.local.prices.v1',
};

let products = {};

let localCatalog = readStoredCatalog();
let cameraStream = null;
let cameraDetector = null;
let scanTimer = null;
let cameraActive = false;
let selectedCode = null;
let catalogReady = false;
let ingredientCache = readJson(storageKeys.ingredients, {});
let priceCache = readJson(storageKeys.prices, {});
const priceCacheAge = 6 * 60 * 60 * 1000;

function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '');
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function readStoredCatalog() {
  const saved = readJson(storageKeys.catalog, {});
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
}

async function loadBundledCatalog() {
  const status = $('#catalogLoadStatus');
  try {
    const response = await fetch('./catalog.json?v=20261225-432-prices', { cache: 'no-cache' });
    if (!response.ok) throw new Error('Catalog request failed');
    products = normalizeImportedCatalog(await response.json());
    catalogReady = true;
    status.textContent = `${Object.keys(products).length.toLocaleString()} products ready · search by name, brand, or barcode`;
  } catch {
    status.textContent = 'The public catalog could not be loaded. Refresh this page to try again.';
  }
}

function readHistory() {
  const value = readJson(storageKeys.history, []);
  if (!Array.isArray(value)) return [];
  return value.filter((item) => item && /^\d{8,14}$/.test(String(item.code)));
}

function writeStoredCatalog() {
  try {
    localStorage.setItem(storageKeys.catalog, JSON.stringify(localCatalog));
    setCatalogStatus('Saved on this device.');
  } catch {
    setCatalogStatus('Could not save. Browser storage may be full.');
  }
}

function setCatalogStatus(message) {
  $('#catalogStatus').textContent = message;
  window.clearTimeout(setCatalogStatus.timer);
  setCatalogStatus.timer = window.setTimeout(() => { $('#catalogStatus').textContent = ''; }, 3500);
}

function setCameraMessage(message) {
  $('#cameraToast').textContent = message;
}

function normalizeCode(value) {
  return String(value ?? '').replace(/\D/g, '');
}

function recordScan(code) {
  const next = readHistory().filter((item) => item.code !== code);
  next.unshift({ code, scannedAt: new Date().toISOString() });
  try {
    localStorage.setItem(storageKeys.history, JSON.stringify(next.slice(0, 12)));
  } catch {
    // Scanning still works when storage is unavailable.
  }
  updateHistoryCount();
}

function updateHistoryCount() {
  $('#historyCount').textContent = String(readHistory().length);
}

function appendList(container, items, fallback) {
  container.replaceChildren();
  const entries = Array.isArray(items) && items.length ? items : [fallback];
  entries.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = String(item);
    container.append(li);
  });
}

function renderNutrition(nutrition) {
  const grid = $('#nutritionGrid');
  grid.replaceChildren();
  const entries = nutrition && typeof nutrition === 'object' ? Object.entries(nutrition) : [];
  (entries.length ? entries : [['Not available', '—']]).forEach(([label, value]) => {
    const cell = document.createElement('div');
    cell.className = 'nutrition-cell';
    const strong = document.createElement('strong');
    strong.textContent = String(value ?? '—');
    const caption = document.createElement('span');
    caption.textContent = String(label);
    cell.append(strong, caption);
    grid.append(cell);
  });
}

function renderIngredients(ingredients) {
  const list = $('#ingredientList');
  list.replaceChildren();
  const entries = Array.isArray(ingredients) && ingredients.length ? ingredients : ['No ingredients saved in this record.'];
  entries.forEach((ingredient) => {
    const item = document.createElement('li');
    item.textContent = String(ingredient);
    list.append(item);
  });
}

function setIngredientView(items, message) {
  appendList($('#ingredientList'), items, '');
  if (!items?.length) $('#ingredientList').replaceChildren();
  $('#ingredientStatus').textContent = message;
}

function saveIngredientCache() {
  try { localStorage.setItem(storageKeys.ingredients, JSON.stringify(ingredientCache)); } catch { /* Ingredient lookup remains available for this page. */ }
}

async function loadIngredients(code) {
  const cached = ingredientCache[code];
  if (cached) {
    setIngredientView(cached.items || [], cached.items?.length ? `Ingredient details from ${cached.source}.` : 'No ingredient list has been provided for this product.');
    return;
  }
  setIngredientView([], 'Checking the product data source for ingredients…');
  try {
    const url = new URL(`https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(code)}`);
    url.searchParams.set('fields', 'code,product_name,ingredients_text,ingredients_text_en,ingredients,allergens');
    url.searchParams.set('app_name', 'ProductIQ');
    url.searchParams.set('app_version', '1.0');
    url.searchParams.set('app_platform', 'web');
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Ingredient source unavailable');
    const data = await response.json();
    const record = data?.product;
    const text = String(record?.ingredients_text_en || record?.ingredients_text || '').trim();
    const structured = Array.isArray(record?.ingredients) ? record.ingredients.map((item) => String(item?.text || '').trim()).filter(Boolean) : [];
    const items = structured.length ? structured : (text ? [text] : []);
    ingredientCache[code] = { items, source: 'Open Food Facts', savedAt: Date.now() };
    saveIngredientCache();
    if (selectedCode === code) setIngredientView(items, items.length ? 'Ingredient details from Open Food Facts. This list may be incomplete.' : 'No ingredient list has been provided for this product.');
  } catch {
    if (selectedCode === code) setIngredientView([], 'Ingredient details could not be loaded. Select Ingredients again to retry.');
  }
}

function savePriceCache() {
  try { localStorage.setItem(storageKeys.prices, JSON.stringify(priceCache)); } catch { /* Price reports still work until this page closes. */ }
}

function formatPrice(price, currency) {
  const amount = Number(price);
  if (!Number.isFinite(amount)) return 'Price not listed';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
  } catch {
    return `${currency || ''} ${amount.toFixed(2)}`.trim();
  }
}

function displayPrices(code, reports, fallbackPrice = '', fallbackMeta = '', fallbackCurrency = '', fallbackIsEstimate = false) {
  const value = $('#productPrice');
  const meta = $('#productPriceMeta');
  const searchLink = $('#priceSearchLink');
  const label = $('#priceLabel');
  const validReports = Array.isArray(reports) ? reports.filter((item) => item.price !== null && item.price !== undefined && Number.isFinite(Number(item.price))) : [];
  if (validReports.length) {
    label.textContent = 'REPORTED PRICE';
    searchLink.hidden = true;
    const report = validReports[0];
    const location = [report.location?.osm_name || report.location?.osm_display_name, report.location?.osm_address_city, report.location?.osm_address_country].filter(Boolean).join(', ');
    value.textContent = `${formatPrice(report.price, report.currency)}${report.price_is_discounted ? ' (sale)' : ''}`;
    meta.textContent = [location, report.date ? `reported ${report.date}` : '', 'Open Prices'].filter(Boolean).join(' · ');
    return;
  }
  if (fallbackPrice && String(fallbackPrice).trim()) {
    label.textContent = fallbackIsEstimate ? 'ESTIMATED PRICE' : (fallbackMeta ? 'REPORTED PRICE' : 'SAVED PRICE');
    searchLink.hidden = !fallbackIsEstimate;
    const amount = Number(fallbackPrice);
    const formatted = fallbackCurrency && Number.isFinite(amount) ? formatPrice(amount, fallbackCurrency) : String(fallbackPrice).trim();
    value.textContent = fallbackIsEstimate ? `≈ ${formatted}` : formatted;
    meta.textContent = fallbackMeta || 'Price saved in this product record';
    return;
  }
  label.textContent = 'PRICE NOT FOUND';
  value.textContent = 'No price reported';
  meta.textContent = 'Open Prices has no report for this barcode yet.';
  searchLink.hidden = false;
}

async function loadPrices(code, fallbackPrice = '', fallbackMeta = '', fallbackCurrency = '', fallbackIsEstimate = false) {
  $('#priceSearchLink').hidden = true;
  const cached = priceCache[code];
  if (cached && Date.now() - cached.savedAt < priceCacheAge) {
    displayPrices(code, cached.items, fallbackPrice, fallbackMeta, fallbackCurrency, fallbackIsEstimate);
    return;
  }
  $('#productPrice').textContent = 'Checking price reports...';
  $('#productPriceMeta').textContent = 'Looking for a recent store-reported price.';
  try {
    const url = new URL('https://prices.openfoodfacts.org/api/v1/prices');
    url.searchParams.set('product_code', code);
    url.searchParams.set('size', '10');
    url.searchParams.set('order_by', '-date');
    url.searchParams.set('duplicate_of__isnull', 'true');
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Price source unavailable');
    const data = await response.json();
    const reports = (Array.isArray(data?.items) ? data.items : Array.isArray(data?.results) ? data.results : [])
      .filter((item) => item?.type === 'PRODUCT' && item?.product_code === code && item.price !== null && item.price !== undefined && Number.isFinite(Number(item.price)))
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    priceCache[code] = { items: reports.slice(0, 10), savedAt: Date.now() };
    savePriceCache();
    if (selectedCode === code) displayPrices(code, reports, fallbackPrice, fallbackMeta, fallbackCurrency, fallbackIsEstimate);
  } catch {
    if (selectedCode === code) {
      const amount = Number(fallbackPrice);
      $('#productPrice').textContent = fallbackPrice ? (fallbackCurrency && Number.isFinite(amount) ? formatPrice(amount, fallbackCurrency) : String(fallbackPrice)) : 'Price data unavailable';
      $('#productPriceMeta').textContent = fallbackPrice ? (fallbackMeta || 'Price saved in this product record') : 'Could not reach Open Prices. Try again later.';
      $('#priceLabel').textContent = fallbackPrice ? (fallbackIsEstimate ? 'ESTIMATED PRICE' : (fallbackMeta ? 'REPORTED PRICE' : 'SAVED PRICE')) : 'PRICE UNAVAILABLE';
      if (fallbackPrice && fallbackIsEstimate && fallbackCurrency && Number.isFinite(amount)) $('#productPrice').textContent = `≈ ${formatPrice(amount, fallbackCurrency)}`;
      $('#priceSearchLink').hidden = !(fallbackPrice && fallbackIsEstimate);
    }
  }
}

function findProducts(query) {
  const term = query.trim().toLocaleLowerCase();
  const results = $('#productSearchResults');
  results.replaceChildren();
  if (!term || !catalogReady) {
    results.hidden = true;
    $('#productSearch').setAttribute('aria-expanded', 'false');
    return;
  }
  const matches = Object.entries(products).filter(([code, product]) =>
    `${product.name} ${product.brand} ${code}`.toLocaleLowerCase().includes(term)).slice(0, 7);
  matches.forEach(([code, product]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'search-result';
    button.role = 'option';
    button.dataset.code = code;
    const copy = document.createElement('span');
    copy.className = 'search-result-copy';
    const name = document.createElement('strong');
    name.textContent = product.name;
    const meta = document.createElement('small');
    meta.textContent = [product.brand, code].filter(Boolean).join(' · ');
    copy.append(name, meta);
    const arrow = document.createElement('span');
    arrow.className = 'search-result-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    button.append(copy, arrow);
    results.append(button);
  });
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'search-no-results';
    empty.textContent = 'No matching products. Try another name or brand.';
    results.append(empty);
  }
  results.hidden = false;
  $('#productSearch').setAttribute('aria-expanded', 'true');
}

function showPanel(panelId) {
  document.querySelectorAll('.product-tab').forEach((tab) => {
    const selected = tab.dataset.panel === panelId;
    tab.classList.toggle('is-active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.hidden = panel.id !== panelId;
  });
}

function renderProduct(code, product) {
  selectedCode = code;
  const unknown = !product;
  const displayed = product || {
    name: 'No local record found',
    brand: 'Unknown product',
    category: 'Unverified barcode',
    quantity: '',
    allergens: ['No allergen details are saved for this barcode.'],
    notes: ['No public product details were found for this barcode.'],
    ingredients: ['No ingredients saved.'],
    nutrition: {},
  };

  $('#resultEmpty').hidden = true;
  $('#productResult').hidden = false;
  $('#recordCard').hidden = !unknown;
  $('#resultTag').textContent = unknown ? 'NOT VERIFIED' : (displayed.source ? 'PUBLIC RECORD' : 'LOCAL RECORD');
  $('#productCategory').textContent = String(displayed.category || 'Product').toUpperCase();
  $('#productName').textContent = displayed.name || 'Unnamed product';
  const details = [displayed.brand, displayed.quantity, code].filter(Boolean);
  $('#productMeta').textContent = details.join(' · ');
  const savedPriceMeta = displayed.priceIsEstimate
    ? (displayed.priceNote || 'Indicative estimate for India; not checked with a store.')
    : [displayed.priceLocation, displayed.priceDate ? `reported ${displayed.priceDate}` : '', displayed.priceSource].filter(Boolean).join(' · ');
  const priceSearchTerms = [displayed.name, displayed.brand, displayed.quantity, code, 'price'].filter(Boolean).join(' ');
  $('#priceSearchLink').href = `https://www.google.com/search?q=${encodeURIComponent(priceSearchTerms)}`;
  loadPrices(code, displayed.price || '', savedPriceMeta, displayed.priceCurrency || '', Boolean(displayed.priceIsEstimate));

  appendList($('#allergenList'), displayed.allergens, 'No allergen entry is available.');
  const notes = [
    ...(displayed.suitability || []).map((item) => `Suitability: ${item}`),
    ...(displayed.benefits || []).map((item) => `Benefit: ${item}`),
    ...(displayed.risks || []).map((item) => `Risk: ${item}`),
    ...(displayed.notes || []),
  ];
  if (displayed.source) notes.push(`Data source: ${displayed.source}.`);
  if (displayed.sourceStatus) notes.push(`Source record status: ${displayed.sourceStatus.replaceAll('_', ' ')}.`);
  if (displayed.labels?.length) notes.push(...displayed.labels.map((item) => `Source label: ${item}`));
  if (displayed.dataWarnings) notes.push(`Source quality checks reported ${displayed.dataWarnings} warning(s).`);
  if (displayed.nutriscore) notes.push(`Nutri-Score: ${String(displayed.nutriscore).toUpperCase()}.`);
  if (displayed.novaGroup) notes.push(`NOVA group: ${displayed.novaGroup}.`);
  appendList($('#notesList'), notes, 'No product notes saved.');
  renderIngredients(displayed.ingredients);
  if (!displayed.ingredients?.length && !unknown) {
    const cached = ingredientCache[code];
    setIngredientView(cached?.items || [], cached ? (cached.items?.length ? `Ingredient details from ${cached.source}.` : 'No ingredient list has been provided for this product.') : 'Open this tab to check for ingredient details.');
  } else {
    setIngredientView(displayed.ingredients || [], displayed.ingredients?.length ? 'Ingredients saved in this product record.' : 'No ingredient list is available for this product.');
  }
  renderNutrition(displayed.nutrition);
  $('#nutritionHeading').textContent = `Nutrition (${displayed.nutritionBasis || 'as reported'})`;

  if (unknown) {
    $('#unknownBarcode').textContent = code;
    $('#recordForm').reset();
  }
  showPanel('panelOverview');
  $('#productResult').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function lookUpCode(rawCode) {
  const code = normalizeCode(rawCode);
  const error = $('#barcodeError');
  if (!/^\d{8,14}$/.test(code)) {
    error.textContent = 'Enter a barcode with 8 to 14 digits.';
    error.hidden = false;
    $('#barcodeInput').setAttribute('aria-invalid', 'true');
    $('#barcodeInput').focus();
    return;
  }
  if (!catalogReady) {
    error.textContent = 'The public catalog is still loading. Try again in a moment.';
    error.hidden = false;
    return;
  }
  error.hidden = true;
  $('#barcodeInput').removeAttribute('aria-invalid');
  recordScan(code);
  renderProduct(code, localCatalog[code] || products[code] || null);
}

function setCameraActive(active) {
  cameraActive = active;
  $('#cameraIndicator').classList.toggle('is-on', active);
  $('#cameraIndicatorText').textContent = active ? 'Camera on' : 'Camera off';
  $('#cameraPlaceholder').hidden = active;
  $('#camera').hidden = !active;
  $('#scanButton').querySelector('span:last-child').textContent = active ? 'Stop camera' : 'Start camera';
}

function stopCamera(message = 'Camera is off') {
  cameraActive = false;
  if (scanTimer !== null) window.clearTimeout(scanTimer);
  scanTimer = null;
  if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  $('#camera').srcObject = null;
  setCameraActive(false);
  setCameraMessage(message);
}

async function makeDetector() {
  if (!('BarcodeDetector' in window)) return null;
  try {
    const supported = await BarcodeDetector.getSupportedFormats();
    const formats = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'].filter((format) => supported.includes(format));
    return new BarcodeDetector(formats.length ? { formats } : undefined);
  } catch {
    return null;
  }
}

async function scanCameraFrame() {
  if (!cameraActive || !cameraDetector) return;
  if ($('#camera').readyState >= 2) {
    try {
      const results = await cameraDetector.detect($('#camera'));
      const code = results.map((result) => normalizeCode(result.rawValue)).find((value) => /^\d{8,14}$/.test(value));
      if (code) {
        stopCamera('Barcode found');
        lookUpCode(code);
        return;
      }
    } catch {
      setCameraMessage('Hold the barcode steady and try again');
    }
  }
  scanTimer = window.setTimeout(scanCameraFrame, 180);
}

async function startCamera() {
  if (cameraActive) {
    stopCamera();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    setCameraMessage('Camera unavailable here. Type a barcode instead.');
    return;
  }
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' } } });
    $('#camera').srcObject = cameraStream;
    await $('#camera').play();
    setCameraActive(true);
    cameraDetector = await makeDetector();
    if (cameraDetector) {
      setCameraMessage('Hold the barcode inside the frame');
      scanCameraFrame();
    } else {
      setCameraMessage('Camera is on. Automatic barcode reading is unavailable in this browser; type the barcode below.');
    }
  } catch (error) {
    const message = {
      NotAllowedError: 'Allow camera access for this page in your browser settings, then try again.',
      NotFoundError: 'No camera was found on this device.',
      NotReadableError: 'The camera is busy in another app. Close it and try again.',
      SecurityError: 'Camera access needs a secure local page. Open ProductIQ from localhost in your browser.',
    }[error?.name] || 'Camera could not start. Check browser camera permissions and try again.';
    stopCamera(message);
  }
}

function renderHistory() {
  const history = readHistory();
  const list = $('#historyList');
  list.replaceChildren();
  $('#historyEmpty').hidden = history.length > 0;
  history.forEach((item) => {
    const button = document.createElement('button');
    button.className = 'history-item';
    button.type = 'button';
    button.dataset.code = item.code;

    const copy = document.createElement('span');
    copy.className = 'history-copy';
    const name = document.createElement('strong');
    name.textContent = (localCatalog[item.code] || products[item.code])?.name || 'Unknown product';
    const code = document.createElement('span');
    code.textContent = item.code;
    copy.append(name, code);

    const time = document.createElement('time');
    time.className = 'history-date';
    const timestamp = Date.parse(item.scannedAt);
    if (Number.isFinite(timestamp)) {
      time.dateTime = new Date(timestamp).toISOString();
      time.textContent = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(timestamp);
    } else {
      time.textContent = 'Recent';
    }

    const arrow = document.createElement('span');
    arrow.className = 'history-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    button.append(copy, time, arrow);
    const row = document.createElement('li');
    row.append(button);
    list.append(row);
  });
}

function saveCatalogFile() {
  const records = Object.entries({ ...products, ...localCatalog }).map(([barcode, product]) => ({ barcode, ...product }));
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'productiq-local-catalog.json';
  link.click();
  URL.revokeObjectURL(url);
  setCatalogStatus('Catalog export downloaded.');
}

function normalizeImportedCatalog(value) {
  const entries = Array.isArray(value)
    ? value.map((record) => [record?.barcode, record])
    : Object.entries(value || {});
  const result = {};
  entries.forEach(([barcode, record]) => {
    const code = normalizeCode(barcode);
    if (!/^\d{8,14}$/.test(code) || !record || typeof record !== 'object' || !String(record.name || '').trim()) return;
    result[code] = {
      name: String(record.name).trim(),
      brand: String(record.brand || 'Brand not listed').trim(),
      category: String(record.category || 'Category not listed').trim(),
      quantity: String(record.quantity || ''),
      price: String(record.price || ''),
      priceCurrency: String(record.priceCurrency || ''),
      priceIsEstimate: Boolean(record.priceIsEstimate),
      priceDate: String(record.priceDate || ''),
      priceLocation: String(record.priceLocation || ''),
      priceSource: String(record.priceSource || ''),
      priceNote: String(record.priceNote || ''),
      allergens: Array.isArray(record.allergens) ? record.allergens.map(String) : [],
      suitability: Array.isArray(record.suitability) ? record.suitability.map(String) : [],
      benefits: Array.isArray(record.benefits) ? record.benefits.map(String) : [],
      risks: Array.isArray(record.risks) ? record.risks.map(String) : [],
      labels: Array.isArray(record.labels) ? record.labels.map(String) : [],
      source: String(record.source || ''),
      dataWarnings: Number(record.dataWarnings || 0),
      sourceStatus: String(record.sourceStatus || ''),
      nutritionBasis: String(record.nutritionBasis || 'per 100 g'),
      nutriscore: String(record.nutriscore || ''),
      novaGroup: String(record.novaGroup || ''),
      notes: Array.isArray(record.notes) ? record.notes.map(String) : [],
      ingredients: Array.isArray(record.ingredients) ? record.ingredients.map(String) : [],
      nutrition: record.nutrition && typeof record.nutrition === 'object' ? record.nutrition : {},
    };
  });
  return result;
}

$('#manualForm').addEventListener('submit', (event) => {
  event.preventDefault();
  lookUpCode($('#barcodeInput').value);
});
$('#barcodeInput').addEventListener('input', () => {
  $('#barcodeInput').value = normalizeCode($('#barcodeInput').value).slice(0, 14);
  $('#barcodeError').hidden = true;
  $('#barcodeInput').removeAttribute('aria-invalid');
});
$('#scanButton').addEventListener('click', startCamera);
$('#uploadButton').addEventListener('click', () => $('#photoInput').click());
$('#photoInput').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const detector = await makeDetector();
  if (!detector) {
    setCameraMessage('Photo scanning is not supported here. Type a barcode instead.');
    event.target.value = '';
    return;
  }
  try {
    setCameraMessage('Reading barcode photo…');
    const bitmap = await createImageBitmap(file);
    const results = await detector.detect(bitmap);
    bitmap.close?.();
    const code = results.map((result) => normalizeCode(result.rawValue)).find((value) => /^\d{8,14}$/.test(value));
    if (code) lookUpCode(code);
    else setCameraMessage('No barcode found. Try a clearer photo.');
  } catch {
    setCameraMessage('Could not read that image. Try another photo.');
  } finally {
    event.target.value = '';
  }
});
document.querySelectorAll('.product-tab').forEach((tab, index, tabs) => {
  tab.addEventListener('click', () => {
    showPanel(tab.dataset.panel);
    if (tab.dataset.panel === 'panelIngredients' && selectedCode && !(localCatalog[selectedCode] || products[selectedCode])?.ingredients?.length && !ingredientCache[selectedCode]) loadIngredients(selectedCode);
  });
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    tabs[nextIndex].focus();
    showPanel(tabs[nextIndex].dataset.panel);
  });
});

$('#productSearch').addEventListener('input', (event) => findProducts(event.target.value));
$('#productSearchResults').addEventListener('click', (event) => {
  const button = event.target.closest('[data-code]');
  if (!button) return;
  $('#productSearch').value = '';
  findProducts('');
  lookUpCode(button.dataset.code);
});
$('#productSearch').addEventListener('keydown', (event) => {
  if (event.key === 'Escape') findProducts('');
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.search-wrap')) findProducts('');
});

$('#clearResultButton').addEventListener('click', () => {
  selectedCode = null;
  $('#productResult').hidden = true;
  $('#recordCard').hidden = true;
  $('#resultEmpty').hidden = false;
});

$('#recordForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!selectedCode) return;
  const splitList = (value) => value.split(/[,\n]/).map((entry) => entry.trim()).filter(Boolean);
  localCatalog[selectedCode] = {
    name: $('#recordName').value.trim(),
    brand: $('#recordBrand').value.trim() || 'Local record',
    category: 'Locally added record',
    quantity: '',
    price: $('#recordPrice').value.trim(),
    allergens: splitList($('#recordAllergens').value).map((item) => `Contains ${item}`),
    notes: ['Review product details and claims.'],
    ingredients: splitList($('#recordIngredients').value),
    nutrition: {},
  };
  writeStoredCatalog();
  renderProduct(selectedCode, localCatalog[selectedCode]);
});

$('#historyButton').addEventListener('click', () => {
  renderHistory();
  $('#historyDialog').showModal();
});
$('#historyCloseButton').addEventListener('click', () => $('#historyDialog').close());
$('#historyDialog').addEventListener('click', (event) => {
  if (event.target === $('#historyDialog')) $('#historyDialog').close();
});
$('#historyList').addEventListener('click', (event) => {
  const button = event.target.closest('[data-code]');
  if (!button) return;
  $('#historyDialog').close();
  lookUpCode(button.dataset.code);
});

$('#exportButton').addEventListener('click', saveCatalogFile);
$('#importButton').addEventListener('click', () => $('#catalogFile').click());
$('#catalogFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const imported = normalizeImportedCatalog(JSON.parse(await file.text()));
    if (!Object.keys(imported).length) throw new Error('No valid records');
    localCatalog = { ...localCatalog, ...imported };
    writeStoredCatalog();
    setCatalogStatus(`${Object.keys(imported).length} record(s) imported.`);
  } catch {
    setCatalogStatus('That file did not contain valid catalog records.');
  } finally {
    event.target.value = '';
  }
});

window.addEventListener('pagehide', () => stopCamera());
updateHistoryCount();
loadBundledCatalog();


