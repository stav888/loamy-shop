(()=>{'use strict';
/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function bez(x1,y1,x2,y2){const cx=3*x1,bx=3*(x2-x1)-cx,ax=1-cx-bx,cy=3*y1,by=3*(y2-y1)-cy,ay=1-cy-by;
  const X=t=>((ax*t+bx)*t+cx)*t, Y=t=>((ay*t+by)*t+cy)*t;
  return x=>{if(x<=0)return 0;if(x>=1)return 1;let t=x;for(let i=0;i<8;i++){const e=X(t)-x;if(Math.abs(e)<1e-5)break;const d=(3*ax*t+2*bx)*t+cx;if(Math.abs(d)<1e-6)break;t-=e/d}
    let lo=0,hi=1;if(t<0||t>1){t=x;for(let i=0;i<20;i++){const v=X(t);if(v<x)lo=t;else hi=t;t=(lo+hi)/2}}return Y(t)}}
const E_DROP=bez(.34,.08,.22,1), E_OPEN=bez(.36,0,.1,1), E_B=bez(.45,0,.3,1), E_TOTE=bez(.32,.06,.3,1.09);
const E_LOOK=t=>.6*E_OPEN(t)+.4*E_B(t), E_IN=bez(.5,0,.9,.6), E_LIN=t=>t;

/* ---------- data ---------- */
const G=[
['Tuxedo Jacket','Jackets',640,'Virgin wool, satin lapels',['46','48','50','52'],'50','Black wool barathea, satin peak lapels, / one button, besom pockets','The jacket for the first dance, / cut sharp and lined in silk.','Black wool barathea. Satin peak lapels.',262,0,['g0f',0,0,719,1042],['g0b',0,0,630,1026],{t:'y',y:0}],
['Dress Shirt','Shirts',120,'100% cotton',['38','39','40','41'],'40','Crisp white poplin, spread collar, / hidden placket, double cuffs','A shirt that stays sharp from the vows / to the last song of the night.','White cotton poplin. Spread collar, hidden placket.',250,0,['g3f',0,0,734,1015],['g3b',0,0,708,1013],{t:'y',y:0}],
['Tuxedo Trouser','Trousers',210,'Virgin wool',['46','48','50','52'],'48','Black wool, satin side stripe, / flat front, straight leg','A straight trouser with a quiet satin stripe, / made to match the jacket.','Black wool. Satin side stripe, flat front.',345,1,['g4f',0,0,376,1102],['g4b',0,0,342,1100],{t:'y',y:0}],
['Lace Bridal Gown','Gowns',1450,'Lace, tulle, silk lining',['XS','S','M','L'],'S','Ivory lace bodice, thin straps, / layered tulle skirt, sweep train','A gown that moves like a cloud, / lace on top, tulle all the way down.','Ivory lace and tulle. Thin straps, soft train.',410,1,['g2f',0,0,729,1086],['g2b',0,0,712,1084],{t:'y',y:0}],
['Silk Waistcoat','Vests',170,'100% silk',['46','48','50','52'],'50','Dusty blue silk, V neckline, / five buttons, welt pockets','A touch of colour under the jacket, / in a silk that catches the light.','Dusty blue silk. Five buttons, two pockets.',235,0,['g5f',0,0,530,917],['g5b',0,0,565,924],{t:'y',y:0}],
['Navy Suit Jacket','Jackets',390,'Wool blend',['46','48','50','52'],'50','Navy wool blend, notch lapels, / two buttons, half lined','A guest jacket that looks right / in a garden, a church or a barn.','Navy wool blend. Notch lapels, two buttons.',262,0,['g8f',0,0,647,932],['g8b',0,0,584,922],{t:'y',y:0}],
['Linen Wide Trouser','Trousers',165,'Linen blend',['XS','S','M','L'],'S','Warm cream linen blend, high waist, / double pleats, wide leg','A wide trouser that breathes / on the warmest afternoon.','Cream linen blend. High waist, wide leg.',345,1,['g10f',0,0,471,1085],['g10b',0,0,436,1084],{t:'y',y:0}],
['Ivory Dinner Jacket','Jackets',480,'Wool, silk lining',['46','48','50','52'],'50','Ivory wool, shawl collar, / one button, silk lining','A summer classic for the groom / and the groomsmen who stand beside him.','Ivory wool. Shawl collar, silk lining.',262,0,['g1f',0,0,677,978],['g1b',0,0,599,959],{t:'y',y:0}],
['Bridesmaid Dress','Dresses',230,'Chiffon, lined',['XS','S','M','L'],'S','Sage green chiffon, V neckline, / thin straps, floor length','A floaty dress that dances well, / in a green that suits every season.','Sage green chiffon. V neckline, floor length.',420,1,['g6f',0,0,532,1075],['g6b',0,0,556,1088],{t:'y',y:0}],
['Blush Midi Dress','Dresses',185,'Crepe, lined',['XS','S','M','L'],'M','Blush pink crepe, fitted bodice, / short sleeves, pleated skirt','A guest dress for the ceremony, / the toasts and the dance floor.','Blush crepe. Fitted bodice, pleated skirt.',385,1,['g7f',0,0,449,1005],['g7b',0,0,442,977],{t:'y',y:0}],
['Satin Blouse','Tops',130,'100% satin',['XS','S','M','L'],'S','Champagne satin, soft bow collar, / long sleeves, covered buttons','A blouse that dresses up / with a skirt or wide trousers.','Champagne satin. Soft bow collar.',250,0,['g9f',0,0,605,843],['g9b',0,0,598,843],{t:'y',y:0}],
['Lace Bolero','Cover-ups',140,'Cotton lace',['XS','S','M','L'],'S','Ivory cotton lace, cropped cut, / three-quarter sleeves','A light cover for the church, / the breeze and the evening chill.','Ivory lace. Cropped, with three-quarter sleeves.',215,0,['g11f',0,0,678,745],['g11b',0,0,794,755],{t:'y',y:0}]
].map((a,i)=>({i,n:a[0],c:a[1],p:a[2],comp:a[3],sz:a[4],sel:a[5],mat:a[6],tx:a[7],st:a[8],rh:a[9],tall:a[10],f:a[11],b:a[12],clip:a[13]}));
const LK=[
{pc:[0,1,2],who:'HIM',f:['m0f',0,0,359,1158],fc:179.5,k:['m0k',0,0,634,1158],kc:180.0,nm:'a groom in a black tuxedo with a bow tie and a white boutonniere'},
{pc:[3,11],who:'HER',f:['m1f',0,0,379,1089],fc:192.0,k:['m1k',0,0,431,1089],kc:243.5,nm:'a bride in a lace wedding gown and a long veil with a bouquet of roses'},
{pc:[8],who:'HER',f:['m2f',0,0,338,1102],fc:155.5,k:['m2k',0,0,450,1102],kc:252.0,nm:'a bridesmaid in a sage green chiffon dress with a posy of eucalyptus'},
{pc:[5,1,6],who:'HIM',f:['m3f',0,0,409,1153],fc:205.5,k:['m3k',0,0,385,1153],kc:192.0,nm:'a wedding guest in a navy suit and a white shirt carrying a gift box'},
{pc:[9],who:'HER',f:['m4f',0,0,370,1142],fc:184.5,k:['m4k',0,0,364,1142],kc:199.0,nm:'a wedding guest in a blush pink midi dress with a clutch bag'},
{pc:[7,4,2],who:'HIM',f:['m5f',0,0,353,1165],fc:176.0,k:['m5k',0,0,350,1165],kc:174.5,nm:'a groomsman in an ivory dinner jacket and a dusty blue waistcoat'}
];
const NUM=['ONE','TWO','THREE'];
const eur=n=>'€'+n;
/* ---------- language ---------- */
const HE={
G:[
{n:"ז'קט טוקסידו",c:"ז'קטים",comp:"צמר וירג'ין, דשי סאטן",mat:"ברטה צמר שחור, דשי סאטן מחודדים, / כפתור אחד, כיסי פתח",tx:"הז'קט לריקוד הראשון, / גזרה חדה ובטנת משי.",st:"ברטה צמר שחור. דשי סאטן מחודדים."},
{n:"חולצה מכופתרת",c:"חולצות",comp:"100% כותנה",mat:"פופלין לבן חד, צווארון רחב, / סטרפה סמויה, חפתים כפולים",tx:"חולצה שנשארת חדה מהנדרים / ועד השיר האחרון בלילה.",st:"פופלין כותנה לבן. צווארון רחב, סטרפה סמויה."},
{n:"מכנסי טוקסידו",c:"מכנסיים",comp:"צמר וירג'ין",mat:"צמר שחור, פס סאטן בצד, / חזית חלקה, רגל ישרה",tx:"מכנס ישר עם פס סאטן שקט, / תפור להתאים לז'קט.",st:"צמר שחור. פס סאטן בצד, חזית חלקה."},
{n:"שמלת כלה מתחרה",c:"שמלות כלה",comp:"תחרה, טול, בטנת משי",mat:"מחוך תחרה בגוון שנהב, כתפיות דקות, / חצאית טול שכבתית, שובל",tx:"שמלה שנעה כמו ענן, / תחרה למעלה וטול עד למטה.",st:"תחרה וטול בגוון שנהב. כתפיות דקות, שובל רך."},
{n:"אפודת משי",c:"אפודות",comp:"100% משי",mat:"משי כחול מאובק, מחשוף V, / חמישה כפתורים, כיסי פתח",tx:"נגיעת צבע מתחת לז'קט, / במשי שתופס את האור.",st:"משי כחול מאובק. חמישה כפתורים, שני כיסים."},
{n:"ז'קט חליפה נייבי",c:"ז'קטים",comp:"תערובת צמר",mat:"תערובת צמר נייבי, דשים רגילים, / שני כפתורים, חצי בטנה",tx:"ז'קט לאורחים שנראה נכון / בגן, בכנסייה או באסם.",st:"תערובת צמר נייבי. דשים רגילים, שני כפתורים."},
{n:"מכנסי פשתן רחבים",c:"מכנסיים",comp:"תערובת פשתן",mat:"תערובת פשתן בצבע קרם חמים, מותן גבוה, / קפלים כפולים, רגל רחבה",tx:"מכנס רחב שנושם / גם בצהריים הכי חמים.",st:"תערובת פשתן בצבע קרם. מותן גבוה, רגל רחבה."},
{n:"ז'קט ערב שנהב",c:"ז'קטים",comp:"צמר, בטנת משי",mat:"צמר שנהב, צווארון צעיף, / כפתור אחד, בטנת משי",tx:"קלאסיקה של הקיץ לחתן / ולשושבינים שעומדים לצידו.",st:"צמר שנהב. צווארון צעיף, בטנת משי."},
{n:"שמלת שושבינה",c:"שמלות",comp:"שיפון, מבוטנת",mat:"שיפון ירוק מרווה, מחשוף V, / כתפיות דקות, אורך רצפה",tx:"שמלה קלילה שרוקדת יפה, / בירוק שמתאים לכל עונה.",st:"שיפון ירוק מרווה. מחשוף V, אורך רצפה."},
{n:"שמלת מידי ורודה",c:"שמלות",comp:"קרפ, מבוטנת",mat:"קרפ ורוד עדין, מחוך מותאם, / שרוולים קצרים, חצאית פליסה",tx:"שמלה לאורחת בטקס, / בנאומים ועל רחבת הריקודים.",st:"קרפ ורוד עדין. מחוך מותאם, חצאית פליסה."},
{n:"חולצת סאטן",c:"חולצות",comp:"100% סאטן",mat:"סאטן שמפניה, צווארון פפיון רך, / שרוולים ארוכים, כפתורים מכוסים",tx:"חולצה שמתלבשת יפה / עם חצאית או מכנסיים רחבים.",st:"סאטן שמפניה. צווארון פפיון רך."},
{n:"בולרו תחרה",c:"כיסויי כתפיים",comp:"תחרת כותנה",mat:"תחרת כותנה בגוון שנהב, גזרה קצרה, / שרוולי שלושה רבעים",tx:"כיסוי קל לכנסייה, / לרוח ולקור של הערב.",st:"תחרה בגוון שנהב. גזרה קצרה, שרוולי שלושה רבעים."}
],
LK:["חתן בטוקסידו שחור עם עניבת פפיון ופרח בדש","כלה בשמלת תחרה ובצעיף ארוך עם זר ורדים","שושבינה בשמלת שיפון ירוקה עם זר אקליפטוס","אורח חתונה בחליפה נייבי וחולצה לבנה עם קופסת מתנה","אורחת חתונה בשמלת מידי ורודה עם תיק קטן","שושבין בז'קט ערב שנהב ואפודה כחולה מאובקת"],
NUM:["פריט אחד","שני פריטים","שלושה פריטים"],
UI:{"Tote":"סל","Menu":"תפריט","The Rail":"הקולב","The Looks":"הלוקים","Wedding season, 2027":"עונת החתונות, 2027","Fourteen Linden Lane, Evermore":"רחוב לינדן 14, אברמור","Pick a piece to lift it clear.":"בחרו פריט כדי להרים אותו.","Turn it to see the stitching.":"סובבו כדי לראות את התפרים.","Pull the rail to see what else.":"גררו את הקולב כדי לראות עוד.","Hang it back":"החזר לקולב","Size":"מידה","Add to tote":"הוסף לסל","See the back":"ראה גב","See the front":"ראה חזית","Drag sideways to flip the garment.":"גררו הצידה כדי להפוך את הבגד.","Esc puts it on rail.":"Esc מחזיר לקולב.","← Drag to see the full rail →":"← גררו כדי לראות את כל הקולב →","Adding":"מוסיף","Added":"נוסף","Add":"הוסף","Back":"גב","Front":"חזית","Add the whole kit":"הוסף את כל הסט","VIEW":"צפה","DRAG":"גרור","TURN":"סובב","ADD":"הוסף","HIM":"לו","HER":"לה","Your tote":"הסל שלך","Close":"סגור","Remove":"הסר","Total":"סה\"כ","Checkout":"לתשלום","Your tote is empty.":"הסל ריק.","Demo store: checkout is not connected.":"חנות הדגמה: התשלום אינו מחובר.","Wedding wear":"בגדי חתונה","Wedding wear for the groom, the bride and every guest. Take it down from the rail, turn it over and drop it into the tote.":"בגדי חתונה לחתן, לכלה ולכל אורח. מורידים מהקולב, הופכים ומכניסים לסל.","Language":"שפה","Views":"תצוגות","Look":"לוק","Size, ":"מידה, ","Add {n} to tote":"הוסף את {n} לסל","The wedding party":"מסיבת החתונה","Tote, {c} items":"סל, {c} פריטים"}
};
let LANG='en';try{LANG=localStorage.getItem('vows-lang')==='he'?'he':'en'}catch(_){}
const tr=s=>LANG==='he'&&HE.UI[s]||s;
const gx=(g,k)=>LANG==='he'?HE.G[g.i][k]:g[k];
const lookAria=i=>LANG==='he'?`${tr('Look')} ${i+1}: ${HE.LK[i]}`:'Look '+(i+1)+': '+LK[i].nm;
const SHEET={"g0f": 719, "g0g": 719, "g0h": 719, "g0b": 630, "u0": 492, "g3f": 734, "g3g": 734, "g3h": 734, "g3b": 708, "u3": 492, "g4f": 376, "g4g": 376, "g4h": 376, "g4b": 342, "u4": 492, "g2f": 729, "g2g": 729, "g2h": 729, "g2b": 712, "u2": 492, "g5f": 530, "g5g": 530, "g5h": 530, "g5b": 565, "u5": 492, "g8f": 647, "g8g": 647, "g8h": 647, "g8b": 584, "u8": 492, "g10f": 471, "g10g": 471, "g10h": 471, "g10b": 436, "u10": 492, "g1f": 677, "g1g": 677, "g1h": 677, "g1b": 599, "u1": 492, "g6f": 532, "g6g": 532, "g6h": 532, "g6b": 556, "u6": 492, "g7f": 449, "g7g": 449, "g7h": 449, "g7b": 442, "u7": 492, "g9f": 605, "g9g": 605, "g9h": 605, "g9b": 598, "u9": 492, "g11f": 678, "g11g": 678, "g11h": 678, "g11b": 794, "u11": 492, "m0f": 359, "m0k": 634, "m1f": 379, "m1k": 431, "m2f": 338, "m2k": 450, "m3f": 409, "m3k": 385, "m4f": 370, "m4k": 364, "m5f": 353, "m5k": 350};
const UFILE=["u0", "u3", "u4", "u2", "u5", "u8", "u10", "u1", "u6", "u7", "u9", "u11"],UBOX=[[492, 521], [492, 392], [492, 500], [492, 429], [492, 522], [492, 354], [492, 477], [492, 496], [492, 515], [492, 494], [492, 522], [492, 328]];
const TOTEBOX=[72,16,976,1324];

/* ---------- state ---------- */
const root=document.documentElement, body=document.body;
const shed=$('#shed'), track=$('#track'), railEl=$('#rail'), looks=$('#looks'), stage=$('#stage'), panel=$('#panel'), tl=$('#tl');
let W=0,H=0,u=1,compact=false,dpr=Math.min(devicePixelRatio||1,2);
const BM={}; // bitmaps
const S={busy:false,next:null,open:null,ready:false,resizeQ:false,hover:false};
const CART=[3,0,1,2].map(gi=>({gi,sz:G[gi].sel,q:1}));
let railY=152, P=26; // P: shadow padding (css px)
const O=G.map(g=>({g,i:g.i,x:0,w:0,h:0,s:1,wb:0,hb:0,face:0,sw:null,ready:false,pieces:null}));

/* ---------- animation loop ---------- */
const tweens=new Set(); const sws=new Set(); let raf=0,lastT=0;
function kick(){if(!raf){lastT=performance.now();raf=requestAnimationFrame(frame)}}
function tw(dur,ease,fn,delay=0){return new Promise(res=>{if(RM){dur=0;delay=0}tweens.add({el:0,dur:dur*1000,delay:delay*1000,ease:ease||E_LIN,fn,res,started:false});kick()})}
const sleep=s=>tw(s,null,null);
const R={pos:0,target:0,vel:0,drag:false,max:0,prev:0,speed:0};
const CUR={x:-99,y:-99,tx:-99,ty:-99,on:false};
const hooks=[];
function frame(now){
  raf=0;let dt=Math.min((now-lastT)/1000,.034);lastT=now;let active=false;
  const dtm=dt*1000;
  for(const t of [...tweens]){
    if(t.delay>0){t.delay-=dtm;if(t.delay>0){active=true;continue}t.el=-t.delay;t.delay=0}else t.el+=dtm;
    const p=t.dur>0?Math.min(1,t.el/t.dur):1;
    if(t.fn)t.fn(t.ease(p),p);
    if(p>=1){tweens.delete(t);t.res()}else active=true;
  }
  if(tweens.size)active=true;
  // rail
  if(!S.open&&S.open!==0||true){
    if(R.drag){R.pos+=(R.target-R.pos)*(1-Math.exp(-26*dt))}
    else{
      if(Math.abs(R.vel)>1){R.target=clamp(R.target+R.vel*dt,0,R.max);R.vel*=Math.exp(-3.4*dt);if(R.target<=0||R.target>=R.max)R.vel=0}else R.vel=0;
      R.pos+=(R.target-R.pos)*(1-Math.exp(-14*dt));
    }
    if(Math.abs(R.target-R.pos)<.05&&!R.drag&&!R.vel)R.pos=R.target;
    R.speed=dt>0?(R.pos-R.prev)/dt/u:0;R.prev=R.pos;
    if(R.pos!==R.lastApplied){track.style.transform=`translate3d(${-R.pos}px,0,0)`;R.lastApplied=R.pos}
    if(R.drag||R.vel||R.pos!==R.target||Math.abs(R.speed)>.5)active=true;
  }
  // swingers
  for(const s of sws){
    const push=s.rail?-clamp(R.speed*.62,-520,520):0;
    if(Math.abs(s.a)<.02&&Math.abs(s.v)<.02&&Math.abs(push)<1){if(s.a||s.v){s.a=0;s.v=0;s.el.style.transform=''}if(!s.rail||!active)continue;continue}
    s.v+=(-68*s.a-7.2*s.v+push)*dt;s.a=clamp(s.a+s.v*dt,-11,11);
    s.el.style.transform=`rotate(${s.a.toFixed(3)}deg)`;active=true;
  }
  // cursor
  if(CUR.on||Math.hypot(CUR.tx-CUR.x,CUR.ty-CUR.y)>.3){
    const k=1-Math.exp(-13*dt);CUR.x+=(CUR.tx-CUR.x)*k;CUR.y+=(CUR.ty-CUR.y)*k;
    curEl.style.transform=`translate3d(${CUR.x}px,${CUR.y}px,0)`;
    if(Math.hypot(CUR.tx-CUR.x,CUR.ty-CUR.y)>.3)active=true;
  }
  for(const h of hooks)h(dt);
  if(active)raf=requestAnimationFrame(frame);
}
function mkSw(el,rail){const s={el,a:0,v:0,rail:!!rail};sws.add(s);return s}
function kickSw(s,v){if(RM)return;s.v+=v;kick()}

/* ---------- loader ---------- */
let worker=null;const jobsCb=new Map();let jid=0;
try{worker=new Worker('worker.js');worker.onmessage=e=>{const d=e.data,j=jobsCb.get(d.id);if(!j)return;
  if(d.error){failAll();return}
  if(d.key)j.cb(d.key,d.bm);if(d.done){jobsCb.delete(d.id);j.res()}};worker.onerror=()=>failAll();}catch(e){worker=null}
function failAll(){try{worker&&worker.terminate()}catch(_){}worker=null;const js=[...jobsCb.values()];jobsCb.clear();js.forEach(j=>j.fallback())}
async function cutMain(url,nominalW,jobs,cb){
  const img=new Image();img.crossOrigin='anonymous';img.src=url;await img.decode();const k=img.naturalWidth/nominalW;
  for(const j of jobs){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(j.w));c.height=Math.max(1,Math.round(j.h));
    const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,j.box[0]*k,j.box[1]*k,(j.box[2]-j.box[0])*k,(j.box[3]-j.box[1])*k,0,0,c.width,c.height);
    cb(j.key,await createImageBitmap(c));await new Promise(r=>setTimeout(r,0))}
}
function cut(file,nominal,jobs,cb){
  const url=new URL(file,location.href).href;
  return new Promise(res=>{
    const fb=()=>cutMain(url,nominal,jobs,cb).then(res,res);
    if(!worker)return fb();
    const id=++jid;jobsCb.set(id,{cb,res,fallback:fb});
    worker.postMessage({id,url,nominalW:nominal,jobs});
  });
}
const fileOf=(sh,half)=>(sh==='to'?'a/to':'a2/'+sh)+(half&&sh!=='to'?'_h':'')+'.webp';
function gJobs(face,stage2){ // face 0 front,1 back
  const map={};
  for(const o of O){const g=o.g,b=face?g.b:g.f,sh=b[0];
    const D=dpr*(stage2?Math.max(1,(o.openH||o.h)/o.h):1), q0=stage2?1:.5;
    const q=Math.min(o.s*D,q0), box=b.slice(1);
    (map[sh]=map[sh]||[]).push({key:(face?'B':'F')+o.i+(stage2?'+':''),box,w:(box[2]-box[0])*q,h:(box[3]-box[1])*q});
    if(!face)for(const t of ['g','h']){const s2=sh.slice(0,-1)+t;(map[s2]=map[s2]||[]).push({key:t.toUpperCase()+o.i+(stage2?'+':''),box,w:(box[2]-box[0])*q,h:(box[3]-box[1])*q})}}
  return map;
}
function onBm(key,bm){
  const m=/^([FBGH])(\d+)(\+?)$/.exec(key);
  if(m){const i=+m[2],k=m[1]+i;if(BM[k]&&BM[k].close&&BM[k]!==bm)BM[k].close();BM[k]=bm;O[i].pieces=null;if(m[1]==='F'||m[1]==='B'){paintG(O[i]);paintPg(i);if(S.open===i)paintThumbs(i)}return}
  BM[key]=bm;
  if(key==='to')paintTote();
  if(/^[mk]\d/.test(key)||key.startsWith('M')||key.startsWith('K'))paintModel(+key.slice(1));
}
async function loadAll(){
  const t0=performance.now();
  const half=gJobs(0,false);
  await Promise.all(Object.keys(half).map(sh=>cut(fileOf(sh,true),SHEET[sh],half[sh],onBm)));
  S.ready=true;startEntrance();
  const bh=gJobs(1,false);const backP=Promise.all(Object.keys(bh).map(sh=>cut(fileOf(sh,true),SHEET[sh],bh[sh],onBm)));
  const mjobs=(face)=>{const mp={};LK.forEach((l,k)=>{const b=face?l.k:l.f,sh=b[0];const s=l.s*(face?1.012:1);const q=Math.min(s*dpr,1);const box=b.slice(1);
      (mp[sh]=mp[sh]||[]).push({key:(face?'K':'M')+k,box,w:(box[2]-box[0])*q,h:(box[3]-box[1])*q})});return mp};
  const mf=mjobs(0);
  await Promise.all(Object.keys(mf).map(sh=>cut(fileOf(sh),SHEET[sh],mf[sh],onBm)));
  const tq=Math.min(dpr*348*u/1308,1);
  await cut(fileOf('to'),2048,[{key:'to',box:TOTEBOX,w:904*tq,h:1308*tq}],onBm);
  const bq=Math.min(dpr*178*u/492,1);
  await Promise.all(UFILE.map((f,i)=>cut(fileOf(f),492,[{key:'U'+i,box:[0,0,492,UBOX[i][1]],w:492*bq,h:UBOX[i][1]*bq}],(k,bm)=>{BM[k]=bm})));
  const f2=gJobs(0,true),b2=gJobs(1,true);
  await Promise.all(Object.keys(f2).map(sh=>cut(fileOf(sh),SHEET[sh],f2[sh],onBm)));
  await Promise.all(Object.keys(b2).map(sh=>cut(fileOf(sh),SHEET[sh],b2[sh],onBm)));
  await backP;
  const mk=mjobs(1);
  await Promise.all(Object.keys(mk).map(sh=>cut(fileOf(sh),SHEET[sh],mk[sh],onBm)));
}

