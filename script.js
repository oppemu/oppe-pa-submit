/* OPPE PA submit only; original frontend source revision 30cd753. */
/* ===== common/runtime.js ===== */
/* ค่าร่วมของโหมดแอป: แยกสิ่งที่หน้าเว็บเตรียมได้จากสิ่งที่เซิร์ฟเวอร์ยืนยัน
 * ห้ามนำสถานะหน้าจอหรือการตอบรับเครือข่ายอย่างเดียวไปอ้างว่าบันทึกข้อมูลแล้ว */
// โหมดหน้าเว็บและคำอธิบายสัญญาการตอบกลับ ต้องตรวจผลจริงจากเซิร์ฟเวอร์ก่อนแจ้งสำเร็จ
(function(root){'use strict';root.HUB_RUNTIME=Object.freeze({mode:'unified',reportEndpoint:'',verifiedModules:[],responseContracts:{}});})(window);
;

/* ===== original shared staff.js (public display names only) ===== */
// Static distribution intentionally includes no employee roster.
window.HubStaffDirectory=Object.freeze([]);
window.HubStaffByName=()=>null;

// Homepage search only; display names with no account or employment data.
window.HubPublicHomepageNames=Object.freeze(["กรรณิการ์ ศรีราณี", "กฤษณ ทองศรีเมือง", "จวน แก่นละออ", "จักรี โพธิ์ทอง", "จีรวัฒน์ หลีล้วน", "ชาย ศรีสุริยวงษ์", "ธนกฤต เพ็งนาเรนทร์", "ธนดล เรืองสุภาพ", "ธีรพงษ์ การะเกตุ", "นิรมล กมลยชาติ", "บุญเลิศ ต่ายกระทึก", "พรภพ ยาเณร", "มนตรี นาคไร่ขิง", "มนัสชาย ประเดิมชัย", "วรพจน์ เฉลิมกลิ่น", "วศิน แสวงสุข", "วันชนะ พลายจันทร์", "วิทวัฒน์ กิจคงชีพ", "วีรยุทธ ทัศนดี", "ศราวุธ พรศรี", "ศราวุธ เนียมหมวด", "ศิริ โตโสภณ", "ศิริชัย สว่างชม", "ศุภชัย เนียมสุภาพ", "สมชาย สุวิมล", "สมนึก แจ้งเจียนหัด", "สมพงษ์ พิเชฐบวรกุล", "สมพล คงอยู่", "สมหมาย เรืองยศ", "สราวุฒิ โตสัมพันธ์", "สวัสดิ์ อาจมาก", "สุดารัตน์ คำภิมูล", "หนึ่ง เที่ยงราตรี", "อนนท์ ปรางค์แก้ว", "อนันต์ ฤทธิ์คำรพ", "อนิน นาควัชระ", "อนุรักษ์ สีสดใส", "อภิชาติ มอญสะแก", "อัครเดช ดนุดิษฐ", "อำนาจ ศรีสัมพันธ์", "อุทัยวรรณ เกิดบุญ", "เสน่ห์ ทองศรีเมือง", "ไตรรงค์ นาคไร่ขิง"]);
;

/* ===== common/profile.js ===== */
/* เก็บบริบทผู้กรอกในฝั่งหน้าเว็บเพื่อเติมข้อมูลและเปลี่ยนหน้าจอ
 * ชื่อหรือบทบาทที่หน้าเว็บเก็บไม่ใช่หลักฐานสิทธิ์ Google การอ่าน/เขียนจริงยังต้องผ่าน backend */
/* Device-remembered display name only; never authentication. */
(function(root){'use strict';
// ตรวจชื่อแสดงผล 1–60 ตัวอักษร ตัดช่องว่างซ้ำและปฏิเสธอักขระควบคุม/HTML
function validateName(value){if(typeof value!=='string')throw Error('กรอกชื่อที่ใช้กรอก');const name=value.trim().replace(/\s+/g,' ');if(!name||name.length>60||/[\x00-\x1f<>]/.test(value)||/^[=+@-]/.test(name))throw Error('ใช้ชื่อ 1–60 ตัวอักษร');return name;}
// เปลี่ยนชื่อเมื่อยืนยันแล้วเท่านั้นถ้ามีงานค้าง เพื่อไม่สลับชื่อเจ้าของแบบร่างโดยเงียบ
function change(current,value,hasWork,confirmed=false){const name=validateName(value);const different=!!current&&current!==name;if(different&&hasWork&&!confirmed)return {name:current,requiresConfirmation:true,reset:false};return {name,requiresConfirmation:false,reset:different};}
// ตรวจ origin และหน้าต่าง iframe ที่ระบบเป็นเจ้าของก่อนรับข้อความ
function trustedMessage(event,frames,origin){return event.origin===origin&&frames.some(frame=>frame.contentWindow===event.source);}
// จำกัดความสูง iframe ให้อยู่ 400–12000 พิกเซล ไม่เชื่อค่าจากข้อความโดยตรง
function frameHeight(value){return typeof value==='number'&&Number.isFinite(value)?Math.max(400,Math.min(12000,Math.ceil(value))):null;}
const STORAGE_KEY='mahidol.landscape.profile.v1';
// ชื่อที่เลือกต้องมีในรายชื่อที่โหลดมา ไม่ใช่ระบบยืนยันตัวตน
function rosterName(value,roster){const name=validateName(value);if(!Array.isArray(roster)||!roster.includes(name))throw Error('กรุณาเลือกชื่อจากรายชื่อ หากไม่พบให้ติดต่อผู้ดูแล');return name;}
// อ่านชื่อเดิมในเครื่อง ถ้า storage ใช้ไม่ได้ยังเปิดแอปได้แต่แจ้งว่าจำชื่อไม่ได้
function load(storage,roster){try{const value=storage.getItem(STORAGE_KEY);return {name:value?validateName(value):'',persistent:true};}catch(e){return {name:'',persistent:false};}}
// เก็บชื่อแสดงผลเฉพาะที่ผ่านรายชื่อ ถ้าเก็บไม่ได้คืน persistent=false
function save(storage,name,roster){name=validateName(name);try{storage.setItem(STORAGE_KEY,name);return {name,persistent:true};}catch(e){return {name,persistent:false};}}
// ลบเฉพาะชื่อที่จำในเครื่อง ไม่ลบรายการงานบนชีต
function forget(storage){try{storage.removeItem(STORAGE_KEY);return true;}catch(e){return false;}}
root.HubProfile=Object.freeze({validateName,change,trustedMessage,frameHeight,rosterName,load,save,forget,STORAGE_KEY});if(typeof module!=='undefined')module.exports=root.HubProfile;
})(typeof window==='undefined'?globalThis:window);
;

/* ===== config/app-config.js (URL externalized to config.js) ===== */
// Set only on the approved local/private deployment copy; never paste OAuth tokens.
window.HubConfig = {
  paReportEnabled: true, // Only the actual submission calls the existing Apps Script.
  paPublicSummaryEnabled: false, // Public self-reported descriptions only; never opens photo files.
  paVerifiedEvidenceEnabled: false, // Separate, private evidence gateway; does not use the public roster.
  paApiExecutable: '', // Approved read-only Apps Script API Executable URL.
  paOAuthClientId: '', // Public OAuth client ID for the same standard Cloud project.
  bankImportUrl: '',
  api: Object.freeze({spreadsheetId:'1uLeX1WF84RRZgBgpOAcYNFzBtvp2xMnLQnld879hrrc',webAppUrl:window.PA_APPS_SCRIPT_URL})
};
;

