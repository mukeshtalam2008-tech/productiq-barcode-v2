const screens={scanner:document.querySelector('#scannerScreen'),loading:document.querySelector('#loadingScreen'),result:document.querySelector('#resultScreen')};
const video=document.querySelector('#camera');
const status=document.querySelector('#cameraStatus');
const fallback=document.querySelector('#cameraFallback');
const fileInput=document.querySelector('#fileInput');
let stream=null,frameRequest=null,detecting=false,zxingReader=null,zxingControls=null,currentCode=null;

let catalog={
  '8901058897825':{name:'Kellogg\'s Corn Flakes',brand:'Kellogg\'s',category:'Breakfast cereal',quantity:'475 g',expiry:'Check the printed best-before date',suitability:['Suitable for adults and children over 3','Contains gluten'],allergens:['Contains wheat/gluten','May contain milk'],benefits:['Fortified with vitamins','Low in fat'],risks:['Moderate added sugar','Not suitable for gluten sensitivity'],ingredients:['Milled corn','Sugar','Malt extract','Salt','Vitamins and minerals'],nutrition:{Calories:'357 kcal',Sugar:'8 g',Protein:'7 g',Fiber:'3 g'}},
  '8901491101726':{name:'Parle-G Original Glucose Biscuits',brand:'Parle',category:'Packaged biscuit',quantity:'800 g',expiry:'Check the printed best-before date',suitability:['Suitable for vegetarians','Not ideal for severe gluten allergy'],allergens:['Contains wheat/gluten','May contain milk and soy'],benefits:['Convenient energy source','Low in fat compared with some biscuits'],risks:['High refined carbohydrate','Contains added sugar'],ingredients:['Wheat flour','Sugar','Palm oil','Invert syrup','Leavening agents','Salt','Milk solids'],nutrition:{Calories:'450 kcal',Sugar:'24 g',Protein:'7 g',Fiber:'2 g'}}
};
try{const saved=JSON.parse(localStorage.getItem('productiqCatalog')||'{}');catalog={...catalog,...saved}}catch(error){console.debug(error)}
async function loadCatalog(){try{const response=await fetch('./catalog.json',{cache:'no-store'});if(!response.ok)return;const records=await response.json();for(const record of records){if(record.barcode){catalog[record.barcode]=record}}}catch(error){console.debug(error)}}
loadCatalog();

function show(name){Object.values(screens).forEach(screen=>screen.classList.remove('active'));screens[name].classList.add('active');window.scrollTo(0,0);if(name==='scanner')document.querySelector('#ocrButton').hidden=true}

async function startCamera(){
  if(!navigator.mediaDevices?.getUserMedia){status.textContent='Camera unavailable; use photo or manual entry';return false}
  stopCamera(false);
  try{
    fallback.style.display='none';video.style.display='block';
    if(window.ZXing?.BrowserMultiFormatReader){
      zxingReader=new ZXing.BrowserMultiFormatReader();
      status.textContent='Starting barcode camera...';
      zxingControls=await zxingReader.decodeFromVideoDevice(undefined,video,(result,error)=>{
        if(!result)return;
        const code=String(result.getText()).replace(/[^0-9A-Za-z]/g,'');
        if(/^\d{8,14}$/.test(code))handleBarcode(code);
      });
      status.textContent='Hold barcode flat and fill the frame';
      return true;
    }

    if(!('BarcodeDetector' in window)){status.textContent='Use a photo or enter the barcode number';return false}
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30,max:60}}});
    video.srcObject=stream;await video.play();status.textContent='Hold barcode flat and fill the frame';detecting=true;detectBarcodes();return true;
  }catch(error){fallback.style.display='grid';video.style.display='none';status.textContent=error.name==='NotAllowedError'?'Camera permission denied':'Camera unavailable'}return false
}

function stopCamera(resetStatus=true){detecting=false;if(frameRequest)cancelAnimationFrame(frameRequest);frameRequest=null;if(zxingReader&&typeof zxingReader.reset==='function')zxingReader.reset();zxingReader=null;zxingControls=null;if(stream){stream.getTracks().forEach(track=>track.stop())}stream=null;if(video){video.pause();video.srcObject=null;video.style.display='none'}if(fallback)fallback.style.display='grid';if(resetStatus&&status)status.textContent='Camera ready'}

async function detectBarcodes(){
  if(!detecting||!('BarcodeDetector' in window))return;
  const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128','itf','code_39']});
  const scan=async()=>{
    if(!detecting||video.readyState<2){frameRequest=requestAnimationFrame(scan);return}
    try{const detected=await detector.detect(video);if(detected.length){const code=detected[0].rawValue.replace(/[^0-9A-Za-z]/g,'');if(/^\d{8,14}$/.test(code)){handleBarcode(code);return}}}catch(error){console.debug(error)}
    frameRequest=requestAnimationFrame(scan)
  };frameRequest=requestAnimationFrame(scan)
}

function handleBarcode(code){stopCamera(false);currentCode=code;document.querySelector('#loadingCode').textContent=code;show('loading');setTimeout(()=>showProduct(code),650)}