/* ---------- layout ---------- */
function calcU(){
  W=innerWidth;H=innerHeight;compact=W<820||H>W||H<520;
  u=compact?Math.max(.86,Math.min(W/390,H/780)):Math.min(W/1440,H/900);
  root.style.setProperty('--u',u+'px');root.classList.toggle('compact',compact);
  dpr=Math.min(devicePixelRatio||1,2);P=Math.ceil(26*u);
}
function mkCanvas(){const c=document.createElement('canvas');return c}
function buildShed(){
  track.innerHTML='';
  for(const o of O){
    const g=o.g;
    const gd=document.createElement('div');gd.className='gd';
    const b=document.createElement('button');b.className='g';b.setAttribute('aria-label',`${gx(g,'n')}, ${gx(g,'c')}, ${eur(g.p)}`);b.dataset.cur='view';
    const gi=document.createElement('div');gi.className='gi';
    const gh=document.createElement('div');gh.className='gh';
    const gc=document.createElement('div');gc.className='gc';
    o.cvF=mkCanvas();o.cvF.className='cvf';o.cvB=mkCanvas();o.cvB.className='cvb';
    gc.append(o.cvF,o.cvB);gi.append(gh,gc);b.append(gi);gd.append(b);track.append(gd);
    Object.assign(o,{gd,btn:b,gi,gh,gc});o.sw=mkSw(gi,true);o.sw.rail=true;
    b.addEventListener('click',e=>{if(S.dragged){e.preventDefault();return}gClick(o.i)});
    b.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||S.open!=null)return;if(!e.movementX)return;kickSw(o.sw,clamp(-e.movementX,-26,26)*1.5)});
    b.addEventListener('focus',()=>{if(S.open==null&&!S.busy&&b.matches(':focus-visible'))ensureVisible(o)});
  }
}
function layoutShed(){
  const k=compact?.78:1, mg=compact?18*u:45*u;
  const shedH=compact?Math.max(H,700*u):H;shed.style.height=shedH+'px';
  railY=compact?(96+Math.min(60,Math.max(0,(H-780*u)/u/3)))*u:152*u;
  railEl.style.top=railY+'px';
  for(const o of O){const g=o.g,fw=g.f[3]-g.f[1],fh=g.f[4]-g.f[2];o.h=g.rh*u*k;o.s=o.h/fh;o.w=fw*o.s;o.fbox=[fw,fh];
    o.openH=(g.tall?716:610)*u*(compact?(g.tall?332:300)/(g.tall?716:610):1);
  }
  let sum8=0;for(let i=0;i<8;i++)sum8+=O[i].w;
  const gap=compact?12*u:Math.max(6*u,(W-mg-48*u-sum8)/8);
  let x=mg;for(const o of O){o.x=x;x+=o.w+gap}
  const end=x-gap+mg;R.max=Math.max(0,end-W);R.target=clamp(R.target,0,R.max);R.pos=clamp(R.pos,0,R.max);
  for(const o of O){
    o.gd.style.cssText=`left:${o.x}px;top:${railY-4*u}px;width:${o.w}px;height:${o.h}px`;
    [o.cvF,o.cvB].forEach(c=>{c.style.left=-P+'px';c.style.top=-P+'px';c.style.width=o.w+2*P+'px';c.style.height=o.h+2*P+'px'});
    o.pieces=null;paintG(o);
  }
  $('#pill').style.display=compact?'block':'none';
}
function ensureVisible(o){const l=o.x-R.pos,r=l+o.w;const m=(compact?18:45)*u;if(l<m)R.target=clamp(R.target-(m-l),0,R.max);else if(r>W-m)R.target=clamp(R.target+(r-(W-m)),0,R.max);kick()}
function drawBm(ctx,bm,x,y,w,h,d){ctx.drawImage(bm,x,y,w,h)}
function paintG(o){
  const fb=BM['F'+o.i+'+']||BM['F'+o.i],bb=BM['B'+o.i+'+']||BM['B'+o.i];
  // prefer highest res available
  const F=BM['F'+o.i],B=BM['B'+o.i];if(!F&&!B)return;
  const g=o.g;
  const wB=(g.b[3]-g.b[1])*o.s,hB=(g.b[4]-g.b[2])*o.s;
  let d=1;if(F)d=Math.max(d,F.height/o.h);if(B)d=Math.max(d,B.height/hB);
  const cw=Math.round((o.w+2*P)*d),ch=Math.round((o.h+2*P)*d);
  const paint=(c,bm,w,h,ox)=>{
    if(!bm)return;if(c.width!==cw)c.width=cw;if(c.height!==ch)c.height=ch;
    const x=c.getContext('2d');x.clearRect(0,0,cw,ch);x.save();
    x.shadowColor='rgba(40,28,24,.26)';x.shadowBlur=11*u*d;x.shadowOffsetX=3*u*d;x.shadowOffsetY=7*u*d;
    x.drawImage(bm,(P+ox)*d,P*d,w*d,h*d);x.restore();
  };
  paint(o.cvF,F,o.w,o.h,0);paint(o.cvB,B,wB,hB,(o.w-wB)/2);
  o.d=d;o.ready=!!F;
}
function areas(o,wpx,hpx){
  const c=o.g.clip,f=wpx/460,rect=new Path2D();rect.rect(-1,-1,wpx+2,hpx+2);
  if(c.t==='p'){const pg=new Path2D();for(let k=0;k<c.p.length;k+=2)k?pg.lineTo(c.p[k]*f,c.p[k+1]*f):pg.moveTo(c.p[k]*f,c.p[k+1]*f);pg.closePath();
    const hang=new Path2D();hang.addPath(rect);hang.addPath(pg);return{hang,keep:pg,hr:'evenodd',kr:'nonzero'}}
  const reg=new Path2D();
  if(c.t==='n'){const l=c.l*f,r=c.r*f,m=(l+r)/2;reg.moveTo(l,-1);reg.lineTo(r,-1);reg.lineTo(r,c.s*f);reg.lineTo(m,c.c*f);reg.lineTo(l,c.s*f);reg.closePath()}
  else reg.rect(-1,-1,wpx+2,c.y*f+1);
  const keep=new Path2D();keep.addPath(rect);keep.addPath(reg);
  return{hang:reg,keep,hr:'nonzero',kr:'evenodd'};
}
function pieces(o){ // garment without hanger (G), hanger alone (H)
  if(o.pieces)return o.pieces;const F=BM['F'+o.i];if(!F)return null;
  const G_=BM['G'+o.i]||F,H_=BM['H'+o.i];if(!H_)return null;
  const d=o.d||1,cw=Math.round((o.w+2*P)*d),ch=Math.round((o.h+2*P)*d);
  const mk=bm=>{const c=mkCanvas();c.width=cw;c.height=ch;const x=c.getContext('2d');x.setTransform(d,0,0,d,P*d,P*d);x.drawImage(bm,0,0,o.w,o.h);return c};
  const keep=mk(G_),hang=mk(H_);
  const k2=mkCanvas();k2.width=cw;k2.height=ch;const kx=k2.getContext('2d');kx.shadowColor='rgba(40,28,24,.26)';kx.shadowBlur=11*u*d;kx.shadowOffsetX=3*u*d;kx.shadowOffsetY=7*u*d;kx.drawImage(keep,0,0);
  o.pieces={keep:k2,hang};
  hang.style.cssText=`left:${-P}px;top:${-P}px;width:${o.w+2*P}px;height:${o.h+2*P}px;position:absolute`;
  o.gh.innerHTML='';o.gh.append(hang);
  return o.pieces;
}
const pgs={}; // panel garments
function paintPg(i){const p=pgs[i];if(!p)return;p.forEach(x=>drawPg(x))}
function drawPg(x){
  const o=O[x.i],F=(x.back&&BM['B'+x.i])||BM['F'+x.i];if(!F)return;
  const w=o.w*x.k,h=o.h*x.k,pad=P*x.k,d=Math.min(dpr,F.height/h);
  x.cv.width=Math.round((w+2*pad)*d);x.cv.height=Math.round((h+2*pad)*d);
  x.cv.style.cssText=`left:${-pad}px;top:${-pad}px;width:${w+2*pad}px;height:${h+2*pad}px`;
  const c=x.cv.getContext('2d');c.shadowColor='rgba(40,28,24,.26)';c.shadowBlur=11*u*x.k*d;c.shadowOffsetX=3*u*x.k*d;c.shadowOffsetY=7*u*x.k*d;
  c.drawImage(F,pad*d,pad*d,w*d,h*d);
}