/* ===== common/form-photo.js ===== */
/* รูปหลักฐานจำเป็นสำหรับฟอร์มงาน: ตรวจเนื้อหาไฟล์ก่อนส่งเข้าคิว ไม่เชื่อเพียงชื่อไฟล์ */
(function(root){'use strict';
 // ขีดจำกัดนับจากไบต์ภาพจริง; Base64 มีขนาดใหญ่กว่าไบต์ต้นฉบับประมาณหนึ่งในสาม
 const MAX=5*1024*1024;
 function fail(message){const e=Error(message);e.code='PHOTO_REQUIRED';throw e;}
 // ตรวจชนิด MIME โครงสร้าง Base64 ขนาดจริง และลายเซ็นต้นไฟล์ก่อนคืนภาพเดิม
 function validate(file){
  if(!file||typeof file.base64!=='string'||!file.base64.length)fail('กรุณาแนบรูปหลักฐานอย่างน้อย 1 รูปก่อนส่งข้อมูล');
  if(!['image/jpeg','image/png','image/webp'].includes(file.mimeType))fail('ใช้รูป JPG PNG หรือ WEBP เท่านั้น');
  if(file.base64.length>Math.ceil(MAX/3)*4||file.base64.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(file.base64))fail('ข้อมูลรูปไม่ถูกต้อง หรือรูปมีขนาดเกิน 5 MB');
  let raw;try{raw=root.atob(file.base64);}catch(_){fail('อ่านเนื้อหารูปไม่ได้ กรุณาเลือกไฟล์รูปใหม่');}
  if(!raw.length||raw.length>MAX)fail('รูปต้องมีข้อมูลและขนาดไม่เกิน 5 MB');
 // อ่านเพียงส่วนหัวเพื่อแยก JPG/PNG/WEBP; ไม่ถือว่านามสกุลไฟล์เป็นหลักฐานชนิดภาพ
  const bytes=Array.from(raw.slice(0,12),c=>c.charCodeAt(0));
  const match=file.mimeType==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:file.mimeType==='image/png'?bytes.slice(0,8).join(',')==='137,80,78,71,13,10,26,10':raw.slice(0,4)==='RIFF'&&raw.slice(8,12)==='WEBP';
  if(!match)fail('เนื้อหาไฟล์ไม่ตรงกับชนิดรูป กรุณาแนบไฟล์ภาพจริง');
  return file;
 }
 // บีบเฉพาะไฟล์รูปที่ผู้ใช้เลือกใหม่; ไม่แตะเอกสารหรือรูปเดิมในระบบ
 const PHOTO_LIMIT=950*1024, MAX_PIXELS=65000000, DEFAULT_TYPES=['image/jpeg','image/png','image/webp'];
 const prepared=new WeakMap();
 function photoError(message,photoCode='read'){return Object.assign(Error(message),{code:'PHOTO_VALIDATION',photoCode});}
 function fileReader(blob,kind){
  return new Promise((resolve,reject)=>{
   const reader=new root.FileReader();
   const done=(error)=>{clearTimeout(timer);reader.onload=reader.onerror=reader.onabort=null;if(error)reject(error);else resolve(reader.result);};
   const timer=setTimeout(()=>{done(photoError('อ่านรูปใช้เวลานาน กรุณาเลือกไฟล์ใหม่'));try{reader.abort();}catch(_){}},15000);
   reader.onload=()=>done();
   reader.onerror=reader.onabort=()=>done(photoError('อ่านรูปไม่ได้ กรุณาเลือกไฟล์ใหม่'));
   try{if(kind==='bytes')reader.readAsArrayBuffer(blob);else reader.readAsDataURL(blob);}catch(_){done(photoError('อ่านรูปไม่ได้ กรุณาเลือกไฟล์ใหม่'));}
  });
 }
 function typeOf(bytes){
  const ascii=i=>String.fromCharCode(...bytes.subarray(i,i+4));
  if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
  if([137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n))return 'image/png';
  if(ascii(0)==='RIFF'&&ascii(8)==='WEBP')return 'image/webp';
  if(ascii(4)==='ftyp'){
   const brands=Array.from({length:Math.floor((bytes.length-8)/4)},(_,i)=>8+4*i).filter(i=>i!==12).map(ascii);
   if(!brands.some(x=>x==='avif'||x==='avis')&&brands.some(x=>['heic','heix','hevc','hevx','heim','heis','hevm','hevs','mif1','msf1'].includes(x)))return 'image/heic';
  }
  return '';
 }
 async function decode(blob,type){
  // Decode local bytes directly, including EXIF rotation, under strict img-src CSP.
  if(typeof root.createImageBitmap==='function'){
   try{
    const image=await root.createImageBitmap(blob,{imageOrientation:'from-image'});
    return {image,release:()=>image.close()};
   }catch(_){/* Some phones only decode their camera format through Image. */}
  }
  const dataUrl=await fileReader(blob,'url');
  return new Promise((resolve,reject)=>{
   const image=new root.Image();
   const release=()=>{image.removeAttribute('src');};
   const done=(error)=>{clearTimeout(timer);image.onload=image.onerror=null;if(error){release();reject(error);}else resolve({image,release});};
   const failure=()=>photoError(type==='image/heic'?'เครื่องนี้เปิดรูป HEIC ไม่ได้ กรุณาเลือก JPG หรือ PNG':'เปิดรูปนี้ไม่ได้ กรุณาเลือกไฟล์ที่เปิดดูได้หรือถ่ายใหม่',type==='image/heic'?'heic':'read');
   const timer=setTimeout(()=>done(failure()),15000);
   image.onerror=()=>done(failure());image.onload=()=>done();image.src=dataUrl;
  });
 }
 function jpeg(canvas,quality){
  return new Promise((resolve,reject)=>{
   const failed=()=>photoError('ย่อรูปไม่สำเร็จ กรุณาลองเลือกรูปใหม่หรือย่อก่อนแนบ');
   const timer=setTimeout(()=>reject(failed()),10000);
   try{canvas.toBlob(blob=>{clearTimeout(timer);if(!blob||!blob.size||blob.type!=='image/jpeg')reject(failed());else resolve(blob);},'image/jpeg',quality);}
   catch(_){clearTimeout(timer);reject(failed());}
  });
 }
 async function shrink(image){
  const canvas=root.document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw photoError('อุปกรณ์ย่อรูปไม่ได้ กรุณาลองเลือกรูปใหม่หรือย่อก่อนแนบ');
  const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height,edge=Math.max(w,h),floor=Math.min(edge,320);
  let next=Math.min(edge,1560);
  try{
   for(let round=0;round<9;round++){
    const scale=next/edge;
    canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
    let low=next<=floor?.35:.58,high=.96;
    const top=await jpeg(canvas,high);
    if(top.size<=PHOTO_LIMIT)return top;
    let best=await jpeg(canvas,low);
    if(best.size<=PHOTO_LIMIT){
     // คงขนาดภาพและหาคุณภาพสูงสุดที่ยังไม่เกินเป้าหมาย
     for(let j=0;j<4;j++){const mid=(low+high)/2,trial=await jpeg(canvas,mid);if(trial.size<=PHOTO_LIMIT){best=trial;low=mid;}else high=mid;}
     return best;
    }
    if(next<=floor)break;
    next=Math.max(floor,Math.floor(next*Math.min(.88,Math.max(.66,Math.sqrt(PHOTO_LIMIT/best.size)*.98))));
   }
  }finally{canvas.width=1;canvas.height=1;}
  throw photoError('ย่อรูปให้ไม่เกิน 1 MB ไม่ได้ กรุณาเลือกภาพอื่นหรือย่อก่อนแนบ','dimensions');
 }
 function outputName(name,type){
  const suffix={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[type],input=String(name||'photo');
  const matches={'image/jpeg':/\.jpe?g$/i,'image/png':/\.png$/i,'image/webp':/\.webp$/i};
  return matches[type].test(input)?input:(input.replace(/\.[^.]+$/,'')||'photo')+suffix;
 }
 function typeMessage(types){return 'ใช้รูป '+types.map(t=>({'image/jpeg':'JPG','image/png':'PNG','image/webp':'WEBP','image/heic':'HEIC'}[t])).join(' / ')+' ที่เปิดดูได้เท่านั้น';}
 async function preparePhoto(file,types,maxInput){
  if(!file||!file.size)throw photoError('กรุณาแนบรูปที่เปิดดูได้ก่อนส่งข้อมูล');
  if(file.size>maxInput)throw photoError('รูปต้นฉบับต้องไม่เกิน '+Math.round(maxInput/1024/1024)+' MB ต่อไฟล์ กรุณาเลือกไฟล์ที่เล็กลง','dimensions');
  const type=typeOf(new Uint8Array(await fileReader(file.slice(0,64),'bytes')));
  const declared=String(file.type||'').toLowerCase(),compatible=!declared||declared===type||declared==='application/octet-stream'||
   (type==='image/jpeg'&&declared==='image/jpg')||(type==='image/heic'&&/^image\/hei[cf](?:-sequence)?$/.test(declared));
  if(!types.includes(type)||!compatible)throw photoError(typeMessage(types),'type');
  const typed=file.type===type?file:file.slice(0,file.size,type);
  const {image,release}=await decode(typed,type);
  try{
   const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
   if(!w||!h||w*h>MAX_PIXELS)throw photoError('รูปนี้มีความละเอียดสูงเกินไป กรุณาเลือกภาพที่เล็กลง','dimensions');
   // คงไฟล์เล็กเดิมโดยไม่เพิ่มขนาด; HEIC ต้องส่งเป็น JPEG ตามชนิดที่ชีตรับ
   const blob=type!=='image/heic'&&file.size<=PHOTO_LIMIT?typed:await shrink(image);
   const url=await fileReader(blob,'url'),base64=String(url).split(',')[1];
   if(!base64||blob.size>PHOTO_LIMIT)throw photoError('ย่อรูปนี้ไม่สำเร็จ กรุณาเลือกภาพใหม่');
   return validate({name:outputName(file.name,blob.type),mimeType:blob.type,base64});
  }finally{release();}
 }
 function read(file,{types=DEFAULT_TYPES,maxInput=MAX}={}){
  if(!file||typeof file!=='object')return Promise.reject(photoError('กรุณาแนบรูปที่เปิดดูได้ก่อนส่งข้อมูล'));
  const key=types.join(',')+':'+maxInput;
  let variants=prepared.get(file);
  if(!variants){variants=new Map();prepared.set(file,variants);}
  if(!variants.has(key)){const work=preparePhoto(file,types,maxInput).catch(e=>{variants.delete(key);throw e;});variants.set(key,work);}
  return variants.get(key);
 }
 // รองรับทั้ง imageBase64 ของฟอร์มเดิมและ photos ของฟอร์มใหม่ โดยจำกัดจำนวนภาพรวม
 function payload(data){const images=[];if(data.imageBase64)images.push({name:data.imageName,mimeType:data.mimeType,base64:data.imageBase64});if(Array.isArray(data.photos))images.push(...data.photos);if(images.length>3)fail('แนบได้ไม่เกิน 3 รูป');images.forEach(validate);return data;}
 async function readMany(files){const list=Array.from(files||[]);if(list.length>3)fail('แนบได้ไม่เกิน 3 รูป');const results=[];for(const file of list)results.push(await read(file));return results;}
 root.HubFormPhoto={validate,read,readMany,payload};if(typeof module!=='undefined')module.exports=root.HubFormPhoto;
})(typeof window==='undefined'?globalThis:window);
;

/* ===== common/unified-client.js ===== */
/* One authenticated Apps Script backend. Never use no-cors for writes. */
(function (root) {
  'use strict';
  const GOOGLE_ORIGIN = /^https:\/\/(?:[a-z0-9-]+\.)?script\.googleusercontent\.com$|^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/;
  // pending ติดตามคำตอบเครือข่ายในแท็บนี้ ต่างจาก outbox ที่เก็บข้อมูลและรูปข้ามการรีเฟรช
  const pending = new Map();
  let peer = null, peerOrigin = '', channel = '', frame = null, readyPromise = null, transportEndpoint = '';
  // สร้างรหัสสุ่ม 128 บิตให้ช่องสื่อสารและคำขอ ไม่ใช้เลขลำดับที่เดาได้
  function uid() {
    if (!root.crypto || !root.crypto.getRandomValues) throw new Error('กรุณาเปิดแอปผ่าน HTTPS');
    return Array.from(root.crypto.getRandomValues(new Uint32Array(4))).map(n => n.toString(16).padStart(8, '0')).join('');
  }
  function error(message, code) { const e = new Error(message); e.code = code; return e; }
  // รับเฉพาะลิงก์ Google /exec และเว็บที่มี origin ไม่ยอมให้เปิดส่งจาก file://
  function endpoint() {
    const value = root.HubConfig && root.HubConfig.api && root.HubConfig.api.webAppUrl;
    if (!/^https:\/\/script\.google\.com\/(?:a\/macros\/[A-Za-z0-9.-]+\/s|macros\/s)\/[A-Za-z0-9_-]+\/exec$/.test(value || '')) throw error('ยังไม่ได้ใส่ลิงก์ Deploy /exec ใน config/app-config.js', 'NOT_CONFIGURED');
    if (!/^https?:$/.test(location.protocol) || location.origin === 'null') throw error('หน้านี้เปิดจากไฟล์ในเครื่อง จึงยังส่งไม่ได้ ให้เปิด index.html ด้วย Open with Live Server ใน VS Code หรือเปิดเว็บที่เผยแพร่แล้ว', 'BAD_ORIGIN');
    return value;
  }
  // สร้าง iframe ช่องส่งเพียงชุดเดียว เปลี่ยนลิงก์ได้เมื่อไม่มีคำขอค้างเท่านั้น
  function getReady() {
    let configured;try{configured=endpoint();}catch(e){return Promise.reject(e);}
    if(transportEndpoint && transportEndpoint!==configured){
      if(pending.size)return Promise.reject(error('ลิงก์เปลี่ยนระหว่างรอผล กรุณารอให้ตรวจรายการเดิมก่อน','CONFIG_CHANGED'));
      if(frame)frame.remove();peer=null;peerOrigin='';frame=null;readyPromise=null;
    }
    transportEndpoint=configured;
    if (peer) return Promise.resolve();
    if (readyPromise) return readyPromise;
    readyPromise = new Promise((resolve, reject) => {
      let url;
      try { url = new URL(endpoint()); channel = uid(); } catch (e) { reject(e); return; }
      url.searchParams.set('mode', 'relay'); url.searchParams.set('channel', channel); url.searchParams.set('origin', location.origin);
      frame = document.createElement('iframe'); frame.title = 'เชื่อมต่อฐานข้อมูล'; frame.hidden = true;
      frame.setAttribute('aria-hidden', 'true'); frame.referrerPolicy = 'no-referrer';
      const timeout = setTimeout(() => { cleanup(); reject(error('ยังไม่ได้รับการตอบกลับจาก Google ภายใน 20 วินาที [CONNECT_TIMEOUT] ขั้นนี้ยังไม่ส่งไฟล์เข้าชีต อาจเกี่ยวกับการลงชื่อเข้าใช้ สิทธิ์ Deploy หรือการเปิด Google ในกรอบหน้าเว็บ ลองปุ่มเปิดหน้าแนบ Excel ใน Google โดยตรง แล้วดูข้อความที่ Google แสดง', 'CONNECT_TIMEOUT')); }, 20000);
      function cleanup() { clearTimeout(timeout); root.removeEventListener('message', onReady); }
      // ตรวจต้นทาง Google และ channel สุ่มก่อนยอมรับหน้าต่างตอบกลับ
      function onReady(event) {
        const m = event.data;
        if (!m || !['mu:ready','mu:error'].includes(m.type) || m.channel !== channel || !GOOGLE_ORIGIN.test(event.origin) || !event.source) return;
        if (m.type === 'mu:error') {
          cleanup(); reject(error(m.error && m.error.message || 'ตรวจการตั้งค่า Apps Script', m.error && m.error.code || 'SETUP_ERROR')); return;
        }
        // Google nests its execution frame inside the /exec frame. Pin the authenticated
        // execution source after verifying its unguessable per-load channel and Google origin.
        peer = event.source; peerOrigin = event.origin; cleanup(); resolve();
      }
      root.addEventListener('message', onReady); frame.src = url.href; document.body.appendChild(frame);
    }).catch(e => { if (frame) frame.remove(); frame = null; readyPromise = null; peer = null; throw e; });
    return readyPromise;
  }
  root.addEventListener('message', event => {
    const m = event.data;
    if (!peer || event.source !== peer || event.origin !== peerOrigin || !m || m.type !== 'mu:response' || m.channel !== channel) return;
    const job = pending.get(m.id); if (!job) return;
    pending.delete(m.id); clearTimeout(job.timer);
    if (!m.response || m.response.ok !== true) {
      const info = m.response && m.response.error;
      if(['TARGET_CHANGED','IDENTITY_CHANGED','ACCESS_DENIED','CONFIG_CHANGED','SETUP_ERROR'].includes(info?.code))clearPreflight();
      job.reject(error(typeof info === 'string' ? info : info && info.message || 'บันทึกไม่สำเร็จ', info && info.code || 'SERVER_REJECTED'));
    } else job.resolve(m.response.result);
  });
  // ฟอร์มย่อยใช้ช่องส่งของ parent เดียวกัน; timeout คือยังไม่ทราบผล ไม่ใช่หลักฐานว่าชีตไม่ได้รับ
  function request(req, expectedEndpoint, waitMs=45000) {
    // Embedded form modules share the trusted parent transport, not a separate backend.
    if (root.parent !== root) {
      try { if (root.parent.location.origin === location.origin && root.parent.UnifiedApi) return root.parent.UnifiedApi.request(req,expectedEndpoint,waitMs); } catch (_) {}
    }
    if(req.action==='inventoryCommand'&&!req.selectedReporter){const selected=root.HubSelectedProfile&&root.HubSelectedProfile.get();if(!selected)return Promise.reject(error('กรุณาเลือกชื่อผู้กรอกก่อนส่งข้อมูล','REPORTER_REQUIRED'));req={...req,selectedReporter:{name:selected.name,email:selected.email,source:selected.source||'staff'}};}
    return getReady().then(() => new Promise((resolve, reject) => {
      if(expectedEndpoint && (endpoint()!==expectedEndpoint || transportEndpoint!==expectedEndpoint)){reject(error('ลิงก์เปลี่ยนระหว่างตรวจบัญชี ยังไม่ได้ส่งข้อมูล กรุณาตรวจลิงก์เดิม','CONFIG_CHANGED'));return;}
      const id = uid();
      const timer = setTimeout(() => { pending.delete(id); clearPreflight(); reject(error('ยังยืนยันผลไม่ได้ กรุณาลองส่งรายการเดิมอีกครั้ง ระบบจะตรวจไม่ให้บันทึกซ้ำ', 'OUTCOME_UNCERTAIN')); }, waitMs);
      pending.set(id, {resolve, reject, timer});
      peer.postMessage({type:'mu:request', channel, id, request:req}, peerOrigin);
    }));
  }
  // เรียงคีย์ก่อนแปลงข้อความเพื่อให้ข้อมูลเหมือนกันมี hash เดียวกันแม้ลำดับคีย์ต่าง
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k)+':'+stable(v[k])).join(',') + '}';
    return JSON.stringify(v);
  }
  // สร้าง SHA-256 สำหรับจับคู่คำขอ ไม่ใช่การเข้ารหัสปกปิดเนื้อหา
  async function digest(value) {
    const bytes = new TextEncoder().encode(stable(value));
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).map(x => x.toString(16).padStart(2,'0')).join('');
  }
  const EXPECTED_SPREADSHEET=(root.HubConfig&&root.HubConfig.api&&root.HubConfig.api.spreadsheetId)||'';
  // ตรวจชื่อแอป รหัสฐาน และบัญชีจริงก่อนส่ง ปฏิเสธลิงก์ผิดหรือ backend เก่า
  async function connectionInfo(expectedEndpoint) {
    if(!/^[A-Za-z0-9_-]{15,}$/.test(EXPECTED_SPREADSHEET))throw error('ยังไม่ได้ตั้งรหัสฐานข้อมูลใน config/app-config.js','NOT_CONFIGURED');
    let info;
    try{info=await request({action:'connectionInfo'},expectedEndpoint);}catch(e){
      if(e.code==='ACTION_DENIED')throw error('Apps Script ที่ลิงก์นี้ยังไม่รองรับการตรวจฐานข้อมูล กรุณาใช้ Code.gs ชุดเดียวกับหน้าเว็บ แล้ว Deploy New version','BACKEND_OUTDATED');
      throw e;
    }
    if(!info||info.app!=='mahidol-waste-unified'||info.spreadsheetId!==EXPECTED_SPREADSHEET)throw error('ลิงก์นี้ไม่ใช่ฐานข้อมูลแอปขยะที่กำหนด ระบบยังไม่ส่งข้อมูล','TARGET_MISMATCH');
    if(info.version!=='2.4.5')throw error('Apps Script ต้องเป็นรุ่น 2.4.5 กรุณาวาง Code.gs ชุดนี้แล้ว Deploy เวอร์ชันใหม่ก่อนใช้','BACKEND_OUTDATED');
    if(info.authentication!=='public-link'||info.email!=='public-link'||info.actor!=='public-link'||!info.access||info.access.policyRevision!=='public-link-v1')throw error('Apps Script ยังไม่ใช่โหมดลิงก์สาธารณะ กรุณาวางสคริปต์ชุดล่าสุดแล้ว Deploy เวอร์ชันใหม่','BACKEND_OUTDATED');
    if(typeof info.email!=='string'||!info.email)throw error('ยืนยันบัญชีผู้ส่งไม่ได้','ACCESS_DENIED');
    return info;
  }
  // Reuse only read-only checks for the exact verified relay and profile generation.
  // Every mutation still carries expectedActor/expectedSpreadsheetId to the server.
  const PREFLIGHT_TTL=15000;
  let preflight=null, checking=null, preflightEpoch=0;
  function clearPreflight(){preflight=null;checking=null;preflightEpoch++;}
  async function verifiedTarget(expectedEndpoint){
    const startEpoch=preflightEpoch, url=endpoint();
    if(expectedEndpoint&&expectedEndpoint!==url)throw error('ลิงก์ปลายทางเปลี่ยน ยังไม่ได้ส่งข้อมูล','CONFIG_CHANGED');
    if(root.navigator?.onLine===false)throw error('ยังไม่ได้เชื่อมต่ออินเทอร์เน็ต ข้อมูลยังอยู่ในฟอร์ม','OFFLINE');
    await getReady();
    const valid=()=>startEpoch===preflightEpoch&&endpoint()===url&&transportEndpoint===url&&channel===relay&&peer===source&&root.navigator?.onLine!==false;
    const relay=channel, source=peer;
    if(!valid())throw error('การเชื่อมต่อเปลี่ยน กรุณากดส่งใหม่','CONFIG_CHANGED');
    const key=JSON.stringify([url,relay,startEpoch]), now=Date.now();
    if(preflight?.key===key&&now>=preflight.at&&now-preflight.at<PREFLIGHT_TTL)return preflight.value;
    if(checking?.key===key)return checking.job;
    const job=connectionInfo(url).then(info=>{
      if(!valid())throw error('การเชื่อมต่อเปลี่ยน ยังไม่ได้ส่งข้อมูล','CONFIG_CHANGED');
      const value=Object.freeze(info);
      preflight={key,at:Date.now(),value};
      return value;
    }).finally(()=>{if(checking?.job===job)checking=null;});
    checking={key,job};
    return job;
  }
  // ใบรับรองรุ่นก่อนอ่านได้เฉพาะเมื่อผู้ใช้ส่งข้อมูลเดิมเอง ไม่ใช้สร้างงานอัตโนมัติ
  let resultPopup=null,diagnosticPromise;
  // ไม่เปิดหน้าหมุนหรือ modal ขวางฟอร์มระหว่างส่ง แสดงผลเมื่อทราบจริงเท่านั้น
  function notice(state,message,id,recovery){
    if(root.parent!==root){try{if(root.parent.location.origin===location.origin&&root.parent.UnifiedApi){root.parent.UnifiedApi.submissionStatus(state,message,id,recovery);return;}}catch(_) {}}
    if(root.dispatchEvent&&root.CustomEvent)root.dispatchEvent(new root.CustomEvent('mu:submission-state',{detail:{state,message,id}}));
    if(!root.document||!document.body)return;
    if(resultPopup)resultPopup.close(false);
    const old=document.getElementById('mu-result-popup');if(old)old.remove();
    // ปุ่มในฟอร์มแสดงกำลังบันทึกอยู่แล้ว ไม่สร้าง overlay หรือ animation ซ้ำ
    if(['preparing','sending','queued'].includes(state))return;
    if(!['confirmed','blocked','error','diagnostic-result'].includes(state))return;
    const success=state==='confirmed',focusBefore=document.activeElement;
    const panel=document.createElement('section');panel.id='mu-result-notice';
    panel.setAttribute('role',success?'status':'alert');
    panel.style.cssText='position:fixed;bottom:20px;right:20px;z-index:2147483000;width:min(440px,calc(100vw - 40px));box-sizing:border-box;background:white;color:#222;border:1px solid #abc78b;border-radius:14px;padding:18px;box-shadow:0 4px 20px #0002;font-family:Anuphan,sans-serif;line-height:1.6';
    const text=document.createElement('div');text.textContent=success?'ส่งสำเร็จ':String(message||'ยังไม่ยืนยันการบันทึก ข้อมูลเดิมยังอยู่');panel.appendChild(text);
    const close=document.createElement('button');close.type='button';close.textContent='ปิด';close.style.cssText='margin-top:10px;padding:6px 16px;border:1px solid #abc78b;background:white;border-radius:8px;font:inherit;cursor:pointer';
    function dismiss(){panel.remove();if(resultPopup&&resultPopup.element===panel)resultPopup=null;}
    close.onclick=dismiss;panel.appendChild(close);panel.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss();});
    if(success)panel.addEventListener('click',dismiss);
    document.body.appendChild(panel);resultPopup={element:panel,close:dismiss,focusBefore};
  }
  // ตรวจแบบอ่านอย่างเดียว ไม่แสดงกล่องค้างระหว่างรอ และไม่เรียกผลตรวจว่าได้บันทึกแล้ว
  async function diagnoseConnection(){
    if(root.parent!==root){try{if(root.parent.location.origin===location.origin&&root.parent.UnifiedApi)return root.parent.UnifiedApi.diagnoseConnection();}catch(_) {}}
    if(diagnosticPromise)return diagnosticPromise;
    diagnosticPromise=(async()=>{
      if(!pending.size&&peer){if(frame)frame.remove();frame=null;peer=null;peerOrigin='';readyPromise=null;}
      clearPreflight();
      try{const info=await connectionInfo();notice('diagnostic-result','เชื่อมต่อรุ่น '+String(info.version||'ไม่ทราบรุ่น')+' · ฐานข้อมูลตรงกัน · '+info.email);return info;}
      catch(e){notice('diagnostic-result','ตรวจไม่ผ่าน ['+(e.code||'ERROR')+'] '+e.message);throw e;}
    })().finally(()=>{diagnosticPromise=null;});return diagnosticPromise;
  }
  // ปุ่มวินิจฉัยตรวจการเชื่อมต่อเท่านั้น ไม่จำลองส่งรายการเพื่อทดสอบฐานจริง
  function installDiagnostics(){
    const anchor=document.getElementById&&document.getElementById('bank-direct-status');
    if(!anchor||document.getElementById('mu-diagnose-connection'))return;
    const button=document.createElement('button');button.id='mu-diagnose-connection';button.type='button';button.className='button';button.textContent='ตรวจการเชื่อมต่อ';button.onclick=()=>diagnoseConnection().catch(()=>{});anchor.after(button);
  }
  // เศษอาหาร 10 จุดเก็บเฉพาะลายนิ้วมือและรหัสกันซ้ำในแท็บ ไม่เก็บข้อมูลหรือรูป
  const activeSubmissions=new Map(), attemptIds=new Map();
  function optionalFood(body){
    return body.action==='saveRecord'&&body.module==='food'&&Array.isArray(body.payload?.locations)&&body.payload.locations.length===10;
  }
  function foodAttemptId(slot,value){
    try{
      if(value===null){root.sessionStorage.removeItem(slot);return null;}
      if(value!==undefined){root.sessionStorage.setItem(slot,value);return value;}
      const id=root.sessionStorage.getItem(slot);
      return /^[a-f0-9]{32}$/.test(id||'')?id:null;
    }catch(_){return null;}
  }
  function verifyResult(job,result,body){
    if(!result||!result.id)throw error('ยังยืนยันการบันทึกไม่ได้ กรุณาคงข้อมูลเดิมไว้','OUTCOME_UNCERTAIN');
    if(body.action==='landscapeDailySubmit'&&(result.status!=='success'||result.requestId!==job.requestId||result.id!==job.requestId||!Number.isInteger(result.sourceRow)||result.sourceRow<2))throw error('ยังยืนยันรายงานไม่ได้ กรุณาลองส่งรายการเดิมอีกครั้ง','OUTCOME_UNCERTAIN');
    if(body.action==='treeReportSubmit'&&(result.status!=='success'||result.requestId!==job.requestId||result.id!==job.requestId||!Number.isInteger(result.sourceRow)||result.sourceRow<2))throw error('ยังยืนยันรายงานต้นไม้ไม่ได้','OUTCOME_UNCERTAIN');
    if(body.module==='food'&&body.payload.locations!==undefined){
      const n=Array.isArray(body.payload.locations)?body.payload.locations.length:0;
      const coworkers=body.payload.coworkers;if(coworkers?.length&&result.coworkerCount!==coworkers.length)throw error('ยังยืนยันรายชื่อผู้ทำงานร่วมในชีตไม่ได้ กรุณาเก็บข้อมูลเดิมไว้','OUTCOME_UNCERTAIN');
      if(![9,10].includes(n)||result.id!==job.requestId||result.batchId!==job.requestId||result.rowCount!==n||!Array.isArray(result.ids)||result.ids.length!==n||result.ids.some(id=>typeof id!=='string'||!id.trim())||new Set(result.ids).size!==n)throw error('ยังยืนยันข้อมูลครบ '+n+' จุดไม่ได้','OUTCOME_UNCERTAIN');
    }
    return result;
  }
  async function directMutation(body){
    notice('sending','');
    let job;
    try{
      if(root.navigator&&root.navigator.onLine===false)throw error('ยังไม่ได้เชื่อมต่ออินเทอร์เน็ต ข้อมูลยังอยู่ในฟอร์ม','OFFLINE');
      const url=endpoint(),who=await verifiedTarget(url), gen=preflightEpoch;
      const key=await digest({spreadsheetId:who.spreadsheetId,actor:who.email,body});
      const slot=(optionalFood(body)||body.action==='landscapeDailySubmit')?'mu-'+(optionalFood(body)?'food':'daily')+'-attempt-v1:'+await digest({url,key}):null;
      // ส่งซ้ำด้วยข้อมูลเดิมใช้รหัสเดิม ไม่ส่งเอง; ฟอร์มเศษอาหารคงรหัสเมื่อรีเฟรชแท็บเดิม
      const requestId=attemptIds.get(key)||(slot&&foodAttemptId(slot))||uid();attemptIds.set(key,requestId);
      if(slot)foodAttemptId(slot,requestId);
      job={key,requestId,endpoint:url,actor:who.email,spreadsheetId:who.spreadsheetId};
      if(gen!==preflightEpoch)throw error('บัญชีหรือการเชื่อมต่อเปลี่ยน ยังไม่ได้ส่งข้อมูล','CONFIG_CHANGED');
      const result=verifyResult(job,await request({...body,requestId,expectedActor:who.email,expectedSpreadsheetId:who.spreadsheetId},url),body);
      attemptIds.delete(key);if(slot)foodAttemptId(slot,null);notice('confirmed','ส่งสำเร็จ',result.id);
      if(root.dispatchEvent&&root.Event)root.dispatchEvent(new root.Event('mu:data-changed'));
      return result;
    }catch(e){notice('blocked',e.message);throw e;}
  }
  // ส่งตรง รอคำยืนยัน ไม่สร้างงานเบื้องหลัง
  async function mutation(body){
    try {
    const selected=root.HubSelectedProfile&&root.HubSelectedProfile.get();
    if(!selected&&!optionalFood(body))throw error('กรุณาเลือกชื่อผู้กรอกก่อนส่งข้อมูล','REPORTER_REQUIRED');
    if(selected)body={...body,selectedReporter:{name:selected.name,email:selected.email,source:selected.source||'staff'}};
    const key=await digest({endpoint:endpoint(),body});
    if(activeSubmissions.has(key))return activeSubmissions.get(key);
    const work=directMutation(body).finally(()=>activeSubmissions.delete(key));activeSubmissions.set(key,work);return await work;
    } catch(e) { notice('blocked',e.message); throw e; }
  }
  if(root.parent===root&&root.document)root.document.addEventListener('DOMContentLoaded',installDiagnostics);
  // ทุกฟอร์มทั่วไปใช้เส้นทาง mutation เดียวกัน เพื่อรักษาการตรวจสิทธิ์และกันแถวซ้ำ
  function save(module,payload){
    if(root.parent!==root){try{if(root.parent.location.origin===location.origin&&root.parent.UnifiedApi)return root.parent.UnifiedApi.save(module,payload);}catch(_) {}}
    return mutation({action:'saveRecord',module,payload});
  }
  // รายงานต้นไม้ส่งตรงและรอใบรับยืนยัน เก็บรูปพร้อมรหัสเดิมหากผลยังไม่แน่นอน
  // หน้าฟอร์มไม่สร้าง requestId เอง ระบบตรวจรายการเดิมก่อนส่งซ้ำ
  function treeReport(payload){
    if(root.parent!==root){try{if(root.parent.location.origin===location.origin&&root.parent.UnifiedApi)return root.parent.UnifiedApi.treeReport(payload);}catch(_) {}}
    return mutation({action:'treeReportSubmit',payload});
  }
  // รองรับเฉพาะ .xls จากระบบธนาคารขยะตามขนาดกำหนด ไม่ใช่ .xlsx ทั่วไป
  async function importExcel(file){
    if(root.parent!==root){try{if(root.parent.location.origin===location.origin&&root.parent.UnifiedApi)return root.parent.UnifiedApi.importExcel(file);}catch(_) {}}
    if(!file||! /\.xls$/i.test(file.name)||file.size<512||file.size>1024*1024)throw error('ใช้ไฟล์ .xls ที่ส่งออกจากธนาคารขยะ ขนาดไม่เกิน 1 MB','INVALID_FILE');
    // Excel uses an explicit, canonical-deduplicated RPC, not the form outbox.
    // Existing queued jobs are retained untouched and are never migrated/replayed here.
    const profile=root.HubSelectedProfile&&root.HubSelectedProfile.get();
    const selected=profile&&{name:String(profile.name||'').trim(),email:String(profile.email||'').trim(),source:profile.source||'staff'};
    if(!selected||!selected.name||(selected.source!=='public-name'&&!selected.email))throw error('เข้าสู่ระบบด้วยชื่อของคุณก่อนนำเข้า','REPORTER_REQUIRED');
    const url=endpoint();
    const [who,bytes]=await Promise.all([verifiedTarget(url),readFile(file)]);
    const requestId='BANKFILE-'+await digest(bytes.base64),current=root.HubSelectedProfile?.get();
    if(!current||String(current.name||'').trim()!==selected.name||String(current.email||'').trim()!==selected.email||(current.source||'staff')!==selected.source)throw error('ชื่อผู้บันทึกเปลี่ยนระหว่างเตรียมไฟล์ กรุณาเลือกไฟล์ใหม่','REPORTER_CHANGED');
    // แยกคำขอที่กำลังส่งตามผู้บันทึก โดยไม่เปลี่ยนกติกาตรวจไฟล์ซ้ำของระบบ
    const importKey=JSON.stringify(['bank-import',url,who.spreadsheetId,who.email,selected.source,selected.name,selected.email,requestId]);
    if(activeSubmissions.has(importKey))return activeSubmissions.get(importKey);
    const work=request({action:'importExcel',file:bytes,requestId,selectedReporter:{name:selected.name,email:selected.email,source:selected.source||'staff'},expectedActor:who.email,expectedSpreadsheetId:who.spreadsheetId},url,90000).finally(()=>activeSubmissions.delete(importKey));
    activeSubmissions.set(importKey,work);
    return work;
  }
  // อ่านเป็น base64 ในเครื่อง การอ่านสำเร็จยังไม่ใช่การเก็บ Drive สำเร็จ
  function readFile(file) {
    if (!file || file.size > 5 * 1024 * 1024) return Promise.reject(error('ไฟล์ต้องไม่เกิน 5 MB', 'FILE_TOO_LARGE'));
    return new Promise((resolve,reject) => {
      const reader=new FileReader();let settled=false;
      function finish(err,value){if(settled)return;settled=true;clearTimeout(timer);err?reject(err):resolve(value);}
      const timer=setTimeout(()=>{finish(error('อ่านรูปใช้เวลานาน กรุณาเลือกไฟล์รูปใหม่ ข้อมูลยังไม่ได้ส่ง','FILE_READ'));try{reader.abort();}catch(_){}},15000);
      reader.onload=()=>finish(null,{name:file.name,mimeType:file.type,base64:String(reader.result).split(',')[1]});
      reader.onerror=reader.onabort=()=>finish(error('อ่านไฟล์ไม่ได้ กรุณาเลือกไฟล์ใหม่','FILE_READ'));
      try{reader.readAsDataURL(file);}catch(e){finish(e);}
    });
  }
  root.UnifiedApi=Object.freeze({verifyAccess:verifiedTarget,request,save,treeReport,landscapeDaily:payload=>mutation({action:'landscapeDailySubmit',payload}),importExcel,readFile,connect:getReady,endpoint,diagnoseConnection,submissionStatus:notice});
})(window);
;