function showProduct(code){
  const product=catalog[code];
  if(!product){showUnknown(code);return}renderProduct(code,product)
}

function showUnknown(code){
  renderProduct(code,{name:'Barcode not in local catalog',brand:'No third-party lookup',category:'Unknown product',quantity:'',expiry:'Check the printed package date',suitability:['Information is not available for this barcode'],allergens:['No allergen data in this local catalog'],benefits:['No benefit data available'],risks:['Do not rely on this screen for allergy decisions','Compare against the printed package label'],ingredients:['Product ingredients are not stored locally'],nutrition:{Calories:'—',Sugar:'—',Protein:'—',Fiber:'—'}});
  document.querySelector('#recordForm').dataset.code=code;
  document.querySelector('#recordForm').hidden=false
}

function renderProduct(code,product){
  show('result');
  currentCode=code;
  document.querySelector('#ocrButton').hidden=false;
  const savedText=JSON.parse(localStorage.getItem('productiqLabelText')||'{}')[code]||'';
  document.querySelector('#ocrText').value=savedText;
document.querySelector('#recordForm').hidden=true;document.querySelector('#productNumber').textContent=product.category==='Unknown product'?'?':'01';document.querySelector('#productCategory').textContent=product.category.toUpperName();document.querySelector('#productName').textContent=product.name;document.querySelector('#productMeta').textContent=`${product.brand} • ${product.quantity||'Barcode'} • ${code}`;
  const strip=document.querySelector('#safetyStrip');strip.className='safety-strip'+(product.category==='Unknown product'?' danger':'');document.querySelector('#safetyTitle').textContent=product.category==='Unknown product'?'Unverified product':'Review package allergens';document.querySelector('#safetyText').textContent=product.category==='Unknown product'?'This barcode is not in the local catalog':'Use the printed label for final allergy and expiry decisions';
  fillItems('#allergenList',product.allergens,'!');fillItems('#suitabilityList',product.suitability,'✓');fillItems('#benefitRiskList',[...product.benefits.map(x=>'Benefit: '+x),...product.risks.map(x=>'Risk: '+x)],'i');
  document.querySelector('#ingredientList').innerHTML=product.ingredients.map(x=>`<li>${escapeHtml(x)}</li>`).join('');
  document.querySelector('#nutritionGrid').innerHTML=Object.entries(product.nutrition).map(([key,value])=>`<article><strong>${escapeHtml(value)}</strong><span>${escapeHtml(key)}</span></article>`).join('');
  document.querySelector('#expiryStatus').innerHTML=`<strong>${escapeHtml(product.expiry)}</strong><p>Green: clearly before date • Yellow: near date • Red: past date or damaged</p>`
}

function fillItems(selector,items,mark){document.querySelector(selector).innerHTML=items.map(item=>`<div class="item"><span class="item-mark">${mark}</span><div><strong>${escapeHtml(item)}</strong></div></div>`).join('')}
function escapeHtml(value){const div=document.createElement('div');div.textContent=value;return div.innerHTML}
String.prototype.toUpperName=function(){return this.toUpperCase()};