/* ---------- entrance ---------- */
let entered=false;
function startEntrance(){
  if(entered)return;entered=true;
  if(RM){body.classList.remove('pre');return}
  O.forEach((o,i)=>{
    o.gd.style.transform=`translateY(${-(railY+o.h+80*u)}px)`;
    tw(.9,E_DROP,p=>{o.gd.style.transform=`translateY(${-(railY+o.h+80*u)*(1-p)}px)`},.1+.075*i).then(()=>{o.gd.style.transform='';kickSw(o.sw,i%2?-30:30)});
  });
  setTimeout(()=>{['#head','.lowtxt'].forEach(s=>$$(s).forEach(e=>{e.style.transition='opacity .6s';e.style.opacity=1}));
    setTimeout(()=>{['#head','.lowtxt'].forEach(s=>$$(s).forEach(e=>{e.style.transition='';e.style.opacity=''}));body.classList.remove('pre')},700)},750);
}

/* ---------- rail drag ---------- */
const DR={down:false,id:null,x0:0,t0:0,moved:false,lx:0,lt:0,flip:false,onPiece:false};
shed.addEventListener('pointerdown',e=>{
  if(e.button>0)return;
  if(S.open!=null||S.busy){if(S.open!=null&&e.target.closest('.g')){DR.down=true;DR.x0=e.clientX;DR.flip=true;DR.moved=false}return}
  if(e.target.closest('#nav,#det'))return;
  DR.down=true;DR.id=e.pointerId;DR.x0=e.clientX;DR.t0=R.target;DR.moved=false;DR.flip=false;DR.lx=e.clientX;DR.lt=performance.now();S.dragged=false;
});
addEventListener('pointermove',e=>{
  if(!DR.down)return;
  if(DR.flip){if(Math.abs(e.clientX-DR.x0)>28&&!DR.moved&&!S.busy){DR.moved=true;S.dragged=true;flip(S.open)}return}
  const dx=e.clientX-DR.x0;
  if(!DR.moved){if(Math.abs(dx)<(e.pointerType==="mouse"?6:12))return;DR.moved=true;R.drag=true;S.dragged=true;try{shed.setPointerCapture(DR.id)}catch(_){}}
  const nt=clamp(DR.t0-dx*1.15,0,R.max),now=performance.now(),dt=Math.max(.001,(now-DR.lt)/1000);
  const v=(nt-R.target)/dt;R.vel=lerp(R.vel,v,.5);R.target=nt;DR.lt=now;kick();
});
function endDrag(){if(!DR.down)return;DR.down=false;if(R.drag){R.drag=false;kick();}setTimeout(()=>{S.dragged=false},60)}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
shed.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&S.open==null&&!S.busy){e.preventDefault();R.vel=0;R.target=clamp(R.target+e.deltaX,0,R.max);kick()}},{passive:false});
function dragHidePill(){$('#pill').classList.add('gone')}
shed.addEventListener('pointerdown',()=>{},{passive:true});
addEventListener('pointermove',e=>{if(R.drag)dragHidePill()});

