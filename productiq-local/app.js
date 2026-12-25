const $ = (selector) => document.querySelector(selector);

const storageKeys = {
  catalog: 'productiq.local.catalog.v1',
  history: 'productiq.local.history.v1',
};

const products = {
    "8904063201678":  {
                          "barcode":  "8904063201678",
                          "name":  "Lay\u0027s Indian Magic Masala",
                          "brand":  "Lay\u0027s",
                          "category":  "Packaged snack",
                          "quantity":  "52 g",
                          "expiry":  "Use the printed best-before date",
                          "suitability":  [
                                              "Check the package marking for vegetarian status",
                                              "Contains potato"
                                          ],
                          "allergens":  [
                                            "May contain milk, soy and wheat",
                                            "Contains spice flavourings"
                                        ],
                          "benefits":  [
                                           "Convenient savoury snack"
                                       ],
                          "risks":  [
                                        "High sodium",
                                        "High fat",
                                        "Contains flavour enhancers"
                                    ],
                          "ingredients":  [
                                              "Potato",
                                              "Edible vegetable oil",
                                              "Spices",
                                              "Flavouring agents",
                                              "Salt",
                                              "Sugar"
                                          ],
                          "nutrition":  {
                                            "Calories":  "---",
                                            "Sugar":  "---",
                                            "Protein":  "---",
                                            "Fiber":  "---"
                                        }
                      },
    "8901725111806":  {
                          "barcode":  "8901725111806",
                          "name":  "Britannia Good Day",
                          "brand":  "Britannia",
                          "category":  "Packaged biscuits",
                          "quantity":  "75 g",
                          "expiry":  "Use the printed best-before date",
                          "suitability":  [
                                              "Contains wheat",
                                              "Check vegetarian marking"
                                          ],
                          "allergens":  [
                                            "Contains wheat/gluten",
                                            "May contain milk and soy"
                                        ],
                          "benefits":  [
                                           "Convenient baked snack"
                                       ],
                          "risks":  [
                                        "Contains added sugar",
                                        "Contains edible vegetable fat"
                                    ],
                          "ingredients":  [
                                              "Wheat flour",
                                              "Sugar",
                                              "Edible vegetable oil",
                                              "Cashew or flavour ingredients",
                                              "Leavening agents",
                                              "Salt"
                                          ],
                          "nutrition":  {
                                            "Calories":  "---",
                                            "Sugar":  "---",
                                            "Protein":  "---",
                                            "Fiber":  "---"
                                        }
                      },
    "8901058001504":  {
                          "barcode":  "8901058001504",
                          "name":  "Maggi 2-Minute Masala Noodles",
                          "brand":  "Nestle",
                          "category":  "Instant noodles",
                          "quantity":  "70 g",
                          "expiry":  "Use the printed best-before date",
                          "suitability":  [
                                              "Check the package marking for vegetarian status",
                                              "Contains wheat/gluten"
                                          ],
                          "allergens":  [
                                            "Contains wheat/gluten",
                                            "May contain milk, soy and mustard"
                                        ],
                          "benefits":  [
                                           "Quick to prepare",
                                           "Contains multiple flavouring ingredients"
                                       ],
                          "risks":  [
                                        "High sodium",
                                        "Contains refined flour and palm oil"
                                    ],
                          "ingredients":  [
                                              "Refined wheat flour",
                                              "Palm oil",
                                              "Salt",
                                              "Spices",
                                              "Onion",
                                              "Garlic",
                                              "Hydrolysed vegetable protein"
                                          ],
                          "nutrition":  {
                                            "Calories":  "---",
                                            "Sugar":  "---",
                                            "Protein":  "---",
                                            "Fiber":  "---"
                                        }
                      },
    "8901058897825":  {
                          "barcode":  "8901058897825",
                          "name":  "Kellogg\u0027s Corn Flakes",
                          "brand":  "Kellogg\u0027s",
                          "category":  "Breakfast cereal",
                          "quantity":  "475 g",
                          "expiry":  "Use the printed best-before date",
                          "suitability":  [
                                              "Check the package for vegetarian marking",
                                              "Contains gluten"
                                          ],
                          "allergens":  [
                                            "Contains wheat/gluten",
                                            "May contain milk"
                                        ],
                          "benefits":  [
                                           "Fortified with vitamins and minerals"
                                       ],
                          "risks":  [
                                        "Contains added sugar",
                                        "Not suitable for wheat/gluten sensitivity"
                                    ],
                          "ingredients":  [
                                              "Milled corn",
                                              "Sugar",
                                              "Malt extract",
                                              "Salt",
                                              "Vitamins and minerals"
                                          ],
                          "nutrition":  {
                                            "Calories":  "357 kcal",
                                            "Sugar":  "8 g",
                                            "Protein":  "7 g",
                                            "Fiber":  "3 g"
                                        }
                      },
    "8901491101726":  {
                          "barcode":  "8901491101726",
                          "name":  "Parle-G Original Glucose Biscuits",
                          "brand":  "Parle",
                          "category":  "Packaged biscuits",
                          "quantity":  "800 g",
                          "expiry":  "Use the printed best-before date",
                          "suitability":  [
                                              "Suitable for vegetarians if package marking confirms",
                                              "Contains wheat"
                                          ],
                          "allergens":  [
                                            "Contains wheat/gluten",
                                            "May contain milk and soy"
                                        ],
                          "benefits":  [
                                           "Convenient carbohydrate source"
                                       ],
                          "risks":  [
                                        "Contains refined carbohydrate and added sugar",
                                        "Not suitable for wheat/gluten sensitivity"
                                    ],
                          "ingredients":  [
                                              "Wheat flour",
                                              "Sugar",
                                              "Palm oil",
                                              "Invert syrup",
                                              "Leavening agents",
                                              "Salt",
                                              "Milk solids"
                                          ],
                          "nutrition":  {
                                            "Calories":  "450 kcal",
                                            "Sugar":  "24 g",
                                            "Protein":  "7 g",
                                            "Fiber":  "2 g"
                                        }
                      },
    "8906009070017":  {
                          "barcode":  "8906009070017",
                          "name":  "Aashirvaad Atta",
                          "brand":  "Aashirvaad",
                          "category":  "Wheat flour",
                          "quantity":  "5 kg",
                          "expiry":  "Use the printed best-before date",
                          "suitability":  [
                                              "Suitable for many vegetarian diets",
                                              "Contains gluten"
                                          ],
                          "allergens":  [
                                            "Contains wheat/gluten"
                                        ],
                          "benefits":  [
                                           "Source of wheat flour",
                                           "Used for flatbread and baking"
                                       ],
                          "risks":  [
                                        "Not suitable for coeliac disease or wheat allergy"
                                    ],
                          "ingredients":  [
                                              "Whole wheat flour"
                                          ],
                          "nutrition":  {
                                            "Calories":  "---",
                                            "Sugar":  "---",
                                            "Protein":  "---",
                                            "Fiber":  "---"
                                        }
                      }
};

