// Platillos mexicanos de Repzo. La base del USDA no los trae, así que se ESTIMAN sumando ingredientes de la propia base.
// Formato: 'nombre|porción|ingrediente gramos, ingrediente gramos…'. Los gramos son de una porción casera típica: cambian según quién lo cocine.
const MX_ING={masa:'Harina de maíz, blanco',tor:'Tortilla de maíz',thar:'Tortilla de harina',tost:'Tostada horneada',res:'Carne de res para guisar cocida',desh:'Falda de res cocida deshebrada',bis:'Bistec de res cocido',arr:'Arrachera cocida',bri:'Pecho de res (brisket)',mol:'Carne molida de res 80/20 cocida',cec:'Cecina',seca:'Carne seca de res (jerky)',len:'Lengua de res cocida',panc:'Pancita (menudo) cocida',chi:'Cabrito o chivo cocido',bor:'Cordero, paleta, magro y grasa, cocido, estofado',pue:'Cerdo, fresco, paleta, magro y grasa, cocido, asado',car:'Carnitas',chu:'Chuleta de cerdo cocida',cho:'Chorizo cocido',toc:'Tocino frito',jam:'Jamón de cerdo',sal:'Salchicha de pavo',chch:'Chicharrón de cerdo',pol:'Pechuga de pollo cocida',mil:'Milanesa de res frita',cam:'Camarón cocido',pes:'Tilapia cocida',atu:'Atún en agua',hue:'Huevo entero',fri:'Frijoles refritos',oll:'Frijoles de la olla',neg:'Frijoles negros cocidos',hab:'Habas cocidas',gar:'Garbanzos cocidos',oax:'Queso Oaxaca',fre:'Queso fresco',pan:'Queso panela',cre:'Crema ácida',may:'Mayonesa',man:'Manteca de cerdo o grasa de carne',ace:'Aceite vegetal',mant:'Mantequilla',nop:'Nopal cocido',chp:'Chile poblano',ser:'Chile serrano',elo:'Granos de elote',cal:'Calabacita hervida',flo:'Flor de calabaza cocida',cha:'Champiñones',jit:'Jitomate saladet',ceb:'Cebolla blanca cruda',lec:'Lechuga romana',col:'Repollo',pep:'Pepino',agu:'Aguacate',zan:'Zanahoria cruda',eje:'Ejotes cocidos',pap:'Papa cocida',lim:'Jugo de limón',nar:'Jugo de naranja',mole:'Mole',roja:'Salsa roja casera',ado:'Salsa roja para enchiladas',ver:'Salsa verde casera',cat:'Cátsup',cald:'Caldo de pollo desgrasado',arz:'Arroz blanco cocido',arj:'Arroz rojo a la mexicana',fid:'Pasta cocida',bol:'Bolillo',tel:'Pan duro (tipo telera)',pla:'Plátano macho frito',man_:'Manzana',pas:'Pasas',alm:'Almendras',nue:'Nuez de Castilla',gra:'Granada',lech:'Leche entera',azu:'Azúcar',choc:'Chocolate amargo 70%',ave:'Avena en hojuelas cruda',agua:'Agua natural',tam:'Tamal de pollo',pin:'Piña',pim:'Pimiento morrón',ace_:'Aceitunas verdes'};
const MX_LISTA=`Birria de res con consomé|plato|res 150,ado 80,cald 150,ceb 20
Birria de chivo con consomé|plato|chi 150,ado 80,cald 150,ceb 20
Taco de birria de res|taco|tor 30,res 45,ado 15,ceb 5,ace 3
Quesabirria (taco con queso)|pieza|tor 30,res 45,oax 30,ado 15,ace 5
Barbacoa de borrego|porción|bor 150,ceb 10
Taco de barbacoa de borrego|taco|tor 30,bor 50,ceb 5,ver 10
Consomé de borrego con garbanzo|plato|cald 250,bor 40,gar 40,arz 25,ceb 10
Tlacoyo de frijol|pieza|masa 45,agua 45,fri 40
Tlacoyo de frijol con nopales y queso|pieza|masa 45,agua 45,fri 40,nop 35,fre 15,ver 15
Tlacoyo de haba con nopales y queso|pieza|masa 45,agua 45,hab 40,nop 35,fre 15,ver 15
Huarache sencillo con frijoles y queso|pieza|masa 70,agua 75,fri 40,fre 25,roja 30,ceb 10,ace 8
Huarache de bistec|pieza|masa 70,agua 75,fri 40,bis 80,fre 20,cre 15,roja 30,lec 15,ace 8
Huarache de costilla|pieza|masa 70,agua 75,fri 40,chu 80,fre 20,roja 30,nop 20,ace 8
Sope de frijoles con queso|pieza|masa 28,agua 32,fri 25,fre 12,cre 8,lec 8,roja 10,man 4
Sope de pollo|pieza|masa 28,agua 32,fri 20,pol 30,fre 10,cre 8,lec 8,roja 10,man 4
Sope de chorizo|pieza|masa 28,agua 32,fri 20,cho 25,fre 10,cre 8,lec 8,roja 10,man 4
Memela con frijoles y queso|pieza|masa 40,agua 45,fri 30,fre 20,roja 15,man 5
Tlayuda con tasajo|pieza|masa 85,agua 40,fri 80,cec 90,oax 60,agu 40,col 30,jit 30,man 12
Tlayuda sencilla con quesillo|pieza|masa 85,agua 40,fri 80,oax 60,agu 40,col 30,jit 30,man 12
Panucho de cochinita|pieza|tor 28,neg 25,pue 35,ceb 10,ace 6
Salbute de pollo|pieza|tor 28,pol 35,lec 8,jit 10,agu 10,ceb 5,ace 6
Papadzules (3 piezas)|plato|tor 84,hue 100,roja 60,ajo 25
Tostada de tinga de pollo|pieza|tost 14,fri 25,pol 45,roja 25,ceb 10,lec 10,cre 10,fre 8,ace 3
Tostada de carne deshebrada con frijoles|pieza|tost 14,fri 30,desh 45,lec 15,jit 10,cre 10,fre 8
Tostada de ceviche de pescado|pieza|tost 14,pes 60,jit 20,ceb 10,lim 10,pep 10,agu 15
Tostada de atún con mayonesa|pieza|tost 14,atu 55,may 10,jit 10,ceb 5,agu 10
Tinga de pollo|porción|pol 120,roja 70,ceb 40,ace 6
Taco de suadero|taco|tor 30,bri 45,ceb 5,ver 10,ace 4
Taco de asada|taco|tor 30,bis 45,ceb 5,ver 10
Taco de arrachera|taco|tor 30,arr 50,agu 10,roja 10
Taco de cecina|taco|tor 30,cec 45,nop 15,roja 10
Taco campechano|taco|tor 30,bis 25,cho 20,ceb 5,ver 10
Taco de longaniza|taco|tor 30,cho 40,ceb 5,ver 10
Taco de carnitas|taco|tor 30,car 50,ceb 5,ver 10
Taco de cochinita pibil|taco|tor 30,pue 45,ado 8,ceb 10
Taco de lengua|taco|tor 30,len 45,ceb 5,ver 10
Taco de chicharrón en salsa verde|taco|tor 30,chch 12,ver 40
Taco de canasta de papa|taco|tor 25,pap 30,ado 5,ace 5
Taco de canasta de frijol|taco|tor 25,fri 30,ace 5
Taco dorado de papa|pieza|tor 25,pap 30,ace 6,lec 8,cre 6,fre 5,roja 8
Taco dorado de pollo|pieza|tor 25,pol 25,ace 6,lec 8,cre 6,fre 5,roja 8
Taco de rajas con crema|taco|tor 30,chp 35,cre 12,elo 10,ceb 5
Taco de huevo con nopales|taco|tor 30,hue 35,nop 25,ace 2
Taco gobernador|taco|tor 30,cam 45,oax 30,pim 10,ceb 8,mant 4
Taco de camarón empanizado estilo Baja|taco|tor 30,camE 45,col 20,may 10,roja 10
Gringa de pastor|pieza|thar 60,pue 60,ado 8,oax 50,pin 10
Sincronizada|pieza|thar 60,jam 40,oax 40
Volcán de bistec|pieza|tost 20,bis 45,oax 30,ver 10
Alambre de res con queso|porción|bis 120,toc 15,pim 40,ceb 40,oax 40,ace 5
Quesadilla de maíz con queso Oaxaca|pieza|tor 35,oax 35
Quesadilla de flor de calabaza|pieza|tor 40,flo 35,oax 30
Quesadilla frita de queso|pieza|masa 28,agua 32,oax 30,ace 8,lec 8,cre 8
Quesadilla de champiñones|pieza|tor 40,cha 35,oax 30,ace 2
Cochinita pibil|porción|pue 140,nar 25,ado 25,ceb 15
Chicharrón en salsa verde|porción|chch 40,ver 160
Carne en su jugo|plato|bis 120,oll 80,toc 12,cald 150,ceb 10,ver 40
Mole de olla|plato|res 100,elo 50,cal 50,eje 30,pap 40,ado 40,cald 220
Menudo rojo (pancita)|plato|panc 160,ado 50,cald 230,ceb 10
Bistec a la mexicana|porción|bis 120,jit 70,ceb 25,ser 5,ace 6
Bistec ranchero con papas|porción|bis 120,roja 80,pap 60,ace 6
Picadillo a la mexicana|porción|mol 110,pap 50,zan 25,roja 70
Albóndigas en chipotle|porción|mol 110,hue 15,arz 20,ado 110
Chuleta en salsa verde|porción|chu 120,ver 90,ace 4
Costilla de puerco en salsa verde|porción|cosC 120,ver 110,ace 4
Asado de puerco|porción|pue 130,ado 90,man 5
Salpicón de res|porción|desh 110,lec 40,jit 30,ceb 15,agu 25,ace 6,lim 10
Pescado a la veracruzana|porción|pes 150,jit 80,ceb 25,ace_ 15,ace 8
Pescado zarandeado|porción|pes 180,may 12,ado 20,lim 10
Camarones a la diabla|porción|cam 130,ado 60,cat 15,mant 10
Aguachile de camarón|porción|cam 130,lim 50,pep 60,ceb 25,ser 8
Coctel de camarón mexicano|vaso|cam 100,cat 50,jit 30,ceb 15,agu 30,lim 15,nar 40
Mole con pollo y arroz|plato|pol 130,mole 100,arj 120
Chile relleno de queso capeado con salsa|pieza|chp 90,fre 60,hue 30,ace 10,roja 80
Chile en nogada|pieza|chp 90,mol 80,man_ 25,pas 8,alm 6,nue 22,cre 25,fre 12,lech 20,gra 15
Rajas con crema y elote|porción|chp 90,cre 40,elo 40,ceb 20,ace 4
Calabacitas con elote y queso|porción|cal 130,elo 40,jit 30,fre 25,ceb 15,ace 4
Nopales guisados con jitomate|porción|nop 150,jit 40,ceb 20,ace 4
Ensalada de nopales con queso|porción|nop 130,jit 40,ceb 15,fre 25,ace 3
Flautas de pollo (3 piezas)|plato|tor 75,pol 75,ace 18,lec 30,cre 25,fre 15,ver 30
Entomatadas de queso (3 piezas)|plato|tor 84,fre 45,roja 150,cre 20,ace 9,ceb 10
Enfrijoladas de queso (3 piezas)|plato|tor 84,fre 45,fri 130,agua 40,cre 20,ace 9
Enmoladas de pollo (3 piezas)|plato|tor 84,pol 75,mole 130,cre 15,fre 15,ace 9
Enchiladas rojas de queso (3 piezas)|plato|tor 84,fre 60,ado 120,cre 20,lec 15,ace 9
Enchiladas suizas de pollo (3 piezas)|plato|tor 84,pol 75,ver 120,cre 40,oax 40,ace 6
Chilaquiles verdes con pollo|plato|tor 80,ace 14,ver 150,pol 70,cre 25,fre 20,ceb 10
Chilaquiles verdes con huevo|plato|tor 80,ace 16,ver 150,hue 100,cre 25,fre 20,ceb 10
Huevos a la mexicana|porción|hue 100,jit 40,ceb 15,ser 4,ace 6
Huevos divorciados|plato|hue 100,tor 50,roja 50,ver 50,fri 60,ace 10
Huevos motuleños|plato|hue 100,tor 50,neg 60,jam 30,roja 80,fre 20,pla 40,ace 10
Huevos con chorizo|porción|hue 100,cho 35,ace 2
Machaca con huevo|porción|hue 100,seca 25,jit 30,ceb 15,ace 6
Mollete con frijoles y queso|pieza|bolM 40,fri 40,oax 30,roja 15
Mollete con chorizo|pieza|bolM 40,fri 40,oax 30,cho 20,roja 15
Torta ahogada|pieza|bol 110,pue 90,fri 40,roja 180,ceb 15
Torta de tamal (guajolota)|pieza|bol 70,tam 140
Torta de milanesa de res|pieza|tel 90,mil 90,fri 25,may 10,agu 25,jit 20,lec 10,oax 20
Torta de pierna de cerdo|pieza|tel 90,pue 85,fri 25,may 8,agu 25,jit 20,ceb 8
Torta de huevo con chorizo|pieza|tel 90,hue 75,cho 25,fri 25,agu 15
Pambazo de papa con chorizo|pieza|tel 80,pap 70,cho 25,ado 25,ace 10,lec 15,cre 15,fre 10
Cemita de milanesa|pieza|tel 100,mil 90,oax 45,agu 40,ceb 10
Esquites con mayonesa y queso|vaso|elo 160,may 15,fre 15,lim 5
Elote preparado con mayonesa y queso|pieza|eloC 130,may 15,fre 15
Sopa azteca (de tortilla)|plato|cald 220,roja 60,tor 30,ace 8,agu 25,fre 15,cre 10
Caldo tlalpeño|plato|cald 250,pol 60,gar 40,zan 25,ado 20,agu 25
Caldo de res con elote y verduras|plato|cald 230,res 90,elo 40,cal 40,zan 25,col 30,pap 40
Caldo de camarón|plato|cald 230,cam 80,pap 40,zan 25,ado 40
Fideo seco|porción|fid 160,ado 60,ace 8,cre 15,fre 10
Crema poblana con elote|plato|chp 60,lech 150,elo 40,cre 20,mant 6
Frijoles charros|plato|oll 180,toc 12,cho 15,sal 15,jit 25,ceb 10
Frijoles puercos|porción|fri 110,cho 20,oax 20,man 5
Queso fundido con chorizo|porción|oax 90,cho 30
Discada norteña|porción|bis 60,pue 40,cho 20,toc 10,pim 20,ceb 20,jit 20
Burrito de machaca con huevo|pieza|thar 70,hue 70,seca 20,jit 15,ceb 8,ace 4
Taco árabe|pieza|thar 60,pue 80,ceb 15,ado 15
Plátano macho frito con crema y queso|porción|pla 140,cre 25,fre 15
Capirotada|porción|bol 60,azu 25,pas 12,cac 10,fre 25,agua 60
Champurrado|taza|masa 18,lech 120,agua 90,choc 12,azu 15
Atole de avena con leche|taza|ave 18,lech 150,agua 70,azu 12
Café de olla|taza|cafN 240,azu 12
Agua de horchata casera|vaso|arr_ 12,lech 30,azu 18,agua 190`;
Object.assign(MX_ING,{camE:'Camarones empanizados',cosC:'Cerdo, fresco, lomo, costillas, magro y grasa, cocido, estofado',bolM:'Bolillo',eloC:'Elote cocido',cac:'Cacahuates',cafN:'Café negro',arr_:'Arroz blanco crudo',ajo:'Pepitas de calabaza'});
const MX_MI={'Salsa verde casera':'Salsa verde para enchiladas','Salsa roja casera':'Salsa roja para enchiladas','Harina de maíz, blanco':'Harina de maíz, amarillo','Calabacita hervida':'Calabacita cocida','Queso fresco':'Queso cotija','Bistec de res cocido':'Sirloin con grasa','Atún en agua':'Pescado de lata','Tocino frito':'Tocino de cerdo cocido','Carnitas':'Carnitas de cerdo','Costilla de res':'Costillas de cerdo'};
const MX_COMP={},MX_FALTA=[];
const MEXICANOS=(()=>{const m={};for(const a of ALIMENTOS.concat(PLATILLOS))if(!m[a[0]])m[a[0]]=a;const r1=v=>Math.round(v*10)/10;
  return MX_LISTA.split('\n').map(l=>{const [n,por,ings]=l.split('|'),L=ings.split(',').map(t=>{const [k,g]=t.trim().split(' ');return [MX_ING[k],+g,k]});let G=0,sinMi=0;const T=[0,0,0,0,0];let mi=null;
    for(const [q,g,k] of L){const a=m[q];if(!a){MX_FALTA.push(n+': '+k+' '+q);continue}G+=g;for(let j=0;j<4;j++)T[j]+=a[j+1]*g/100;T[4]+=(a[7]||0)*g/100;
      const x=MICROS[q]||MICROS[MX_MI[q]];if(!x)sinMi+=a[1]*g/100;else{mi=mi||Array(23).fill(0);for(let j=1;j<23;j++)mi[j]+=(x[j]||0)*g/100}}
    const f=100/G;MX_COMP[n]=L.map(([q,g])=>[q,g]);/* si falta el dato de más del 8 % de las calorías, mejor "sin dato" que una suma incompleta */if(mi&&!MICROS[n]&&sinMi<=T[0]*.08)MICROS[n]=mi.map((v,j)=>j?Math.round(v*f*100)/100:0);
    return [n,Math.round(T[0]*f),r1(T[1]*f),r1(T[2]*f),r1(T[3]*f),por,G,r1(T[4]*f)]})})();