/* ---------- open / close / flip ---------- */
function openGeom(o){
  const g=o.g,kk=o.openH/o.h;
  const hook=compact?[W/2,(g.tall?64:70)*u]:[W*.292,(g.tall?100:112)*u];
  const cx=o.x-R.pos+o.w/2,cy=railY-4*u;
  return{k:kk,dx:hook[0]-cx,dy:hook[1]-cy};
}
function setOpenT(o,p,lean){const G_=o.geo;o.btn.style.transform=`translate(${G_.dx*p}px,${G_.dy*p}px) scale(${1+(G_.k-1)*p}) rotate(${lean}deg)`}
async function gClick(i){
  if(S.busy){S.next=i;return}
  if(S.open==null)return openG(i);
  if(S.open===i)return flip(i);
  S.next=i;await closeG();
}
function drainNext(){const n=S.next;S.next=null;if(n==null)return;if(S.open==null)openG(n);else if(S.open!==n){S.next=n;closeG()}}
async function openG(i){
  if(S.busy||S.open!=null)return;
  S.busy=true;S.opening=i;const o=O[i],g=o.g;
  R.vel=0;R.target=R.pos;
  o.geo=openGeom(o);o.face=0;o.cvF.style.opacity=1;o.cvB.style.opacity=0;
  fillDetails(i);
  $$('.gd').forEach(e=>e.classList.remove('cur','dim'));
  O.forEach(q=>{const cx=q.x-R.pos+q.w/2;if(!compact&&cx>W-45*u-404*u-60*u)q.gd.classList.add('dim')});
  o.gd.classList.remove('dim');o.gd.classList.add('cur');
  o.btn.dataset.cur='turn';shed.classList.remove('back');shed.classList.add('open');
  o.btn.blur&&0;
  const lean=5*(o.i%2?-1:1)*(o.geo.dx>0?1:-1)*-1;
  await tw(.72,E_OPEN,(p)=>setOpenT(o,p,lean*Math.sin(p*TAU)),.3);
  setOpenT(o,1,0);kickSw(o.sw,18);
  S.open=i;S.opening=null;S.busy=false;drainNext();
}
function whenOpen(fn){if(S.open!=null)return fn(S.open);if(S.opening==null)return;let n=0;const t=setInterval(()=>{if(S.open!=null){clearInterval(t);fn(S.open)}else if(S.opening==null||++n>40)clearInterval(t)},100)}
async function closeG(){
  if(S.open==null||S.busy)return;
  S.busy=true;const i=S.open,o=O[i];
  while(toteBusy()||o.flipping)await sleep(.1);
  if(o.face)await flip(i,true);
  shed.classList.remove('open');shed.classList.add('back');
  const lean=4*(o.geo.dx>0?-1:1);
  await tw(.6,E_OPEN,(p)=>setOpenT(o,1-p,lean*Math.sin(p*TAU)),.34);
  o.btn.style.transform='';kickSw(o.sw,o.geo.dx>0?-20:20);
  o.gd.classList.remove('cur');$$('.gd').forEach(e=>e.classList.remove('dim'));o.btn.dataset.cur='view';
  S.open=null;S.busy=false;drainNext();
  setTimeout(()=>{if(S.open==null)shed.classList.remove('back')},500);
}
async function flip(i,instant){
  const o=O[i];if(o.flipping)return;
  if(!BM['B'+i]&&!o.face){if(o.waitB)return;o.waitB=true;for(let k=0;k<100&&!BM['B'+i]&&S.open===i;k++)await sleep(.1);o.waitB=false;if(!BM['B'+i]||S.open!==i||o.flipping)return}
  o.flipping=true;
  const to=o.face?0:1;
  await tw(instant?0:.24,E_LIN,(p)=>{const q=to?p:1-p;o.cvF.style.opacity=1-q;o.cvB.style.opacity=q;o.gi.style.filter=`blur(${5*u*Math.sin(p*TAU)}px)`},0);
  o.gi.style.filter='';o.face=to;o.flipping=false;
  $('#dflip').textContent=tr(to?'See the front':'See the back');setThumbs(to);
}
function fillDetails(i){
  const g=G[i];
  $('#dc').textContent=gx(g,'c');$('#dn').textContent=gx(g,'n');$('#dm').innerHTML=gx(g,'mat').replace(' / ','<br>');
  $('#dp').textContent=eur(g.p);$('#dt').innerHTML=gx(g,'tx').replace(' / ','<br>');$('#dk').textContent=gx(g,'comp');
  const ds=$('#ds');ds.innerHTML='';g.sz.forEach(s=>{const b=document.createElement('button');b.textContent=s;b.setAttribute('aria-pressed',s===g.sel);b.dataset.cur='none';
    b.onclick=()=>{g.sel=s;$$('button',ds).forEach(x=>x.setAttribute('aria-pressed',x===b));syncSizes(i)};ds.append(b)});
  $('#dflip').textContent=tr(O[i].face?'See the front':'See the back');setBtn($('#dadd'),'Add to tote');paintThumbs(i);setThumbs(O[i].face);
}
function syncSizes(i){$$(`.col[data-gi="${i}"] .sz button`).forEach(b=>b.setAttribute('aria-pressed',b.textContent===G[i].sel))}
$('#hang').onclick=()=>{if(S.opening!=null)whenOpen(()=>closeG());else closeG()};
$('#dflip').onclick=()=>whenOpen(i=>flip(i));
$('#dadd').onclick=()=>whenOpen(i=>{const o=O[i];
  addPieces([{gi:i,sec:'shed',btn:$('#dadd'),label:'Add to tote',rect:()=>o.gi.getBoundingClientRect(),hide:()=>{prepHang(o);o.gc.style.opacity=0;o.gh.style.opacity=1},show:()=>dropBack(o.gc,o.sw,()=>{o.gh.style.opacity=0})}])});