document.querySelector('#scanButton').addEventListener('click',startCamera);
document.querySelector('#uploadButton').addEventListener('click',()=>fileInput.click());
document.querySelector('#ocrButton').addEventListener('click',()=>document.querySelector('#labelInput').click());
document.querySelector('#fileInput').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{
  if(window.ZXing?.BrowserMultiFormatReader){const reader=new ZXing.BrowserMultiFormatReader();const img=document.createElement('img');const url=URL.createObjectURL(file);img.src=url;await img.decode();const result=await reader.decodeFromImageElement(img);URL.revokeObjectURL(url);const code=String(result.getText()).replace(/[^0-9A-Za-z]/g,'');if(/^\d{8,14}$/.test(code)){handleBarcode(code);return}}
  const bitmap=await createImageBitmap(file);if('BarcodeDetector' in window){const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128','itf','code_39']});const found=await detector.detect(bitmap);const code=found[0]?.rawValue;if(code){handleBarcode(code.replace(/[^0-9A-Za-z]/g,''));return}}
  status.textContent='No barcode found. Hold the barcode closer and improve light.'
}catch(error){status.textContent='Could not read this image'}finally{fileInput.value=''}});
document.querySelectorAll('[data-code]').forEach(button=>button.addEventListener('click',()=>handleBarcode(button.dataset.code)));
document.querySelectorAll('.tab').forEach(tab=>tab.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.tab-panel').forEach(x=>x.classList.remove('active'));tab.classList.add('active');document.querySelector('#'+tab.dataset.tab).classList.add('active')}));
document.querySelector('#backButton').addEventListener('click',()=>show('scanner'));document.querySelector('#closeButton').addEventListener('click',()=>{stopCamera();show('scanner')});document.querySelector('#historyButton').addEventListener('click',()=>show('scanner'));
document.querySelector('#manualForm').addEventListener('submit',(event)=>{event.preventDefault();const code=document.querySelector('#manualCode').value.trim();if(/^\d{8,14}$/.test(code)){handleBarcode(code)}});
document.querySelector('#recordForm').addEventListener('submit',(event)=>{event.preventDefault();const code=event.currentTarget.dataset.code;const ingredients=document.querySelector('#recordIngredients').value.split(',').map(x=>x.trim()).filter(Boolean);const allergens=document.querySelector('#recordAllergens').value.split(',').map(x=>x.trim()).filter(Boolean);const name=document.querySelector('#recordName').value.trim();if(!code||!name)return;const product={name,brand:document.querySelector('#recordBrand').value.trim()||'Local record',category:'Locally verified record',quantity:'',expiry:'Check the printed package date',suitability:['Suitability depends on the printed label'],allergens:allergens.length?allergens.map(x=>'Contains '+x):['No allergen entry provided'],benefits:['Benefits not entered'],risks:['Verify benefits and expiry against the package'],ingredients:ingredients.length?ingredients:['Ingredients not entered'],nutrition:{Calories:'—',Sugar:'—',Protein:'—',Fiber:'—'}};const saved=JSON.parse(localStorage.getItem('productiqCatalog')||'{}');saved[code]=product;localStorage.setItem('productiqCatalog',JSON.stringify(saved));catalog[code]=product;event.currentTarget.reset();renderProduct(code,product)});
async function scanLabelText(file){
  if(!window.Tesseract){document.querySelector('#ocrText').value='OCR library unavailable. Enter label text manually.';return}
  document.querySelector('#ocrText').value='Reading label...';
  const result=await Tesseract.recognize(file,'eng',{logger(message){if(message.status==='recognizing text')document.querySelector('#ocrText').value=`Reading label... ${Math.round((message.progress||0)*100)}%`}});
  document.querySelector('#ocrText').value=(result.data.text||'').trim();
}
document.querySelector('#labelInput').addEventListener('change',event=>{const file=event.target.files?.[0];if(file)scanLabelText(file)});
document.querySelector('#ocrSaveButton').addEventListener('click',()=>{if(!currentCode)return;const text=document.querySelector('#ocrText').value.trim();const saved=JSON.parse(localStorage.getItem('productiqLabelText')||'{}');saved[currentCode]=text;localStorage.setItem('productiqLabelText',JSON.stringify(saved));const lower=text.toLowerCase();const ingredientsMatch=text.match(/(?:ingredients?|ingredient list)[:\s]+([^\n]+)/i);const ingredients=ingredientsMatch?.[1].split(/[,;]/).map(x=>x.trim()).filter(Boolean);const allergens=['milk','wheat','gluten','soy','peanut','groundnut','almond','cashew','egg','sesame','mustard'].filter(x=>lower.includes(x)).map(x=>`Contains or may contain ${x}`);const existing=JSON.parse(localStorage.getItem('productiqCatalog')||'{}')[currentCode];if(existing||ingredients?.length||allergens.length){const base=existing||catalog[currentCode]||{};const updated={...base,name:base.name||'Locally verified product',brand:base.brand||'Label verified',category:base.category||'Packaged food',quantity:base.quantity||'',expiry:(text.match(/(?:best before|expiry|exp|use by)[^\n]*/i)?.[0])||base.expiry||'Check the printed package date',suitability:base.suitability||['Verify suitability against the package label'],allergens:allergens.length?allergens:(base.allergens||['No allergen text detected']),benefits:base.benefits||['Benefits not entered'],risks:base.risks||['Verify risks against the package label'],ingredients:ingredients?.length?ingredients:(base.ingredients||['Ingredients not detected']),nutrition:base.nutrition||{Calories:'—',Sugar:'—',Protein:'—',Fiber:'—'}};const local=JSON.parse(localStorage.getItem('productiqCatalog')||'{}');local[currentCode]=updated;localStorage.setItem('productiqCatalog',JSON.stringify(local));catalog[currentCode]=updated;renderProduct(currentCode,updated)}document.querySelector('#ocrSaveButton').textContent='Saved locally'});
document.querySelector('#exportCatalog').addEventListener('click',()=>{const saved=JSON.parse(localStorage.getItem('productiqCatalog')||'{}');const records=Object.entries(saved).map(([barcode,product])=>({barcode,...product}));const blob=new Blob([JSON.stringify(records,null,2)],{type:'application/json'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='productiq-catalog.json';link.click();URL.revokeObjectURL(link.href)});
document.querySelector('#importCatalog').addEventListener('click',()=>document.querySelector('#catalogInput').click());
document.querySelector('#catalogInput').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{const parsed=JSON.parse(await file.text());const imported=Array.isArray(parsed)?Object.fromEntries(parsed.map(record=>[record.barcode,record])):parsed;if(!imported||typeof imported!=='object')throw new Error('Invalid catalog');catalog={...catalog,...imported};localStorage.setItem('productiqCatalog',JSON.stringify({...JSON.parse(localStorage.getItem('productiqCatalog')||'{}'),...imported}));status.textContent='Catalog imported'}catch(error){status.textContent='Invalid catalog JSON'}finally{event.target.value=''}});
window.addEventListener('beforeunload',()=>stopCamera(false));