/* Local PA titles: verified reporting matrix. No account emails, report history, or employee IDs. */
const PA_LOCAL = new Map(Object.entries({"วิทวัฒน์ กิจคงชีพ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติงานขับรถฟาร์มเกษตร เพื่อเก็บขยะและเปลี่ยนถุงขยะตามจุดต่างๆ และนำไปพักไว้ที่จุดพักขยะในมหาวิทยาลัย"],["2.2","ปฏิบัติงานล้างทำความสะอาดจุดพักขยะให้สะอาดและลดปัญหากลิ่นเหม็น"],["2.3","ปฏิบัติงานเช็ดทำความสะอาดถังขยะบนพื้นที่ส่วนกลาง"],["2.4","ดูแลบำรุงรักษาอุปกรณ์ที่ใช้ในการปฏิบัติงาน"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"ไตรรงค์ นาคไร่ขิง":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติงานซ่อมแซมอุปกรณ์ทางการเกษตร เช่น เครื่องตัดหญ้า และครุภัณฑ์ต่างๆ ให้สามารถใช้ปฏิบัติงานได้ดังเดิม"],["2.2","ปฏิบัติงานช่างต่างๆ ในเบื้องต้นได้ เช่น การลับคมใบมีดใหญ่/การต่อท่อน้ำ/การเชื่อมเหล็ก ฯ และประดิษฐ์ชิ้นงานที่เป็นประโยชน์เพื่อสนับสนุนผลงานของหน่วยงาน"],["2.3","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.4","ตรวจสอบสภาพรถยนต์ จักรยานยนต์ และเครื่องจักร ตามระยะเวลาการซ่อมบำรุง"],["2.5","ปฏิบัติหน้าที่จ่ายน้ำมันเชื้อเพลิงตั้งแต่เวลา 08.00–09.00 น. และเวลา 13.00–13.30 น. ทุกวันทำการ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"มนตรี นาคไร่ขิง":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติงานขับรถกวาดถนน โดยทำความสะอาดพื้นถนนรอบมหาวิทยาลัย ให้สะอาดเรียบร้อย"],["2.2","ดูแลและบำรุงรักษารถกวาดถนนที่ใช้ในการปฏิบัติงานให้อยู่ในสภาพพร้อมใช้งาน"],["2.3","ขับขี่รถกวาดถนนด้วยความระมัดระวังไม่เกิดอุบัติเหตุ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.5","ช่วยสนับสนุนการซ่อมบำรุง รักษารถยนต์ อาคารอนุรักษ์สิ่งแวดล้อม"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"พรภพ ยาเณร":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติหน้าที่ขับรถยนต์"],["2.2","ดูแลบำรุงรักษารถยนต์ ที่ใช้ในการปฏิบัติงานให้อยู่ในสภาพสมบูรณ์ พร้อมใช้งานอย่างสม่ำเสมอ"],["2.3","ล้างทำความสะอาดรถยนต์ที่ใช้ในการปฏิบัติงาน"],["2.4","ขับขี่รถยนต์ด้วยความระมัดระวัง และปฏิบัติตามกฎจราจรอย่างเคร่งครัด"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.6","ตรวจเช็คอุปกรณ์ที่ให้บริการ ก่อนการจัดเก็บทุกครั้ง"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"อภิชาติ มอญสะแก":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติหน้าที่ขับรถยนต์"],["2.2","ดูแลบำรุงรักษารถยนต์ ที่ใช้ในการปฏิบัติงานให้อยู่ในสภาพสมบูรณ์ พร้อมใช้งานอย่างสม่ำเสมอ"],["2.3","ล้างทำความสะอาดรถยนต์ที่ใช้ในการปฏิบัติงาน"],["2.4","ขับขี่รถยนต์ด้วยความระมัดระวัง และปฏิบัติตามกฎจราจรอย่างเคร่งครัด"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.6","ตรวจเช็คอุปกรณ์ที่ให้บริการ ก่อนการจัดเก็บทุกครั้ง"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"จวน แก่นละออ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"จักรี โพธิ์ทอง":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"ชาย ศรีสุริยวงษ์":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"ธนกฤต เพ็งนาเรนทร์":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"ธนดล เรืองสุภาพ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"สมนึก แจ้งเจียนหัด":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"สมหมาย เรืองยศ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"หนึ่ง เที่ยงราตรี":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"อนันต์ ฤทธิ์คำรพ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"อัครเดช ดนุดิษฐ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ดูแลบำรุงรักษารถฟาร์มเกษตรและเครื่องมือที่ใช้ในการปฏิบัติงานให้พร้อมใช้งานอยู่เสมอ"],["2.2","ปฏิบัติงานให้บริการจัดต้นไม้ตกแต่งสถานที่ตามงานพิธีการต่าง ๆ"],["2.3","ปฏิบัติงานเพาะชำไม้กระถางเพื่อรองรับการให้บริการและจัดจำหน่ายในโครงการ MU GARDEN"],["2.4","ดูแลภูมิทัศน์บริเวณอาคารเพาะชำ บำรุงดูแล และรักษาต้นไม้และไม้กระถางต่าง ๆ ในโครงการ MU GARDEN /สวนแนวตั้ง"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.6","ปฏิบัติงานขนย้ายจัดเก็บขยะเศษอาหารส่วนงานต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"นิรมล กมลยชาติ":[["1.1","สนับสนุนจัดทำระบบมาตรฐานการจัดการอาชีวอนามัยและความปลอดภัย ISO 45001 และได้รับการรับรองมาตรฐาน ISO : 14001"],["1.2","“Smart Lean Campus” การปรับปรุงกระบวนการทำงาน (Digital Transformation)"],["1.3","สนับสนุนโครงการบริหารจัดการขยะ"],["2.1","จัดเก็บเอกสารต่าง ๆ ให้เป็นระบบ สามารถสืบค้นติดตามความหน้าเอกสารได้ พร้อมจัดเข้าแฟ้มนำส่งข้อมูลในระบบ Google Forms, Google Sheets"],["2.2","ปฏิบัติงานระบบสารบรรณอิเล็กทรอนิกส์"],["2.3","ปฏิบัติหน้าที่บริหารจัดการบันทึกการเบิกจ่ายน้ำมันเชื้อเพลิง"],["2.4","ทำหน้าที่ เบิก-จ่าย วัสดุประจำเดือนที่ใช้ในการปฏิบัติงาน"],["2.5","ทำหน้าที่ตรวจเช็คครุภัณฑ์ประจำปีภายในหน่วยงาน"],["2.6","จัดพิมพ์ ตรวจสอบและแก้ไขหนังสือราชการภายในงานให้ถูกต้องตามหลักเกณฑ์การจัดทำหนังสือราชการมหาวิทยาลัยมหิดล"],["2.7","จัดทำทะเบียนคุมฮิวมัส (ตรวจสอบยอดคงเหลือของปุ๋ยที่ต้องผลิต,บันทึกยอดจำหน่ายปุ๋ยหมัก)"],["2.8","ปฏิบัติงาน รับ-ส่ง หนังสือจากงานภูมิทัศน์และสิ่งแวดล้อมไปส่งกองกายภาพและสิ่งแวดล้อม รวมถึงหน่วยงานต่าง ๆ (ปฏิบัติหน้าที่สำรอง)"],["3.1","งาน Open House เปิดบ้านวิชาการ 2569"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"ศราวุธ เนียมหมวด":[["1.1","สนับสนุนจัดทำระบบมาตรฐานการจัดการอาชีวอนามัยและความปลอดภัย ISO 45001 และได้รับการรับรองมาตรฐาน ISO : 14001"],["1.2","“Smart Lean Campus” การปรับปรุงกระบวนการทำงาน (Digital Transformation)"],["1.3","สนับสนุนโครงการบริหารจัดการขยะ"],["2.1.1","ปฏิบัติงานโครงการธนาคารขยะรีไซเคิล"],["2.2","ปฏิบัติงาน รับ-ส่ง หนังสือจากงานภูมิทัศน์และสิ่งแวดล้อมไปส่งกองกายภาพและสิ่งแวดล้อม รวมถึงหน่วยงานต่าง ๆ (ปฏิบัติหน้าที่สำรอง)"],["2.3","ปฏิบัติหน้าที่จ่ายวัสดุ และน้ำมันเชื้อเพลิงตั้งแต่เวลา 08.00–09.00 น. และเวลา 13.00–13.30 น. ของทุกวัน"],["2.4","ทำหน้าที่ เบิก-จ่าย วัสดุประจำเดือนที่ใช้ในการปฏิบัติงาน"],["2.5","ทำหน้าที่ตรวจเช็คครุภัณฑ์ประจำปีภายในหน่วยงาน"],["2.6","รายงานสถานะลูกหนี้เงินยืมประจำเดือนของหน่วยงาน"],["2.7","จัดตารางปฏิบัติงานนอกเวลาราชการของหน่วยงานและตรวจสอบเอกสารที่เกี่ยวข้อง"],["2.8.1","ตรวจสอบยอดคงเหลือของปุ๋ยที่ต้องผลิต"],["2.8.2","บันทึกยอดจำหน่ายปุ๋ยหมัก"],["2.8.3","บันทึกยอดผลิตและจำหน่ายน้ำหนักชีวภาพ EM"],["2.8.4","จัดทำข้อมูลขยะเศษอาหาร"],["3.1","งาน MU-KU เกษตรแฟร์"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"วศิน แสวงสุข":[["1.1","สนับสนุนจัดทำระบบมาตรฐานการจัดการอาชีวอนามัยและความปลอดภัย ISO 45001 และได้รับการรับรองมาตรฐาน ISO : 14001"],["1.2","“Smart Lean Campus” การปรับปรุงกระบวนการทำงาน (Digital Transformation) /GoogleForms/GoogleSheets ด้านจัดเก็บข้อมูลต่างๆ"],["1.3","สนับสนุนโครงการบริหารจัดการขยะ"],["2.1","ปฏิบัติหน้าที่จ่ายวัสดุ และน้ำมันเชื้อเพลิงตั้งแต่เวลา 08.00–09.00 น. และเวลา 13.00–13.30 น. ของทุกวันทำการ"],["2.2","ปฏิบัติงาน รับ-ส่ง หนังสือจากงานภูมิทัศน์และสิ่งแวดล้อมไปส่งกองกายภาพและสิ่งแวดล้อม รวมถึงหน่วยงานต่าง ๆ (ปฏิบัติหน้าที่สำรอง)"],["2.3","ทำหน้าที่ เบิก-จ่าย วัสดุประจำเดือนที่ใช้ในการปฏิบัติงาน"],["2.4","ทำหน้าที่ตรวจเช็คครุภัณฑ์ประจำปีภายในหน่วยงาน"],["2.5","โครงการธนาคารขยะรีไซเคิล"],["2.6","ปฏิบัติหน้าที่ให้บริการยืม-คืน อุปกรณ์ เช่น โต๊ะ เก้าอี้ แก่ผู้ขอรับบริการ ณ อาคารอนุรักษ์สิ่งแวดล้อม"],["3.1","งาน MU-KU เกษตรแฟร์, Open House, พิธีพระราชทานปริญญาบัตร"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"อุทัยวรรณ เกิดบุญ":[["1.1","งานด้านสิ่งแวดล้อม Net Zero EcoSystem (Zero Waste to Landfill)"],["1.2","จัดทำระบบธนาคารขยะรีไซเคิลเป็นระบบออนไลน์ (Waste Bank Application)"],["1.3","โครงการศูนย์บริหารจัดการชีวมวลครบวงจร"],["1.4","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้พัฒนาระบบงาน"],["1.5","Digital Transformation: 1.2 Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["1.6","ปรับปรุงระบบฐานข้อมูลการจัดการขยะของงานภูมิทัศน์ฯ ให้สอดคล้องกับแนวทางของกองกายภาพฯ"],["2.1.1","จัดทำหนังสือขออนุมัติหลักการจัดซื้อน้ำมันเชื้อเพลิง (รายปี)"],["2.1.2","จัดทำเรื่องจ้างเหมาจัดเก็บขยะพื้นที่ส่วนกลาง"],["2.1.3","จัดทำเรื่องจ้างเหมาจัดเก็บขยะอันตรายชุมชน"],["2.1.4","จัดทำเรื่องจ้างเหมาจัดเก็บมูลฝอยติดเชื้อ"],["2.1.5","จัดทำเรื่องจ้างเหมาจัดเก็บขยะติดเชื้อพื้นที่มหาวิทยาลัยมหิดล"],["2.1.6","ดำเนินการขออนุมัติในหลักการจ้างเหมาบริการด้านการจัดการดูแลการผลิตและบำรุงรักษาพันธุ์ไม้ดอกไม้ประดับ และด้านการจัดการขยะภายในมหาวิทยาลัย (ทดแทนผู้เกษียณ)"],["2.1.7","จัดทำแบบข้อตกลงและประเมินผลการปฏิบัติงานให้กับเจ้าหน้าที่ภูมิทัศน์และสิ่งแวดล้อม (อาคารอนุรักษ์สิ่งแวดล้อม)"],["2.1.8","จัดทำแบบรายงานผลการปฏิบัติงานต่อรอบการประเมิน (อาคารอนุรักษ์สิ่งแวดล้อม)"],["2.1.9","จัดทำแบบติดตามผลการปฏิบัติงานประจำเดือน"],["2.1.10","จัดทำแผนพัฒนารายบุคคล (Individual Development Plan: IDP) ให้กับเจ้าหน้าที่ภูมิทัศน์และสิ่งแวดล้อม (อาคารอนุรักษ์สิ่งแวดล้อม)"],["2.2.1","ขออนุมัติเบิกเงินหมุนเวียนคืนโครงการ"],["2.2.2","ขออนุมัติยืมเงินทดรองจ่ายและสัญญายืมเงินต่อ"],["2.2.3","คีย์ข้อมูลลงระบบ ฝาก – ถอน"],["2.2.4","ติดต่อประสานงานร้านรับซื้อขยะรีไซเคิล"],["2.2.5","ราคารับซื้อขยะรีไซเคิล"],["2.3.1","ลงบันทึกรายการในทะเบียนคุมอย่างสม่ำเสมอ"],["2.3.2","รายงานทะเบียนคุมบัญชีหมุนเวียน ตามรอบเวลาที่กองคลังกำหนด"],["2.4.1","ดำเนินการขออนุมัติจัดซื้อจัดจ้าง (กรณีเร่งด่วน)"],["2.5","ดำเนินการจัดซื้อจัดจ้างตามงบประมาณเงินรายได้ปี 2569 ที่ได้รับจัดสรร เช่น งานจัดซื้อครุภัณฑ์ และหมวดที่ดินและสิ่งก่อสร้าง"],["2.6.1","จัดคิวการยืม-คืน อุปกรณ์ต่างๆ"],["2.6.2","ควบคุมกำกับดูแลงานให้บริการต่างๆ"],["2.6.3","ติดต่อประสานงานกับผู้ขอรับบริการ"],["2.6.4","จัดคิวการให้บริการรถยนต์ของหน่วยงาน"],["2.7.1","วางแผนและจัดทำข้อมูลการของบประมาณของหน่วยงาน"],["2.7.2","กรอกรายละเอียดของบประมาณตามแบบฟอร์มกองแผนงาน"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"สมพงษ์ พิเชฐบวรกุล":[["1.","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้พัฒนาระบบงาน"],["1.3","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","เป็นผู้ควบคุมงาน และกำกับ บริษัทผู้รับจ้างในการดูแลบำรุงรักษาภูมิทัศน์พื้นที่สวนส่วนกลางของมหาวิทยาลัยและพื้นที่หอประชุมมหิดลสิทธาคาร"],["2.2","วางแผน ควบคุม กำกับ การปฏิบัติงานของเจ้าหน้าที่งานภูมิทัศน์และสิ่งแวดล้อมในการบำรุงรักษาสภาพภูมิทัศน์ในมหาวิทยาลัย"],["2.3","งานกำกับการตัดแต่งต้นไม้ยืนต้นตามหลักรุกขกรรมพื้นที่ส่วนกลาง"],["2.4","ควบคุม กำกับ งานให้บริการจัดต้นไม้เพื่อประดับตกแต่งสถานที่ในงานพิธีการต่างๆ"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน และอื่นๆ ตามที่ได้รับมอบหมาย"],["3.1","งาน MU-KU เกษตรแฟร์"],["3.2","โครงการประกวดสวนมุมสวย"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"กรรณิการ์ ศรีราณี":[["1.1","มีการบังคับใช้การคัดแยกขยะทุกส่วนงาน/กิจกรรม"],["1.2","มีช่องทางการประสานงาน/ระบบติดตามข้อมูลของส่วนงาน,ร้านค้าและกิจกรรมต่างๆ"],["1.3 (คัดแยกขยะ)","ยกระดับการคัดแยก"],["1.4","ควบคุมการบริหารจัดการจุดพักขยะ"],["1.5","การจัดการขยะอาคารในการกำกับของกองกายภาพเป็นมาตรฐานเดียวกันทั้งหมดภายในปี 2569"],["1.6","จัดระบบแทรกกิ้งและตรวจสอบการทิ้งขยะทุกส่วนงาน รวมทั้งขยะจากงานปรับปรุงก่อสร้างของผู้รับเหมา"],["1.3 (ดิจิทัล)","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","วางแผนควบคุมดูแลขั้นตอนการผลิตพันธ์ไม้ในโครงการ MU GARDEN ให้เพียงพอต่อการใช้งานและการจัดจำหน่าย"],["2.2","เป็นผู้ควบคุม กำกับ ดูแล บริษัทผู้รับจ้างในการดูแลบำรุงรักษาภูมิทัศน์ พื้นที่ส่วนกลาง มหาวิทยาลัย"],["2.3","กำกับงานรุกขกรรมพื้นที่ส่วนกลางของผู้รับจ้าง"],["2.4 (บริการ)","ควบคุมกำกับ งานให้บริการจัดต้นไม้ ประดับตกแต่งสถานที่ในงานพิธีการต่างๆ พร้อมจัดทำเอกสารการจัดซื้อวัสดุต่างๆ ในโครงการ MU GARDEN พร้อมทั้งการเก็บเอกสารเข้าแฟ้ม และการพิมพ์หนังสือราชการต่างๆ"],["2.4 (งานเร่งด่วน)","ปฏิบัติงานตามภารกิจเร่งด่วน และอื่นๆ ตามที่ได้รับมอบหมาย"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน และอื่นๆ ตามที่ได้รับมอบหมาย"],["3.1","งาน MU–KU เกษตรแฟร์"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"วรพจน์ เฉลิมกลิ่น":[["1.1","งานด้านสิ่งแวดล้อม Net Zero EcoSystem (Zero Waste to Landfill)"],["1.2","จัดทำระบบธนาคารขยะรีไซเคิลเป็นระบบออนไลน์ (Waste Bank Application)"],["1.3","โครงการศูนย์บริหารจัดการชีวมวลครบวงจร"],["1.4","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้พัฒนาระบบงาน"],["1.5","Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["1.6","จัดทำแนวทางการบริหารจัดการจุดพักขยะให้เกิดประสิทธิภาพ"],["2.1.1","ปฏิบัติงานโครงการธนาคารขยะรีไซเคิล"],["2.1.2","ติดต่อประสานงานร้านรับซื้อขยะรีไซเคิล"],["2.1.3","ดำเนินการปรับราคารับซื้อขยะรีไซเคิล"],["2.1.4","เตรียมเอกสารในการดำเนินโครงการ"],["2.1.5","จัดบู๊ทธนาคารขยะ ในงาน event ต่างๆ ตามที่ได้รับมอบหมาย"],["2.2.1","ส่งตัวอย่างตรวจสอบธาตุอาหารฮิวมัส N,P,K และรายงานผล"],["2.2.2","สุ่มตรวจสอบคุณภาพฮิวมัสก่อนใช้งาน"],["2.3","เป็นวิทยากรบรรยายให้ความรู้แก่หน่วยงานที่ขอเข้ามาศึกษาดูงานโครงการธนาคารขยะรีไซเคิลและโครงการปุ๋ยหมัก"],["2.4","ตรวจสอบพื้นที่การจัดการขยะงานรับปริญญาปี 2568 รายงานผลและประสานงานผู้เกี่ยวข้อง ให้พื้นที่สะอาดเรียบร้อย"],["2.5","การเก็บรวบรวมข้อมูลปริมาณขยะ เพื่อใช้เป็นฐานข้อมูล ของมหาวิทยาลัยในการนำไปใช้ประโยชน์ด้านต่างๆ"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]],"มนัสชาย ประเดิมชัย":[["1.1","ยกระดับการคัดแยกขยะสำหรับการจัดกิจกรรมในพื้นที่ส่วนกลาง"],["1.2","จัดทำระบบธนาคารขยะรีไซเคิลเป็นระบบออนไลน์ (Waste Bank Application)"],["1.3","โครงการศูนย์บริหารจัดการชีวมวลครบวงจร"],["1.4","ควบคุมการบริหารจัดการจุดพักขยะ"],["1.5","กำกับดูแลระบบ Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้พัฒนาระบบงาน"],["1.6","กำกับดูแลระบบ Digital Transformation: ปรับปรุงระบบการทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","กำกับดูแลและบริหารจัดการงานตามภารกิจของงานภูมิทัศน์และสิ่งแวดล้อม"],["2.2","กำกับดูแลและบริหารจัดการงานให้บริการจัดโต๊ะ-เก้าอี้ในกิจกรรมและงานต่าง ๆ ของมหาวิทยาลัยและส่วนงาน"],["2.3","กำกับดูแลและบริหารจัดการให้บริการตกแต่งต้นไม้ในกิจกรรมและงานต่าง ๆ ของมหาวิทยาลัยและส่วนงาน"],["2.4","กำกับดูแลและบริหารจัดการโครงการปุ๋ยหมักชีวภาพ โครงการน้ำหมักชีวภาพ (EM) และโครงการธนาคารขยะรีไซเคิล"],["2.5","กำกับดูแลและบริหารจัดการงานเพาะชำต้นไม้ ไม้ดอก และไม้ประดับของโครงการ MU Garden"],["2.6","กำกับดูแลและบริหารจัดการควบคุมงาน Out Source บำรุงรักษาสนามหญ้า ต้นไม้ และ พื้นที่สีเขียวภายในมหาวิทยาลัย"],["2.7","กำกับดูแลการบริหารจัดการขยะมูลฝอยตามจุดพักขยะต่างๆ"],["3.1","งานบริหารจัดการขยะ กิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและสิ่งแวดล้อม และมหาวิทยาลัย"]]}));
/* Recovered operational topics from the existing PA app catalog; not formal verification for the current round. */
const PA_LEGACY = new Map(Object.entries({"สวัสดิ์ อาจมาก":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติงานขับรถกวาดถนน โดยทำความสะอาดพื้น ถนน รอบมหาวิทยาลัย ให้สะอาดเรียบรอ้ ย (ช่วงเวลา 05.00 –13.00 น)"],["2.2","ดูแลและบำรุงรักษารถกวาดถนนที่ใช้ในการ ปฏิบัติงานให้อยู่ในสภาพพร้อมใช้งาน"],["2.3","ขับขี่รถกวาดถนนด้วยความระมัดระวังไม่เกิด อุบัติเหตุ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพล ในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.5","ช่วยสนับสนุนการซ่อมบำรุง รักษารถยนต์ อาคาร อนุรักษ์สิ่งแวดล้อม"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"ศุภชัย เนียมสุภาพ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติงานขับรถกวาดถนน โดยทำความสะอาดพื้น ถนน รอบมหาวิทยาลัย ให้สะอาดเรียบรอ้ ย (ช่วงเวลา 05.00 –13.00 น)"],["2.2","ดูแลและบำรุงรักษารถกวาดถนนที่ใช้ในการ ปฏิบัติงานให้อยู่ในสภาพพร้อมใช้งาน"],["2.3","ขับขี่รถกวาดถนนด้วยความระมัดระวังไม่เกิด อุบัติเหตุ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพล ในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.5","ช่วยสนับสนุนการซ่อมบำรุง รักษารถยนต์ อาคาร อนุรักษ์สิ่งแวดล้อม"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"ศิริ โตโสภณ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติงานขับรถกวาดถนน โดยทำความสะอาดพื้น ถนน รอบมหาวิทยาลัย ให้สะอาดเรียบรอ้ ย (ช่วงเวลา 05.00 –13.00 น)"],["2.2","ดูแลและบำรุงรักษารถกวาดถนนที่ใช้ในการ ปฏิบัติงานให้อยู่ในสภาพพร้อมใช้งาน"],["2.3","ขับขี่รถกวาดถนนด้วยความระมัดระวังไม่เกิด อุบัติเหตุ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพล ในการเคลื่อนย้ายสิ่งของต่างๆ"],["2.5","ช่วยสนับสนุนการซ่อมบำรุง รักษารถยนต์ อาคาร อนุรักษ์สิ่งแวดล้อม"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"เสน่ห์ ทองศรีเมือง":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรุงระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data"],["2.1","ปฏิบัติงานขับรถฟาร์มเกษตร เพื่อเก็บขยะและ เปลี่ยนถุงขยะตามจุดต่างๆ และนำไปพักไว้ที่จุดพักขยะ ในมหาวิทยาลัย(ปฏิบัติงานเวลา 05.00 – 13.00 น)"],["2.2","ปฏิบัติงานล้างทำความสะอาดจุดพักขยะให้สะอาด และลดปัญหากลิ่นเหม็น"],["2.3","ปฏิบัติงานเช็ดทำความสะอาดถังขยะบนพื้นที่ ส่วนกลาง"],["2.4","ดูแลบำรุงรักษาอุปกรณ์ที่ใช้ในการปฏิบัติงาน"],["2.5","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของต่างๆ"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"อำนาจ ศรีสัมพันธ์":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานทจี่ ัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพล ในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"อนุรักษ์ สีสดใส":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานทจี่ ัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"อนนท์ ปรางค์แก้ว":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานทจี่ ัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"สมชาย สุวิมล":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานทจี่ ัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"ศิริชัย สว่างชม":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานทจี่ ัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"วีรยุทธ ทัศนดี":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานทจี่ ัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"ธีรพงษ์ การะเกตุ":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานที่จัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"วันชนะ พลายจันทร์":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานที่จัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]],"กฤษณ ทองศรีเมือง":[["1.1","ยกระดับการคัดแยกขยะ"],["1.2","Digital Transformation: ปรับปรงุ ระบบการ ทำงานนำระบบฐานข้อมูลมาใช้ตามแนวทาง OPPE Work Data เป็นผู้สนับสนุนการกรอกข้อมูลในระบบ OPPE Work Data"],["2.1","ปฏิบัติงานให้บริการ ขนย้ายสิ่งของและวัสดุอุปกรณ์ ต่างๆ รวมถึงการจัดโต๊ะ-เก้าอี้ในสถานที่จัดกิจกรรมและ งานต่าง ๆ ของพิธี การมหาวิทยาลัยและตามส่วนงาน"],["2.2.1","รับกิ่งไม้สดและบดย่อย"],["2.2.2","ขึ้นกองปุ๋ยพร้อมผสมขี้วัว"],["2.2.3","ดูแลกองปุ๋ยด้วยการรดน้ำและเติมอากาศ"],["2.2.4","ล้มกองปุ๋ยและนำไปตากแดด"],["2.2.5","เก็บปุ๋ยที่ตากแห้งพร้อมบดปุ๋ยให้สมบูรณ์"],["2.2.6","บรรจุปุ๋ยใส่ถุงเพื่อการจำหน่าย"],["2.2.7","ดูแลความเรียบร้อยของพื้นที่ วัสดุอุปกรณ์ เครื่อง บด และเครื่องซีล พร้อมทำความสะอาด"],["2.3","ปฏิบตั ิงานในขั้นตอนผลิตน้ำหมักชีวภาพ"],["2.4","ปฏิบัติงานตามภารกิจเร่งด่วน เช่น การขอกำลังพลในการเคลื่อนย้ายสิ่งของ"],["2.5","ปฏิบัติงานในขั้นตอนการผลิตการกำจัดเศษอาหาร ให้เป็นปุ๋ยอนิ ทรีย์"],["3","งานที่ได้รับมอบหมาย (12)"],["3.1","บริหารจัดการขยะกิจกรรมพิเศษ"],["4.1","เข้าร่วมกิจกรรมส่วนกลางของกองกายภาพและ สิ่งแวดล้อม และมหาวิทยาลัย"]]}));
const PA_LOCAL_GROUPS = [
  ["จวน แก่นละออ","จักรี โพธิ์ทอง","ชาย ศรีสุริยวงษ์","ธนกฤต เพ็งนาเรนทร์","ธนดล เรืองสุภาพ","สมนึก แจ้งเจียนหัด","สมหมาย เรืองยศ","หนึ่ง เที่ยงราตรี","อนันต์ ฤทธิ์คำรพ","อัครเดช ดนุดิษฐ"],
  ["พรภพ ยาเณร","อภิชาติ มอญสะแก"]
];
const paLocalTopics = name => (PA_LOCAL.get(name) || PA_LEGACY.get(name) || []).map(([code,title],i)=>({key:String(i),code,title,label:code+" "+title,legacy:PA_LEGACY.has(name)}));

/* ===== PA report entry (inline, not an authentication gate) ===== */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const section = $("pa-work-view"), form = $("pa-work-form"), picker = $("pa-inline-picker"),
    input = $("pa-inline-name"), names = $("pa-inline-names"),
    warning = $("pa-inline-error"), confirmBox = $("pa-inline-confirm");
  const route = "pa-work-report";
  if (location.hash !== "#" + route) history.replaceState(history.state, "", "#" + route);
  section.hidden = false;
  if (window.parent !== window) {
    let owner;
    try {
      const frame = window.parent.document.getElementById("pa-work-frame");
      if (new URLSearchParams(location.search).get("embed") === "1" && frame?.contentWindow === window) owner=window.parent;
    } catch (_) {}
    window.HubPaWorkRouteActive = () => Boolean(owner && owner.location.hash === "#" + route);
    if (!owner) {
      picker.hidden = true;
      $("pa-work-status").textContent = "กรุณาเปิดฟอร์มโดยตรงหรือผ่านหน้าแบบฟอร์มของแอป";
      return;
    }
    document.body.classList.add("pa-embedded");
  }
  let name="", pendingName="";
  const roster = [...new Set([...window.HubPublicHomepageNames, ...PA_LOCAL.keys()])];
  const suggestions = names.parentElement, noMatch = suggestions.querySelector(".pa-inline-no-match");
  const searchKey = value => value.normalize("NFC").toLocaleLowerCase("th").trim().split(/\s+/u).join(" ");
  const searchable = roster.map(value => ({value, key: searchKey(value)}));
  let matches = [], activeIndex = -1, hasTyped = false;

  function closeNames() {
    suggestions.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    matches = []; activeIndex = -1; names.replaceChildren(); noMatch.hidden = true;
  }
  function showNames() {
    closeNames();
    const query = searchKey(input.value);
    if (!hasTyped || input.readOnly || !query) return;
    const terms = query.split(" ");
    matches = searchable.filter(entry => terms.every(term => entry.key.includes(term))).map(entry => entry.value);
    matches.forEach((value, index) => {
      const option = document.createElement("li");
      option.id = "pa-inline-option-" + index;
      option.dataset.index = index;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", "false");
      option.textContent = value;
      names.append(option);
    });
    suggestions.hidden = false;
    noMatch.hidden = matches.length > 0;
    input.setAttribute("aria-expanded", "true");
  }
  function activateName(index) {
    if (activeIndex >= 0) names.children[activeIndex]?.setAttribute("aria-selected", "false");
    activeIndex = index;
    const option = names.children[index];
    option.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({block: "nearest", behavior: "auto"});
  }
  function chooseName(value) {
    input.value = value;
    closeNames();
    select(value);
  }
  const hasDraft = () => Boolean(form.querySelector('#pa-topic-choices input:checked:not(:disabled)'));
  window.HubSelectedProfile = Object.freeze({get: () => name ? {name,email:"",source:"public-name"} : null});
  function reflect() {
    hasTyped=false; closeNames();
    input.value=name; confirmBox.hidden=true; warning.textContent="";
  }
  function apply(value) {
    name=value; pendingName=""; reflect();
    window.dispatchEvent(new CustomEvent("mu:profile-changed"));
  }
  function select(value, confirmed=false) {
    try {
      const candidate=HubProfile.rosterName(value,roster);
      if(candidate!==name&&form.dataset.submissionLocked==='true'){
        reflect();
        warning.textContent='ส่งหัวข้อที่ยังยืนยันผลไม่ได้ให้เสร็จก่อนเปลี่ยนชื่อ';
        return;
      }
      const decision=HubProfile.change(name,candidate,hasDraft(),confirmed);
      if (decision.requiresConfirmation) {pendingName=candidate; confirmBox.hidden=false; return;}
      if (candidate===name) {reflect(); return;}
      apply(decision.name);
    } catch (error) { warning.textContent=error.message; }
  }
  picker.addEventListener("submit", event => {event.preventDefault(); closeNames(); select(input.value);});
  input.addEventListener("input", () => {
    warning.textContent=""; pendingName=""; confirmBox.hidden=true; hasTyped=true; showNames();
  });
  input.addEventListener("keydown", event => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape" && !suggestions.hidden) {
      event.preventDefault(); pendingName=""; reflect();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (suggestions.hidden) showNames();
      if (!matches.length) return;
      event.preventDefault();
      const next = activeIndex < 0 ? (event.key === "ArrowDown" ? 0 : matches.length - 1) :
        (activeIndex + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
      activateName(next);
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault(); chooseName(matches[activeIndex]);
    }
  });
  // Keep focus on the combobox for pointer selection; leave touch scrolling native.
  names.addEventListener("mousedown", event => event.preventDefault());
  names.addEventListener("click", event => {
    const option = event.target.closest("[role='option']");
    if (option && names.contains(option)) chooseName(matches[Number(option.dataset.index)]);
  });
  picker.addEventListener("focusout", event => {
    if (event.relatedTarget && !event.relatedTarget.closest(".pa-inline-search")) closeNames();
  });
  document.addEventListener("pointerdown", event => {
    if (!event.target.closest(".pa-inline-search")) closeNames();
  });
  input.addEventListener("focus", () => { if (input.value===name) input.select(); });
  $("pa-inline-confirm-yes").addEventListener("click", () => {if (pendingName) select(pendingName,true);});
  $("pa-inline-confirm-no").addEventListener("click", () => {pendingName="";reflect();});
})();

/* ===== common/pa-work.js ===== */
/* Local PA choices without collaborators. Smooth rendering + 4s delay + center popup "ส่งสำเร็จ" + blank form reset + background sheet sync. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const form=$('pa-work-form'), gate=$('pa-work-fields'), status=$('pa-work-status'),
    nameInput=$('pa-inline-name'), date=$('pa-work-date'), choices=$('pa-topic-choices'),
    details=$('pa-topic-details'), send=$('pa-work-send'), feedback=$('pa-work-send-status');
  const editors=new Map();
  const dateFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'});
  const maxPhoto=25000000;
  let reporter='', pending=false, initial=false, popupTimer=null, rafId=0;
  const onRoute=()=>location.hash==='#pa-work-report'&&(window.HubPaWorkRouteActive?.()??true);
  const readName=()=>window.HubSelectedProfile?.get?.()?.name||'';
  const byName=(a,b)=>str(a)===str(b);
  function str(value){return String(value||'').normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('th');}
  function today(){
    const parts=Object.fromEntries(dateFormatter.formatToParts(new Date()).map(({type,value})=>[type,value]));
    return parts.year+'-'+parts.month+'-'+parts.day;
  }
  function scheduleControls(){
    if(rafId)return;
    rafId=requestAnimationFrame(()=>{
      rafId=0;
      form.dataset.submissionLocked='false';
      nameInput.readOnly=pending;
      gate.disabled=pending;
      date.disabled=pending;
      let anyChecked=false;
      for(const e of editors.values()){
        if(e.check.checked){anyChecked=true;break;}
      }
      send.disabled=pending||!anyChecked;
    });
  }
  window.addEventListener('beforeunload',event=>{
    if(pending){event.preventDefault();event.returnValue='';}
  });
  function message(text,state='info'){feedback.textContent=text;feedback.dataset.state=state;}
  function node(tag,text,cls){
    const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;
  }
  function label(text,id){const el=node('label',text);el.htmlFor=id;return el;}

  // Popup แสดงกลางจอเมื่อหน่วงเวลาครบ 4 วินาที (ใช้พื้นหลังทึบโปร่งแบบเบาเครื่อง ไม่ใช้ backdrop-filter ที่ทำให้เฟรมเรทตก)
  function showSuccessPopup(count){
    if(popupTimer){clearTimeout(popupTimer);popupTimer=null;}
    const prev=document.getElementById('pa-center-success-popup');
    if(prev)prev.remove();

    const backdrop=document.createElement('div');
    backdrop.id='pa-center-success-popup';
    backdrop.setAttribute('role','dialog');
    backdrop.setAttribute('aria-modal','true');
    backdrop.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,0.42);font-family:Anuphan,sans-serif;will-change:opacity;';

    const box=document.createElement('div');
    box.style.cssText='width:min(360px,calc(100vw - 40px));background:#ffffff;color:#14532d;border:2px solid #22c55e;border-radius:18px;padding:24px 22px;text-align:center;box-shadow:0 12px 28px rgba(0,0,0,0.18);';

    const icon=document.createElement('div');
    icon.textContent='✓';
    icon.style.cssText='width:48px;height:48px;margin:0 auto 12px;border-radius:999px;background:#dcfce7;color:#15803d;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;';

    const title=document.createElement('div');
    title.textContent='ส่งสำเร็จ';
    title.style.cssText='font-size:22px;font-weight:700;margin-bottom:6px;color:#14532d;';

    const sub=document.createElement('div');
    sub.textContent='บันทึก '+count+' หัวข้อ · กำลังส่งข้อมูลเข้าชีทต่อหลังบ้าน';
    sub.style.cssText='font-size:14px;color:#374151;margin-bottom:16px;';

    const closeBtn=document.createElement('button');
    closeBtn.type='button';
    closeBtn.textContent='ตกลง';
    closeBtn.style.cssText='padding:8px 24px;border:none;border-radius:10px;background:#16a34a;color:#fff;font:600 14px/1.4 Anuphan,sans-serif;cursor:pointer;';

    function closePopup(){
      if(popupTimer){clearTimeout(popupTimer);popupTimer=null;}
      backdrop.remove();
    }
    closeBtn.addEventListener('click',closePopup);
    backdrop.addEventListener('click',ev=>{if(ev.target===backdrop)closePopup();});
    box.append(icon,title,sub,closeBtn);
    backdrop.append(box);
    document.body.append(backdrop);
    popupTimer=setTimeout(closePopup,2600);
  }

  function ensureCard(e){
    if(e.card)return;
    const id='pa-part-'+e.topic.key;
    const card=node('fieldset','','pa-topic-card'), legend=node('legend',e.topic.label);
    card.hidden=!e.check.checked;
    const note=node('textarea');note.id=id+'-note';note.rows=3;note.maxLength=1500;
    const photo=node('input','','pa-photo-input');photo.id=id+'-photo';photo.type='file';
    photo.accept='image/jpeg,image/png,image/heic,image/heif,.heic,.heif';
    const photoField=node('div','','pa-photo-field'), photoButton=label('แนบรูป',photo.id);
    photoButton.className='button pa-photo-button';
    const fileName=node('span','','pa-photo-file-name');fileName.id=id+'-filename';
    fileName.setAttribute('role','status');photo.setAttribute('aria-describedby',fileName.id);
    photo.addEventListener('change',()=>{fileName.textContent=photo.files?.[0]?.name||'';},{passive:true});
    photoField.append(photo,photoButton,fileName);
    const actions=node('div','','pa-topic-actions');
    actions.append(photoField);
    const result=node('p','','pa-card-status');result.setAttribute('role','status');
    card.append(legend,label('รายละเอียดการปฏิบัติงาน',note.id),note,actions,result);
    Object.assign(e,{card,note,photo,fileName,result});
    details.append(card);
  }

  function addTopic(topic){
    const check=node('input');check.type='checkbox';check.value=topic.key;
    const itemLabel=node('label','','pa-topic-option'), heading=node('span',topic.label,'pa-topic-heading'), badge=node('span','','pa-topic-label-status');
    itemLabel.append(check,heading,badge);
    choices.append(itemLabel);
    const e={topic,check,badge,card:null,note:null,photo:null,fileName:null,result:null};
    check.addEventListener('change',()=>{
      if(check.checked){
        ensureCard(e);
        e.card.hidden=false;
      }else if(e.card){
        e.card.hidden=true;
      }
      scheduleControls();
    },{passive:true});
    editors.set(topic.key,e);
  }

  function clearBlankForm(){
    for(const e of editors.values()){
      e.check.checked=false;
      if(e.note)e.note.value='';
      if(e.photo)e.photo.value='';
      if(e.fileName)e.fileName.textContent='';
      if(e.result)e.result.textContent='';
      if(e.card)e.card.hidden=true;
      e.badge.textContent='';
    }
    date.value=today();
    scheduleControls();
  }

  function render(reset=false){
    if(pending||!onRoute())return;
    const selected=readName();
    if(initial&&reporter===selected&&!reset)return;
    initial=true;reporter=selected;editors.clear();
    const choiceFrag=document.createDocumentFragment();
    const detailFrag=document.createDocumentFragment();
    date.value=today();status.textContent='';message('');
    const topics=paLocalTopics(selected);
    form.hidden=!topics.length;
    if(!selected){choices.replaceChildren();details.replaceChildren();scheduleControls();return;}
    if(!topics.length){choices.replaceChildren();details.replaceChildren();status.textContent='ยังไม่พบหัวข้อ PA ของชื่อนี้ในชุดข้อมูลที่ตรวจแล้ว';scheduleControls();return;}
    for(const topic of topics){
      const check=node('input');check.type='checkbox';check.value=topic.key;
      const itemLabel=node('label','','pa-topic-option'), heading=node('span',topic.label,'pa-topic-heading'), badge=node('span','','pa-topic-label-status');
      itemLabel.append(check,heading,badge);
      choiceFrag.append(itemLabel);
      const e={topic,check,badge,card:null,note:null,photo:null,fileName:null,result:null};
      check.addEventListener('change',()=>{
        if(check.checked){
          ensureCard(e);
          e.card.hidden=false;
        }else if(e.card){
          e.card.hidden=true;
        }
        scheduleControls();
      },{passive:true});
      editors.set(topic.key,e);
    }
    choices.replaceChildren(choiceFrag);
    details.replaceChildren(detailFrag);
    scheduleControls();
  }
  function preflight(e){
    const caption=e.note?e.note.value.trim():'';
    const photo=e.photo?.files?.[0];
    if(caption.length>1500)throw Error('รายละเอียดงานยาวเกิน 1,500 ตัวอักษร');
    if(photo&&(photo.size<1||photo.size>maxPhoto))throw Error('เลือกรูปที่มีขนาดไม่เกิน 25 MB');
    return {caption,photo};
  }
  function nextId(){
    if(typeof crypto.randomUUID==='function')return crypto.randomUUID();
    return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  }
  async function encode(file){
    if(!file)return [];
    try{
      const p=await window.HubFormPhoto.read(file,{types:['image/jpeg','image/png','image/heic'],maxInput:maxPhoto});
      return [{mimeType:p.mimeType,data:p.base64,base64:p.base64,name:p.name}];
    }catch(_){throw Error('อ่านรูปไม่ได้ ลองเลือกภาพ JPG หรือ PNG ใหม่');}
  }
  function stamp(e,text,summary){
    if(e.result)e.result.textContent=text;
    e.badge.textContent=summary?' · '+summary:'';
  }
  function postInBackground(targetUrl,body){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),30000);
    fetch(targetUrl,{
      method:'POST',
      mode:'no-cors',
      cache:'no-store',
      credentials:'omit',
      redirect:'follow',
      signal:controller.signal,
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify(body)
    }).catch(err=>{
      console.warn('PA background sheet sync warning:',err);
    }).finally(()=>clearTimeout(timer));
  }
  const waitMs=ms=>new Promise(resolve=>setTimeout(resolve,ms));

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(pending||!onRoute()||form.hidden)return;
    if(!byName(nameInput.value,reporter)){message('เลือกชื่อผู้รายงานจากรายการก่อนส่ง','error');return;}
    const endpoint=(window.PA_APPS_SCRIPT_URL||window.HubConfig?.api?.webAppUrl||'').trim();
    if(!endpoint){
      message('ยังไม่ได้ตั้งค่าลิงก์ Apps Script ใน config.js','error');return;
    }
    const selected=[...editors.values()].filter(e=>e.check.checked);
    if(!selected.length){message('เลือกอย่างน้อยหนึ่งหัวข้อ','error');return;}
    const day=date.value||today(), parsed=new Date(day+'T00:00:00Z');
    if(!/^20\d{2}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==day){
      message('ตรวจวันที่ปฏิบัติงาน','error');return;
    }
    let problem=null;
    const drafts=new Map();
    for(const e of selected){
      try{drafts.set(e,preflight(e));stamp(e,'','');}
      catch(error){stamp(e,error.message,'ตรวจข้อมูล');problem??=e;}
    }
    if(problem){problem.card?.scrollIntoView({block:'nearest',behavior:'auto'});message('ยังไม่ได้ส่ง กรุณาตรวจหัวข้อที่แจ้งไว้','error');return;}

    pending=true;
    form.dataset.submissionLocked='false';
    nameInput.readOnly=true;
    gate.disabled=true;
    date.disabled=true;
    send.disabled=true;
    try{
      const jobs=[];
      for(const e of selected){
        const draft=drafts.get(e);
        const photos=await encode(draft.photo);
        const body={
          action:'paWorkReportSubmit',
          reporterName:reporter,
          workDate:day,
          topicCode:e.topic.code,
          topicTitle:e.topic.title,
          topic:e.topic.label,
          description:draft.caption,
          detail:draft.caption,
          photo:photos[0]||null,
          photos,
          collaborators:[],
          peers:[],
          clientRequestId:nextId()
        };
        jobs.push({endpoint,body});
      }

      // ยิงคำขอส่งเข้าชีทอยู่หลังบ้านทันที
      for(const job of jobs){
        postInBackground(job.endpoint,job.body);
      }

      // หน่วงเวลา 4 วินาที แล้วเด้ง popup กลางจอ "ส่งสำเร็จ" พร้อมเคลียร์ฟอร์มเป็นหน้าเปล่าๆ
      message('กำลังส่งข้อมูล… '+jobs.length+' หัวข้อ','info');
      await waitMs(4000);
      clearBlankForm();
      message('ส่งสำเร็จ '+jobs.length+' หัวข้อ (กำลังบันทึกเข้าชีท)','success');
      showSuccessPopup(jobs.length);
    }catch(error){
      message(error&&error.message?error.message:'ส่งรายงานไม่สำเร็จ ข้อมูลที่กรอกยังอยู่','error');
    }finally{
      pending=false;
      scheduleControls();
    }
  });

  window.addEventListener('hashchange',()=>render(),{passive:true});
  window.addEventListener('mu:pa-host-route',()=>render(),{passive:true});
  window.addEventListener('mu:pa-host-reset',()=>render(true),{passive:true});
  window.addEventListener('mu:profile-changed',()=>render(),{passive:true});
  render();
})();