function prepHang(o){if(o.face){o.cvF.style.opacity=1;o.cvB.style.opacity=0;o.face=0;$('#dflip').textContent=tr('See the back');setThumbs(0)}pieces(o)}
async function dropBack(el,sw,after){
  el.style.opacity=0;
  await tw(.45,E_DROP,p=>{el.style.opacity=Math.min(1,p*3);el.style.transform=`translateY(${-60*u*(1-p)}px)`});
  el.style.transform='';el.style.opacity=1;if(after)after();if(sw)kickSw(sw,-26);
}
shed.addEventListener('click',e=>{if(S.open!=null&&!S.busy&&!e.target.closest('.g,#det,#hang,#nav,#thumbs')&&!S.dragged)closeG()});
function setBtn(b,txt,busy){b.textContent=tr(txt);b.classList.toggle('busy',!!busy)}

/* ---------- tote ---------- */
const TQ=[];let TRUN=false;const pendingGi=new Set();
const toteBusy=()=>TRUN||TQ.length>0;
function anchor(sec){
  if(sec==='shed'){const r=shed.getBoundingClientRect();return{cx:r.left+W*.545,bottom:r.bottom-46*u,h:(compact?250:348)*u}}
  const r=stage.getBoundingClientRect(),sw=r.width;return{cx:r.left+sw*(compact?.775:.775),bottom:r.top+LS.floor,h:(compact?200:300)*u}
}
function mkTote(a){
  const h=a.h,w=h*904/1308,el=document.createElement('div');el.className='tote';el.style.cssText=`width:${w}px;height:${h}px`;
  const back=mkCanvas(),mid=document.createElement('div'),front=document.createElement('div');
  const bk=document.createElement('div');bk.style.cssText='left:0;top:0;width:100%;height:100%';bk.append(back);
  mid.style.cssText='left:0;top:0;width:100%;height:100%';
  front.className='tfront';front.style.cssText='left:0;top:0;width:100%;height:100%';
  const fc=mkCanvas();front.append(fc);
  const lab=document.createElement('div');lab.className='lab';lab.textContent='VOWS';lab.style.fontSize=(.27*w)+'px';front.append(lab);
  el.append(bk,mid,front);tl.append(el);
  const T=BM.to;
  if(T){back.width=T.width;back.height=T.height;back.getContext('2d').drawImage(T,0,0);
    fc.width=T.width;fc.height=T.height;const y=Math.round(T.height*.392);fc.getContext('2d').drawImage(T,0,y,T.width,T.height-y,0,y,T.width,T.height-y);
    fc.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%'}
  const left=a.cx-w/2,top=a.bottom-h;
  return{el,mid,w,h,left,top,rim:top+h*.392};
}
function paintTote(){}
function setTT(t,dy,rot,sc,sy,op){t.el.style.transform=`translate(${t.left}px,${t.top+dy}px) rotate(${rot}deg) scale(${sc},${sc*sy})`;t.el.style.opacity=op==null?1:op}
function addPieces(list){
  for(const it of list){
    if(pendingGi.has(it.gi))continue;pendingGi.add(it.gi);it.sz=G[it.gi].sel;
    setBtn(it.btn,'Adding',true);TQ.push(it);
  }
  runTote();
}
async function runTote(){
  if(TRUN)return;TRUN=true;
  try{
  while(TQ.length){
    const sec=TQ[0].sec,a=anchor(sec),t=mkTote(a),jobs=[];let count=0,live=0;
    setTT(t,t.h*1.1+60*u,-13,1,1,1);
    const rise=tw(.62,E_TOTE,p=>{setTT(t,(t.h*1.1+60*u)*(1-p),-13*(1-p),1,1)},.12);
    await sleep(.38);
    let first=true;
    for(;;){
      while(TQ.length&&TQ[0].sec===sec){
        const it=TQ.shift();live++;
        jobs.push(flyJob(t,it).then(()=>{live--;count++}));
        await sleep(.5);
      }
      if(!TQ.length||TQ[0].sec!==sec){
        let idle=0;
        while(idle<1.1){await sleep(.05);if(TQ.length&&TQ[0].sec===sec)break;if(live>0)idle=0;else idle+=.05}
        if(TQ.length&&TQ[0].sec===sec)continue;
        break;
      }
    }
    await Promise.all(jobs);await rise;
    // fly to counter
    const cr=$('#cnt').getBoundingClientRect(),cx=cr.left+cr.width/2,cy=cr.top+cr.height/2;
    const sx=t.left+t.w/2,sy=t.top+t.h/2,fin=jobs.length;
    const items=[...doneItems];doneItems.length=0;
    await tw(.42,E_IN,p=>{const x=lerp(sx,cx,p),y=lerp(sy,cy,p),sc=lerp(1,.12,p);
      t.el.style.transform=`translate(${x-t.w/2}px,${y-t.h/2}px) scale(${sc})`;t.el.style.transformOrigin='50% 50%';t.el.style.opacity=p>.7?1-(p-.7)/.3:1});
    t.el.remove();
    items.forEach(it=>addCart(it.gi,it.sz));updateCount();$('#cnt').classList.remove('pop');void $('#cnt').offsetWidth;$('#cnt').classList.add('pop');
    for(const it of items){pendingGi.delete(it.gi);setBtn(it.btn,it.label,false);it.show()}
  }
  }finally{TRUN=false}
}
const doneItems=[];
async function flyJob(t,it){
  const r=it.rect(),o=O[it.gi];pieces(o);
  const pc=o.pieces;if(!pc){doneItems.push(it);return}
  const cw=o.w+2*P,ch=o.h+2*P;
  const fl=document.createElement('div');fl.className='fl';fl.style.cssText=`width:${cw}px;height:${ch}px;transform-origin:50% ${P}px`;
  const c=mkCanvas();c.width=pc.keep.width;c.height=pc.keep.height;c.getContext('2d').drawImage(pc.keep,0,0);fl.append(c);
  t.mid.append(fl);
  const sc0=r.height/o.h||1,hx0=r.left+r.width/2-t.left,hy0=r.top-t.top;
  const sc1=.84*t.w/o.w;
  const hx1=t.w/2,hy1=t.h*.392-8*u-o.h*sc1;
  const place=(hx,hy,rot,sc,sy,op)=>{fl.style.transform=`translate(${hx-cw/2}px,${hy-P}px) rotate(${rot}deg) scale(${sc},${sc*sy})`;fl.style.opacity=op};
  place(hx0,hy0,0,sc0,1,1);it.hide();
  const tilt=hx1>hx0?15:-15;
  await tw(.56,E_OPEN,p=>{place(lerp(hx0,hx1,p),lerp(hy0,hy1,p)-70*u*Math.sin(p*TAU),tilt*Math.sin(p*TAU),lerp(sc0,sc1,p),1,1)});
  await tw(.26,E_LIN,p=>{place(hx1,hy1-3*u*Math.sin(p*TAU),0,sc1,1,1)});
  // bunch
  const bi=o.i,bm=BM['U'+bi];let bun=null;
  if(bm){bun=mkCanvas();bun.width=bm.width;bun.height=bm.height;bun.getContext('2d').drawImage(bm,0,0);
    const bw=.74*t.w,bh=bw*bm.height/bm.width;bun.style.cssText=`position:absolute;left:${(t.w-bw)/2}px;top:${t.h*.535-bh}px;width:${bw}px;height:${bh}px;opacity:0`;
    t.mid.querySelectorAll('.bun').forEach(x=>x.remove());bun.className='bun';t.mid.append(bun)}
  const hy2=t.h*.392+4*u;
  await tw(.4,E_IN,p=>{const q=E_LIN(p);place(hx1,lerp(hy1,hy2,p),0,sc1,lerp(1,.35,p),q>.66?1-(q-.66)/.34:1);if(bun)bun.style.opacity=q>.66?(q-.66)/.34:0;
    if(p>.9){const s=1-.012*Math.sin((p-.9)/.1*TAU);t.el.style.transform=t.el.style.transform.replace(/scale\([^)]*\)/,`scale(1,${s})`)}});
  fl.remove();if(bun)bun.style.opacity=1;
  doneItems.push(it);setBtn(it.btn,'Added',true);
  await sleep(0.01);
}

