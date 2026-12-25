const screens={scanner:document.querySelector('#scannerScreen'),loading:document.querySelector('#loadingScreen'),result:document.querySelector('#resultScreen')};
const video=document.querySelector('#camera');
const status=document.querySelector('#cameraStatus');
const fallback=document.querySelector('#cameraFallback');
const fileInput=document.querySelector('#fileInput');
let stream=null,frameRequest=null,detecting=false,flashEnabled=false;

let catalog={
  '8901058897825':{name:'Kellogg\'s Corn Flakes',brand:'Kellogg\'s',category:'Breakfast cereal',quantity:'475 g',expiry:'Check the printed best-before date',suitability:['Suitable for adults and children over 3','Contains gluten'],allergens:['Contains wheat/gluten','May contain milk'],benefits:['Fortified with vitamins','Low in fat'],risks:['Moderate added sugar','Not suitable for gluten sensitivity'],ingredients:['Milled corn','Sugar','Malt extract','Salt','Vitamins and minerals'],nutrition:{Calories:'357 kcal',Sugar:'8 g',Protein:'7 g',Fiber:'3 g'}},
  '8901491101726':{name:'Parle-G Original Glucose Biscuits',brand:'Parle',category:'Packaged biscuit',quantity:'800 g',expiry:'Check the printed best-before date',suitability:['Suitable for vegetarians','Not ideal for severe gluten allergy'],allergens:['Contains wheat/gluten','May contain milk and soy'],benefits:['Convenient energy source','Low in fat compared with some biscuits'],risks:['High refined carbohydrate','Contains added sugar'],ingredients:['Wheat flour','Sugar','Palm oil','Invert syrup','Leavening agents','Salt','Milk solids'],nutrition:{Calories:'450 kcal',Sugar:'24 g',Protein:'7 g',Fiber:'2 g'}}
};
try{const saved=JSON.parse(localStorage.getItem('productiqCatalog')||'{}');catalog={...catalog,...saved}}catch(error){console.debug(error)}

function show(name){Object.values(screens).forEach(screen=>screen.classList.remove('active'));screens[name].classList.add('active');window.scrollTo(0,0)}

async function startCamera(){
  if(!navigator.mediaDevices?.getUserMedia||!('BarcodeDetector' in window)){status.textContent='Barcode camera is unavailable; use the photo or enter the number';return false}
  stopCamera(false);
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30,max:60},advanced:[{focusMode:'continuous'}]}}).catch(()=>navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}}));
    video.srcObject=stream;fallback.style.display='none';video.style.display='block';await video.play();status.textContent='Hold barcode flat; fill most of the white frame';detecting=true;detectBarcodes();return true
  }catch(error){fallback.style.display='grid';video.style.display='none';status.textContent=error.name==='NotAllowedError'?'Camera permission denied':'Camera unavailable'}return false
}

function stopCamera(resetStatus=true){detecting=false;if(frameRequest)cancelAnimationFrame(frameRequest);frameRequest=null;if(stream){stream.getTracks().forEach(track=>track.stop())}stream=null;video.pause();video.srcObject=null;video.style.display='none';fallback.style.display='grid';if(resetStatus)status.textContent='Camera ready'}

async function detectBarcodes(){
  if(detecting&&!('BarcodeDetector' in window)){status.textContent='BarcodeDetector unavailable';return}
  const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128']});
  const scan=async()=>{
    if(!detecting||video.readyState<2){frameRequest=requestAnimationFrame(scan);return}
    try{
      const detected=await detector.detect(video);
      if(detected.length){const code=detected[0].rawValue.replace(/[^0-9A-Za-z]/g,'');if(/^\d{8,14}$/.test(code)){handleBarcode(code);return}}
    }catch(error){console.debug(error)}
    frameRequest=requestAnimationFrame(scan)
  };frameRequest=requestAnimationFrame(scan)
}

function handleBarcode(code){stopCamera(false);document.querySelector('#loadingCode').textContent=code;show('loading');setTimeout(()=>showProduct(code),650)}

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
  show('result');document.querySelector('#recordForm').hidden=true;document.querySelector('#productNumber').textContent=product.category==='Unknown product'?'?':'01';document.querySelector('#productCategory').textContent=product.category.toUpperName();document.querySelector('#productName').textContent=product.name;document.querySelector('#productMeta').textContent=`${product.brand} • ${product.quantity||'Barcode'} • ${code}`;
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
document.querySelector('#fileInput').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{const bitmap=await createImageBitmap(file);const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128']});const found=await detector.detect(bitmap);const code=found[0]?.rawValue;if(code)handleBarcode(code.replace(/[^0-9A-Za-z]/g,''));else status.textContent='No barcode found'}catch(error){status.textContent='Could not read this image'}finally{fileInput.value=''}});
document.querySelectorAll('[data-code]').forEach(button=>button.addEventListener('click',()=>handleBarcode(button.dataset.code)));
document.querySelectorAll('.tab').forEach(tab=>tab.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.tab-panel').forEach(x=>x.classList.remove('active'));tab.classList.add('active');document.querySelector('#'+tab.dataset.tab).classList.add('active')}));
document.querySelector('#backButton').addEventListener('click',()=>show('scanner'));document.querySelector('#closeButton').addEventListener('click',()=>{stopCamera();show('scanner')});document.querySelector('#historyButton').addEventListener('click',()=>show('scanner'));
document.querySelector('#manualForm').addEventListener('submit',(event)=>{event.preventDefault();const code=document.querySelector('#manualCode').value.trim();if(/^\d{8,14}$/.test(code)){handleBarcode(code)}});
document.querySelector('#recordForm').addEventListener('submit',(event)=>{event.preventDefault();const code=event.currentTarget.dataset.code;const ingredients=document.querySelector('#recordIngredients').value.split(',').map(x=>x.trim()).filter(Boolean);const allergens=document.querySelector('#recordAllergens').value.split(',').map(x=>x.trim()).filter(Boolean);const name=document.querySelector('#recordName').value.trim();if(!code||!name)return;const product={name,brand:document.querySelector('#recordBrand').value.trim()||'Local record',category:'Locally verified record',quantity:'',expiry:'Check the printed package date',suitability:['Suitability depends on the printed label'],allergens:allergens.length?allergens.map(x=>'Contains '+x):['No allergen entry provided'],benefits:['Benefits not entered'],risks:['Verify benefits and expiry against the package'],ingredients:ingredients.length?ingredients:['Ingredients not entered'],nutrition:{Calories:'—',Sugar:'—',Protein:'—',Fiber:'—'}};const saved=JSON.parse(localStorage.getItem('productiqCatalog')||'{}');saved[code]=product;localStorage.setItem('productiqCatalog',JSON.stringify(saved));catalog[code]=product;event.currentTarget.reset();renderProduct(code,product)});
window.addEventListener('beforeunload',()=>stopCamera(false));
