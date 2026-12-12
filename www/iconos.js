var ICON,PATRON;(function(){
// Iconos de movimiento: figura (F) + equipo naranja (E). viewBox 0 0 64 64
const F='#e8eaed',E='#ff8a3d',G='#5a6378';
const L=(a,c=F,w=4.5)=>`<path d="${a}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C=(x,y,r=4.6,c=F)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const disco=(x,y,r=6.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${E}"/><circle cx="${x}" cy="${y}" r="2" fill="#2a1a0e"/>`;
const barraH=(x1,x2,y)=>L(`M${x1} ${y}H${x2}`,E,3)+`<rect x="${x1-3}" y="${y-7}" width="6" height="14" rx="2" fill="${E}"/><rect x="${x2-3}" y="${y-7}" width="6" height="14" rx="2" fill="${E}"/>`;
const manc=(x,y)=>`<rect x="${x-5}" y="${y-2}" width="10" height="4" rx="1.5" fill="${E}"/><rect x="${x-6}" y="${y-4.5}" width="3.5" height="9" rx="1.2" fill="${E}"/><rect x="${x+2.5}" y="${y-4.5}" width="3.5" height="9" rx="1.2" fill="${E}"/>`;
ICON={
 banca:`${L('M8 48H50',G,3.5)}${L('M14 48V56M44 48V56',G,3)}${C(13,42)}${L('M18 43H38L46 52V58')}${L('M22 43V22')}${disco(22,16)}`,
 apertura:`${C(32,12)}${L('M32 17V40M32 40L26 56M32 40L38 56')}${L('M32 22Q16 22 18 34L28 34M32 22Q48 22 46 34L36 34')}${manc(28,34)}${manc(36,34)}`,
 hombro:`${C(32,14)}${L('M32 19V40M32 40L25 56M32 40L39 56')}${L('M32 24L22 24L20 10M32 24L42 24L44 10')}${barraH(12,52,8)}`,
 lateral:`${C(32,12)}${L('M32 17V38M32 38L26 56M32 38L38 56')}${L('M32 22L48 26M32 22L16 26')}${manc(50,26)}${manc(14,26)}`,
 remo:`${C(16,18)}${L('M20 21L40 30L40 56M40 30L46 56')}${L('M27 24L29 38L36 36')}${barraH(24,40,42)}`,
 jalon:`${L('M10 8H54',E,3)}${C(32,22)}${L('M32 27V44M32 44L24 56M32 44L40 56')}${L('M32 30L20 26L16 9M32 30L44 26L48 9')}`,
 curl:`${C(32,10)}${L('M32 15V38M32 38L26 56M32 38L38 56')}${L('M32 20L26 30L22 20M32 20L38 30L42 20')}${manc(21,17)}${manc(43,17)}`,
 triceps:`${C(32,18)}${L('M32 23V42M32 42L26 57M32 42L38 57')}${L('M32 26L24 14L30 6M32 26L40 14L34 6')}${manc(32,5)}`,
 sentadilla:`${C(26,10)}${L('M27 15L33 34L22 42L28 56M33 34L44 40L40 56')}${L('M28 20L40 20')}${barraH(14,46,18)}`,
 zancada:`${C(30,9)}${L('M30 14V34M30 34L44 40L44 56M30 34L20 46L12 56')}${L('M30 20L22 30M30 20L38 30')}${manc(21,33)}${manc(39,33)}`,
 bisagra:`${C(16,16)}${L('M20 19L40 28L40 56M40 28L44 56')}${L('M27 22L28 44')}${barraH(14,42,48)}`,
 hipthrust:`${L('M6 30H22V56',G,3.5)}${C(12,25)}${L('M17 27L38 32L46 44L46 56M38 32L34 44')}${disco(32,26)}`,
 femoral:`${L('M6 40H48',G,3.5)}${C(10,34)}${L('M15 35H40L52 22')}${L('M40 35L44 46',G,3)}${C(53,19,4.5,E)}`,
 pantorrilla:`${C(32,10)}${L('M32 15V38M32 38L28 52M32 38L36 52')}${L('M28 52L28 56L34 56M36 52L36 56L42 56')}${L('M20 58H46',E,4)}${L('M32 20L24 30M32 20L40 30')}${manc(23,33)}${manc(41,33)}`,
 encogimiento:`${C(32,14)}${L('M32 19V40M32 40L26 56M32 40L38 56')}${L('M32 22L22 22L22 36M32 22L42 22L42 36')}${L('M18 18L14 14M46 18L50 14',E,2.5)}${manc(22,39)}${manc(42,39)}`,
 abdomen:`${L('M6 50H58',G,3.5)}${C(18,30)}${L('M22 33L32 44L46 44L50 34L54 44')}${L('M20 30L28 24')}`
};
PATRON={'Empuje horizontal':'banca','Aducción horizontal':'apertura','Empuje vertical':'hombro','Abducción':'lateral','Abducción horizontal':'lateral','Rotación externa':'lateral','Rotación interna':'lateral',
 'Tracción horizontal':'remo','Tracción vertical':'jalon','Flexión de codo':'curl','Flexión de muñeca':'curl','Extensión de muñeca':'curl','Agarre isométrico':'curl','Extensión de codo':'triceps',
 'Sentadilla':'sentadilla','Extensión de rodilla / sentadilla':'sentadilla','Zancada':'zancada','Bisagra de cadera':'bisagra','Extensión de columna':'bisagra','Extensión de cadera':'hipthrust','Abducción de cadera':'hipthrust','Aducción de cadera':'hipthrust',
 'Flexión de rodilla':'femoral','Flexión plantar con rodilla extendida':'pantorrilla','Flexión plantar con rodilla flexionada':'pantorrilla','Dorsiflexión':'pantorrilla',
 'Elevación escapular':'encogimiento','Flexión-extensión cervical':'encogimiento','Protracción escapular':'encogimiento','Flexión de columna':'abdomen','Rotación':'abdomen','Flexión lateral':'abdomen','Estabilización anti-extensión':'abdomen'};
})();