/* ---------- section two ---------- */
const LS={i:0,extra:0,t:0,arr:null,lv:null,busy:false,q:[],turned:false,hover:false,man:0,floor:0,SW:0,cx:0,dxL:0,dxR:0,S:742,els:[]};
function layoutLooks(){
  const k=compact?.56:1;
  if(compact){stage.style.width=W+'px';LS.SW=W;LS.S=376*u;LS.floor=456*u;stage.style.height=470*u+'px'}
  else{LS.SW=W-635*u;stage.style.width=LS.SW+'px';stage.style.height='';LS.S=742*u;LS.floor=H-54*u;looks.style.height=H+'px'}
  if(compact)looks.style.height='auto';
  LS.cx=LS.SW*.485;
  if(compact){LS.dxL=Math.min(190*u,LS.SW*.34)*1.02;LS.dxR=Math.min(190*u,LS.SW*.34)*.98}
  else{LS.dxL=LS.SW*.336*1.02;LS.dxR=LS.SW*.336*.98}
  if(!LS.els.length)buildModels();
  LK.forEach((l,i)=>{
    const f=l.f,ff=f[3]-f[1],fh=f[4]-f[2];l.s=LS.S/fh;
    const e=LS.els[i],wF=ff*l.s,hF=fh*l.s,kk=l.k,wB=(kk[3]-kk[1])*l.s*1.012,hB=(kk[4]-kk[2])*l.s*1.012;
    const bL=-(l.fc-f[1])*l.s,bT=-hF;
    e.cvF.style.cssText=`left:0;top:0;width:${wF}px;height:${hF}px`;
    e.cvB.style.cssText=`left:${-(l.kc-kk[1])*l.s*1.012-bL}px;top:${-hB-bT}px;width:${wB}px;height:${hB}px`;
    e.sh.style.cssText=`left:${-130*u}px;top:${-12*u}px;width:${260*u}px;height:${24*u}px`;
    e.btn.style.cssText=`position:absolute;display:block;left:${bL}px;top:${bT}px;width:${wF}px;height:${hF}px`;
    paintModel(i);
  });
  updateModels();
}
function buildModels(){
  stage.innerHTML='';
  LK.forEach((l,i)=>{
    const m=document.createElement('div');m.className='m';
    const sh=document.createElement('div');sh.className='sh';
    const mi=document.createElement('div');mi.className='mi';
    const btn=document.createElement('button');btn.style.cssText='position:absolute;display:block';btn.setAttribute('aria-label',lookAria(i));
    const cvF=mkCanvas(),cvB=mkCanvas();cvB.className='mb';
    btn.append(cvF,cvB);m.append(sh,btn);stage.append(m);
    const e={m,sh,btn,cvF,cvB,face:0};LS.els[i]=e;
    btn.addEventListener('click',()=>{if(LS.dragged)return;modelClick(i)});
  });
}
function paintModel(i){
  const e=LS.els[i];if(!e)return;
  const F=BM['M'+i],K=BM['K'+i];
  [[e.cvF,F],[e.cvB,K]].forEach(([c,b])=>{if(!b)return;c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0)});
}
function slotOf(i){let o=((i-LS.i)%6+6)%6;if(o>3)o-=6;return o}
function updateModels(){
  LS.els.forEach((e,i)=>{
    const p=slotOf(i)+LS.extra,ap=Math.abs(p);
    if(ap>=2){e.m.style.display='none';return}e.m.style.display='';
    const pc=clamp(p,-1,1),sc=lerp(1,.56,Math.abs(pc)),x=LS.cx+(pc<0?pc*LS.dxL:pc*LS.dxR),op=ap<=1?1:clamp(2-ap,0,1);
    e.m.style.transform=`translate(${x}px,${LS.floor}px) scale(${sc})`;e.m.style.opacity=op;e.m.style.zIndex=Math.round(100-ap*10);
    let bl=0;if(LS.t>0){if(i===LS.arr)bl=7*u*Math.sin(LS.t*TAU);else if(i===LS.lv)bl=2.4*u*Math.sin(LS.t*TAU)}
    e.btn.style.filter=bl>.05?`blur(${bl}px)`:'';
    e.btn.dataset.cur=Math.abs(pc)<.5?'turn':'view';
    e.btn.tabIndex=ap<=1?0:-1;
  });
}
async function step(dir){
  LS.busy=true;LS.arr=(LS.i+dir+6)%6;LS.lv=LS.i;
  if(LS.turned)await turnModel(true);
  changePanel((LS.i+dir+6)%6);
  await tw(.8,E_LOOK,(p)=>{LS.extra=-dir*p;LS.t=p;updateModels()});
  LS.i=(LS.i+dir+6)%6;LS.extra=0;LS.t=0;LS.arr=LS.lv=null;updateModels();
  LS.busy=false;
  if(LS.q.length)step(LS.q.shift());
}
function go(dir,manual){if(manual)LS.man=performance.now();if(LS.busy){if(LS.q.length<3)LS.q.push(dir)}else step(dir)}
function modelClick(i){
  const o=slotOf(i);if(LS.dragged||LS.busy)return;
  if(o===0)return turnModel();
  if(o===1||o===-1)go(o,true);
}
async function turnModel(instant){
  const e=LS.els[LS.i];if(LS.turning||(!BM['K'+LS.i]&&!LS.turned))return;LS.turning=true;LS.man=performance.now();
  const to=LS.turned?0:1;
  await tw(instant?0:.24,E_LIN,p=>{const q=to?p:1-p;e.cvF.style.opacity=1-q;e.cvB.style.opacity=q;e.btn.style.filter=`blur(${5*u*Math.sin(p*TAU)}px)`});
  e.btn.style.filter='';LS.turned=!!to;LS.turning=false;
}
/* stage drag */
const SD={down:false,x0:0,moved:false,id:null};
stage.addEventListener('pointerdown',e=>{if(e.button>0||LS.busy)return;SD.down=true;SD.x0=e.clientX;SD.moved=false;SD.id=e.pointerId;LS.dragged=false});
addEventListener('pointermove',e=>{if(!SD.down)return;const dx=e.clientX-SD.x0;
  if(!SD.moved){if(Math.abs(dx)<(e.pointerType==="mouse"?6:12))return;SD.moved=true;LS.dragged=true;try{stage.setPointerCapture(SD.id)}catch(_){};if(LS.turned)turnModel(true)}
  LS.man=performance.now();LS.extra=clamp(dx/(dx<0?LS.dxR:LS.dxL),-1,1);updateModels()});