let localCatalog = readStoredCatalog();
let cameraStream = null;
let cameraDetector = null;
let scanTimer = null;
let cameraActive = false;
let selectedCode = null;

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
  (entries.length ? entries : [['Not available', 'â€”']]).forEach(([label, value]) => {
    const cell = document.createElement('div');
    cell.className = 'nutrition-cell';
    const strong = document.createElement('strong');
    strong.textContent = String(value ?? 'â€”');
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
    expiry: 'Check the printed package date',
    allergens: ['No allergen details are saved for this barcode.'],
    notes: ['Use the package label as the source of product information.'],
    ingredients: ['No ingredients saved.'],
    nutrition: {},
  };

  $('#resultEmpty').hidden = true;
  $('#productResult').hidden = false;
  $('#recordCard').hidden = !unknown;
  $('#resultTag').textContent = unknown ? 'NOT VERIFIED' : 'LOCAL RECORD';
  $('#productCategory').textContent = String(displayed.category || 'Product').toUpperCase();
  $('#productName').textContent = displayed.name || 'Unnamed product';
  const details = [displayed.brand, displayed.quantity, code].filter(Boolean);
  $('#productMeta').textContent = details.join(' Â· ');
  $('#safetyNote').classList.toggle('safety-note-warning', unknown);
  $('#safetyNote').querySelector('strong').textContent = unknown ? 'No verified product information' : 'Check the package label';
  $('#safetyNote').querySelector('small').textContent = unknown
    ? 'This barcode is not in the local catalog. Add a record from the package.'
    : 'Use printed packaging for final ingredient and allergen information.';

  appendList($('#allergenList'), displayed.allergens, 'No allergen entry is available.');
  const notes = [
    ...(displayed.suitability || []).map((item) => `Suitability: ${item}`),
    ...(displayed.benefits || []).map((item) => `Benefit: ${item}`),
    ...(displayed.risks || []).map((item) => `Risk: ${item}`),
    ...(displayed.notes || []),
  ];
  appendList($('#notesList'), notes, 'No product notes saved.');
  renderIngredients(displayed.ingredients);
  renderNutrition(displayed.nutrition);
  $('#expiryText').textContent = displayed.expiry || 'Check the printed date';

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
    arrow.textContent = 'â†—';
    button.append(copy, time, arrow);
    const row = document.createElement('li');
    row.append(button);
    list.append(row);
  });
}

function saveCatalogFile() {
  const records = Object.entries(localCatalog).map(([barcode, product]) => ({ barcode, ...product }));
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
      brand: String(record.brand || 'Local record').trim(),
      category: String(record.category || 'Locally added record').trim(),
      quantity: String(record.quantity || ''),
      expiry: String(record.expiry || 'Check the printed package date'),
      allergens: Array.isArray(record.allergens) ? record.allergens.map(String) : [],
      suitability: Array.isArray(record.suitability) ? record.suitability.map(String) : [],
      benefits: Array.isArray(record.benefits) ? record.benefits.map(String) : [],
      risks: Array.isArray(record.risks) ? record.risks.map(String) : [],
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
    setCameraMessage('Reading barcode photoâ€¦');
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
document.querySelectorAll('[data-code]').forEach((button) => button.addEventListener('click', () => lookUpCode(button.dataset.code)));

document.querySelectorAll('.product-tab').forEach((tab, index, tabs) => {
  tab.addEventListener('click', () => showPanel(tab.dataset.panel));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    tabs[nextIndex].focus();
    showPanel(tabs[nextIndex].dataset.panel);
  });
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
    expiry: 'Check the printed package date',
    allergens: splitList($('#recordAllergens').value).map((item) => `Contains ${item}`),
    notes: ['Review the package for suitability and product claims.'],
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