const sdUp=async()=>{
  if(!SD.down)return;SD.down=false;
  if(SD.moved){const ex=LS.extra;LS.busy=true;
    if(Math.abs(ex)>.16){const dir=ex<0?1:-1;LS.arr=(LS.i+dir+6)%6;LS.lv=LS.i;changePanel(LS.arr);await tw(.55,E_B,p=>{LS.extra=lerp(ex,-dir,p);updateModels()});LS.i=LS.arr;LS.extra=0;LS.arr=LS.lv=null}
    else await tw(.55,E_B,p=>{LS.extra=lerp(ex,0,p);updateModels()});
    LS.extra=0;updateModels();LS.busy=false;setTimeout(()=>{LS.dragged=false},60);if(LS.q.length)step(LS.q.shift())}
};
addEventListener('pointerup',sdUp);addEventListener('pointercancel',sdUp);
stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&Math.abs(e.deltaX)>12){e.preventDefault();go(e.deltaX>0?1:-1,true)}},{passive:false});

/* panel */
let panelFor=-1;
function colsOf(idx){return LK[idx].pc}
function panelHTML(idx){
  const l=LK[idx],pc=l.pc;
  $('#panel').innerHTML=`<div class="pcap cap">${tr('The wedding party')}<br>${LANG==='he'?HE.NUM[pc.length-1]+' · על '+tr(l.who):NUM[pc.length-1]+' '+(pc.length>1?'pieces':'piece')+' · seen on '+l.who}</div><hr><div id="cols" style="grid-template-columns:repeat(${pc.length},1fr)">`+
   pc.map(i=>{const g=G[i];return `<div class="col" data-gi="${i}"><div class="pn">${gx(g,'n')}</div><div class="pt">${gx(g,'st')}</div><div class="pp">${eur(g.p)}</div><div class="sz" role="group" aria-label="${tr('Size, ')}${gx(g,'n')}">${g.sz.map(s=>`<button data-cur="none" aria-pressed="${s===g.sel}">${s}</button>`).join('')}</div><button class="btn add" data-cur="none">${tr('Add')}</button><button class="btn out bk" data-cur="none">${bkTxt(false)}</button></div>`}).join('')+
   `</div><div id="prail"><div class="bar"></div></div><button id="kit" data-cur="none"><span>${tr('Add the whole kit')}</span><span><s>${eur(sumOf(pc))}</s>${eur(bundle(pc))}</span></button>`;
  panelFor=idx;
}
const sumOf=pc=>pc.reduce((a,i)=>a+G[i].p,0), bundle=pc=>Math.round(sumOf(pc)*.93/5)*5;
function buildPanelGarments(idx,drop){
  const rail=$('#prail');if(!rail)return;const pc=LK[idx].pc;
  (pgs.cur||[]).forEach(x=>{sws.delete(x.sw)});pgs.cur=[];
  for(const k in pgs)if(k!=='cur')delete pgs[k];
  const cols=$$('.col'),pr=rail.getBoundingClientRect(),prW=pr.width;
  pc.forEach((gi,j)=>{
    const o=O[gi],col=cols[j].getBoundingClientRect();
    const kk=compact?Math.min(.55,(col.width/o.w)*.95):.55;
    const el=document.createElement('button');el.className='pg';el.dataset.cur='add';el.dataset.gi=gi;el.setAttribute('aria-label',tr('Add {n} to tote').replace('{n}',gx(o.g,'n')));
    const inn=document.createElement('div');inn.style.cssText='position:absolute;inset:0;transform-origin:50% 0';
    const cv=mkCanvas();cv.style.position='absolute';inn.append(cv);el.append(inn);
    const w=o.w*kk,h=o.h*kk;
    el.style.cssText+=`;left:${col.left-pr.left+col.width/2-w/2}px;width:${w}px;height:${h}px`;
    rail.append(el);
    const x={i:gi,k:kk,cv,el,inn,sw:mkSw(inn,false),j};(pgs[gi]=pgs[gi]||[]).push(x);pgs.cur.push(x);drawPg(x);
    el.onclick=()=>addPanel([gi]);
    el.onpointermove=e=>{if(e.pointerType==='mouse'&&e.movementX)kickSw(x.sw,clamp(-e.movementX,-26,26)*1.5)};
    const hot=v=>cols[j].classList.toggle('hot',v);el.onmouseenter=()=>hot(true);el.onmouseleave=()=>hot(false);
    cols[j].onmouseenter=()=>hot(true);cols[j].onmouseleave=()=>hot(false);
    if(drop&&!RM){el.style.opacity=0;const h2=h+40*u;tw(.5,E_DROP,p=>{el.style.opacity=Math.min(1,p*4);el.style.transform=`translateY(${-(h2)*(1-p)}px)`},.22+.09*j-.18).then(()=>{el.style.transform='';kickSw(x.sw,-24)})}
  });
  // buttons
  $$('.col').forEach((c,j)=>{const gi=pc[j];
    $$('.sz button',c).forEach(b=>b.onclick=()=>{G[gi].sel=b.textContent;syncSizes(gi);if(S.open===gi)$$('#ds button').forEach(x=>x.setAttribute('aria-pressed',x.textContent===G[gi].sel))});
    $('.add',c).onclick=()=>addPanel([gi]);
    const bk=$('.bk',c);bk.onclick=()=>{const x=(pgs[gi]||[])[0];if(!x||!BM['B'+gi])return;const to=!x.back;pgs[gi].forEach(q=>{q.back=to;drawPg(q)});bk.textContent=bkTxt(to)};
  });
  $('#kit').onclick=()=>addPanel(pc);
}
function addPanel(list){
  const items=list.map(gi=>{
    const col=$(`.col[data-gi="${gi}"]`),x=(pgs.cur||[]).find(q=>q.i===gi);if(!x||!col)return null;
    const btn=$('.add',col);
    return{gi,sec:'looks',btn,label:'Add',rect:()=>x.inn.getBoundingClientRect(),hide:()=>{x.el.style.opacity=0;pieces(O[gi])},show:()=>{x.el.style.opacity=1;dropBack(x.inn,x.sw)}};
  }).filter(Boolean);
  if(!items.length)return;
  if(list.length>1){const kb=$('#kit');kb.classList.add('busy');const last=items[items.length-1],old=last.show;last.show=()=>{old();kb.classList.remove('busy')}}
  addPieces(items);
}
async function changePanel(idx){
  const cols=$('#cols'),cap=$('.pcap');
  // old garments fall
  const old=(pgs.cur||[]).slice();
  tw(.18,E_LIN,p=>{if(cols)cols.style.opacity=1-p;if(cap)cap.style.opacity=1-p});
  old.forEach(x=>{const h=x.el.offsetHeight;tw(.36,E_IN,p=>{x.el.style.transform=`translateY(${p*(h+120*u)}px)`;x.el.style.opacity=p>.6?1-(p-.6)/.4:1}).then(()=>x.el.remove())});
  await sleep(.18);
  panelHTML(idx);const c2=$('#cols'),cp=$('.pcap');c2.style.opacity=0;cp.style.opacity=0;
  tw(.18,E_LIN,p=>{c2.style.opacity=p;cp.style.opacity=p});
  buildPanelGarments(idx,true);
}
function setupPanel(){panelHTML(LS.i);buildPanelGarments(LS.i,false)}
panel.addEventListener('pointerenter',()=>{LS.hover=true});panel.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")LS.hover=false});looks.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")LS.man=performance.now()+8000},true);
let lookVisible=false;new IntersectionObserver(es=>{lookVisible=es[0].isIntersecting},{threshold:.4}).observe(looks);
let hold=0;setInterval(()=>{
  if(RM)return;
  const ok=lookVisible&&!LS.hover&&!LS.turned&&!LS.turning&&!toteBusy()&&!LS.busy&&!LS.q.length&&!SD.down&&performance.now()-LS.man>2500&&!document.hidden;
  if(!ok){hold=0;return}hold+=.1;if(hold>=1){hold=0;go(1,false)}
},100);

/* ---------- cursor label, menu, keys ---------- */
const curEl=$('#cur');
addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'){curEl.classList.remove('show');CUR.on=false;return}
  CUR.tx=e.clientX;CUR.ty=e.clientY;if(!CUR.on){CUR.x=CUR.tx;CUR.y=CUR.ty}CUR.on=true;
  let t=e.target.closest&&e.target.closest('[data-cur],button,a,h1,h2,p,input,#det,#panel');
  let kind=null;
  if(t&&t.dataset&&t.dataset.cur){kind=t.dataset.cur}
  else if(!t||t.tagName==='SECTION'||t.id==='track'||t.id==='stage'||t.id==='rail'||t.id==='shed'||t.id==='looks'){
    const s=e.target.closest('#shed,#stage');kind=s?'drag':null}
  if(S.open!=null&&kind==='drag')kind=null;
  const map={view:['VIEW',1],drag:['DRAG',0],turn:['TURN',0],add:['ADD',1]};
  if(kind&&map[kind]){curEl.textContent=tr(map[kind][0]);curEl.classList.toggle('acc',!!map[kind][1]);curEl.classList.add('show')}else curEl.classList.remove('show');
  kick();
},{passive:true});
document.addEventListener('pointerleave',()=>curEl.classList.remove('show'));
const menu=$('#menu'),mp=$('#mpanel');
function setMenu(on){menu.setAttribute('aria-expanded',on);mp.classList.toggle('on',on);mp.setAttribute('aria-hidden',!on)}
menu.onclick=e=>{e.stopPropagation();setCart(false);setMenu(menu.getAttribute('aria-expanded')!=='true')};
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))setMenu(false)});
$$('#mpanel a,#logo').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const h=a.getAttribute('href');(h==='#top'?document.documentElement:$(h)).scrollIntoView({behavior:RM?'auto':'smooth'})}));
addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(cartEl.classList.contains('on'))return setCart(false);if(mp.classList.contains('on'))return setMenu(false);if(S.open!=null)closeG()}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    if(e.target.closest&&e.target.closest('input,select,textarea'))return;
    const d=e.key==='ArrowRight'?1:-1;
    const r=shed.getBoundingClientRect(),r2=looks.getBoundingClientRect();
    if(S.open==null&&!S.busy&&r.top<H*.5&&r.bottom>H*.5){R.vel=0;R.target=clamp(R.target+d*260*u,0,R.max);kick()}
    else if(r2.top<H*.5&&r2.bottom>H*.5)go(d,true);
  }
});

/* ---------- thumbnails, tote panel, language ---------- */
const bkTxt=to=>tr(compact?(to?'Front':'Back'):(to?'See the front':'See the back'));
function paintThumbs(i){
  [['#tf','F'],['#tb','B']].forEach(([sel,k])=>{
    const cv=$(sel+' canvas'),bm=BM[k+i];if(!cv)return;
    const bw=cv.width=Math.round(76*dpr),bh=cv.height=Math.round(92*dpr);
    const x=cv.getContext('2d');x.clearRect(0,0,bw,bh);if(!bm)return;
    const r=Math.min((bw-8)/bm.width,(bh-8)/bm.height),w=bm.width*r,h=bm.height*r;
    x.imageSmoothingQuality='high';x.drawImage(bm,(bw-w)/2,(bh-h)/2,w,h);
  });
}
function setThumbs(face){$('#tf').setAttribute('aria-pressed',!face);$('#tb').setAttribute('aria-pressed',!!face)}
$('#tf').onclick=()=>whenOpen(i=>{if(O[i].face)flip(i)});
$('#tb').onclick=()=>whenOpen(i=>{if(!O[i].face)flip(i)});

const cartEl=$('#cart'),toteBtn=$('#tote');
const cartCount=()=>CART.reduce((a,c)=>a+c.q,0);
function addCart(gi,sz){const c=CART.find(x=>x.gi===gi&&x.sz===sz);c?c.q++:CART.push({gi,sz,q:1})}
function setCart(on){cartEl.classList.toggle('on',on);if(!on&&cartEl.contains(document.activeElement))toteBtn.focus();cartEl.setAttribute('aria-hidden',!on);toteBtn.setAttribute('aria-expanded',on);if(on)setMenu(false)}
function updateCount(){const n=cartCount();$('#cnt').textContent=n;toteBtn.setAttribute('aria-label',tr('Tote, {c} items').replace('{c}',n));renderCart()}
function renderCart(){
  const tot=CART.reduce((a,x)=>a+x.q*G[x.gi].p,0);
  cartEl.innerHTML=`<div class="ch"><h2>${tr('Your tote')}</h2><button id="cclose" aria-label="${tr('Close')}">✕</button></div>`+
  (CART.length?CART.map((x,k)=>`<div class="ci"><div class="cn">${gx(G[x.gi],'n')}</div><div class="cpz">${eur(G[x.gi].p*x.q)}</div><div class="cm">${x.sz} × ${x.q}</div><button class="crm" data-k="${k}">${tr('Remove')}</button></div>`).join('')+
   `<div class="ct"><span>${tr('Total')}</span><span>${eur(tot)}</span></div><button class="btn" id="cout">${tr('Checkout')}</button><p id="cnote" class="cap" aria-live="polite"></p>`:`<p class="ce">${tr('Your tote is empty.')}</p>`);
  cartEl.setAttribute('aria-label',tr('Your tote'));
}
cartEl.addEventListener('click',e=>{
  if(e.target.closest('#cclose')){setCart(false);toteBtn.focus();return}
  const rm=e.target.closest('.crm');
  if(rm){const x=CART[+rm.dataset.k];if(!x)return;if(--x.q<=0)CART.splice(+rm.dataset.k,1);updateCount();const f=$('.crm',cartEl)||$('#cclose');f.focus();return}
  if(e.target.closest('#cout'))$('#cnote').textContent=tr('Demo store: checkout is not connected.');
});
toteBtn.addEventListener('click',e=>{e.stopPropagation();setCart(!cartEl.classList.contains('on'))});
document.addEventListener('click',e=>{if(cartEl.classList.contains('on')&&!e.composedPath().some(n=>n===cartEl||n===toteBtn))setCart(false)});

function applyLang(rebuild){
  root.lang=LANG;root.classList.toggle('he',LANG==='he');
  $$('[data-t]').forEach(e=>{if(e.dataset.en==null)e.dataset.en=e.innerHTML;e.innerHTML=e.dataset.en.split('<br>').map(tr).join('<br>')});
  $$('[data-ta]').forEach(e=>{if(e.dataset.ena==null)e.dataset.ena=e.getAttribute('aria-label');e.setAttribute('aria-label',tr(e.dataset.ena))});
  document.title='VOWS | '+tr('Wedding wear');
  const md=$('meta[name=description]');if(md){if(md.dataset.en==null)md.dataset.en=md.content;md.content=tr(md.dataset.en)}
  const lb=$('#lang');lb.textContent=LANG==='he'?'EN':'עב';lb.setAttribute('aria-label',LANG==='he'?'Switch to English':'החלף לעברית');lb.lang=LANG==='he'?'en':'he';
  O.forEach(o=>o.btn.setAttribute('aria-label',`${gx(o.g,'n')}, ${gx(o.g,'c')}, ${eur(o.g.p)}`));
  LS.els.forEach((e,i)=>e.btn.setAttribute('aria-label',lookAria(i)));
  if(S.open!=null&&!pendingGi.has(S.open))fillDetails(S.open);
  updateCount();
  if(rebuild)(async()=>{while(toteBusy()||LS.busy)await sleep(.2);rebuildPanel()})();
}
$('#lang').onclick=()=>{LANG=LANG==='he'?'en':'he';try{localStorage.setItem('vows-lang',LANG)}catch(_){}applyLang(true)};

/* ---------- init / resize ---------- */
function layout(){calcU();layoutShed();layoutLooks();if(panelFor>=0)rebuildPanel();kick()}
function rebuildPanel(){panelHTML(LS.i);buildPanelGarments(LS.i,false)}
let rt=0,lastW=innerWidth,lastH=innerHeight;addEventListener('resize',()=>{if(innerWidth===lastW&&Math.abs(innerHeight-lastH)<150)return;lastW=innerWidth;lastH=innerHeight;clearTimeout(rt);rt=setTimeout(async()=>{while(S.busy||LS.busy||toteBusy())await new Promise(r=>setTimeout(r,200));if(S.open!=null){await closeG()}layout()},150)});
body.classList.add('pre');
calcU();buildShed();layoutShed();layoutLooks();setupPanel();updateCount();applyLang();
loadAll().catch(console.error);
setTimeout(()=>{if(!entered){S.ready=true;startEntrance()}},6000);
})();
