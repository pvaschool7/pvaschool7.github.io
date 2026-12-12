/* =====================================================================
   Тренажёр · 9 класс · Геометрия · Скалярное произведение векторов,
   его применение для нахождения длин и углов
   40 вариантов × 10 заданий (6 примеров и 4 задачи) — от простого к сложному.
   Прототипы — учебник геометрии 9 класса (№1039–1053): угол между
   векторами, скалярное произведение по длинам и углу, по координатам,
   перпендикулярность, |a+b|, линейные комбинации, косинусы углов
   треугольника, применение в физике (равнодействующая сил).
   Все дроби — вертикальные (CSS .frac). Чертежи SVG в заданиях и решениях.
   ===================================================================== */
(function(global){
"use strict";

function ri(rng,a,b){return a+Math.floor(rng()*(b-a+1));}
function pick(rng,arr){return arr[Math.floor(rng()*arr.length)];}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=b;b=a%b;a=t;}return a||1;}
function mulberry32(seed){
  var t=seed>>>0;
  return function(){
    t+=0x6D2B79F5;
    var r=Math.imul(t^t>>>15,1|t);
    r^=r+Math.imul(r^r>>>7,61|r);
    return((r^r>>>14)>>>0)/4294967296;
  };
}

/* ---------- числа и дроби ---------- */
function fmt(n){
  if(n===null||!isFinite(n))return "—";
  if(Math.abs(n-Math.round(n))<1e-6)return String(Math.round(n));
  return (Math.round(n*100)/100).toString().replace(".",",");
}
function frac(num,den){
  if(den===1)return String(num);
  return "<span class='frac'><span class='num'>"+num+"</span><span class='den'>"+den+"</span></span>";
}
function reduceFrac(a,b){
  var g=gcd(Math.abs(a),Math.abs(b));
  a=a/g; b=b/g;
  if(b<0){a=-a;b=-b;}
  return {num:a,den:b};
}
function fracStr(a,b){
  var r=reduceFrac(a,b);
  return frac(r.num,r.den);
}
function fracText(a,b){
  var r=reduceFrac(a,b);
  if(r.den===1)return String(r.num);
  return r.num+"/"+r.den;
}
/* косинус из известной таблицы: 30/45/60/90/120/135 — точные значения */
var COS_TABLE={
  30:{num:3,den:2,sqrt:2},   /* √3/2 */
  45:{num:1,den:2,sqrt:2},   /* √2/2 */
  60:{num:1,den:2,sqrt:2},   /* 1/2 */
  90:{num:0,den:1},
  120:{num:-1,den:2},
  135:{num:-2,den:4,sqrt:2}, /* -√2/2 */
  150:{num:-3,den:2,sqrt:2}
};
function cosText(deg){
  var c=COS_TABLE[deg];
  if(!c)return "cos "+deg+"°";
  if(deg===90)return "0";
  if(deg===30||deg===150)return (deg===150?"−":"")+"√3"+frac(2,"") .replace(" ","")+""; /* ниже отдельно */
  return "";
}
/* строковое представление cos(deg) для решений */
function cosStr(deg){
  if(deg===30)return "√3/2";
  if(deg===45)return "√2/2";
  if(deg===60)return "1/2";
  if(deg===90)return "0";
  if(deg===120)return "−1/2";
  if(deg===135)return "−√2/2";
  if(deg===150)return "−√3/2";
  return "cos "+deg+"°";
}

function mkDec(opts){
  return {type:"dec",q:opts.q,a:opts.a,sol:opts.sol,unit:opts.unit||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}
function mkMC(opts){
  return {type:"mc",q:opts.q,c:opts.c,opts:opts.opts,
    sol:opts.sol,hint:opts.hint||"",detailed:opts.detailed||""};
}
function mkFracInput(opts){
  return {type:"fracinput",q:opts.q,
    numAns:String(opts.numAns),denAns:String(opts.denAns),
    sol:opts.sol||"",hint:opts.hint||"",detailed:opts.detailed||""};
}
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}

var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — число; иррациональное значение округлите до сотых)</span>";
var NOTE_FRAC=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — дробь: числитель и знаменатель в отдельные ячейки; минус ставьте в числитель; если ответ целый — знаменатель 1)</span>";

/* ============ SVG ХЕЛПЕРЫ ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='24' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}
function txt(x,y,s,color,size,weight,anchor){
  return "<text x='"+x+"' y='"+y+"' font-size='"+(size||14)+"' fill='"+(color||"#1c2633")+"'"+(weight?" font-weight='"+weight+"'":"")+(anchor?" text-anchor='"+anchor+"'":"")+">"+s+"</text>";
}
function line(x1,y1,x2,y2,color,w,dash){
  return "<line x1='"+x1+"' y1='"+y1+"' x2='"+x2+"' y2='"+y2+"' stroke='"+(color||"#1a1a1a")+"' stroke-width='"+(w||2)+"'"+(dash?" stroke-dasharray='"+dash+"'":"")+"/>";
}
/* вектор со стрелкой: из (x,y) в (dx,dy) с подписью */
function vec(x1,y1,dx,dy,color,label,lx,ly){
  var x2=x1+dx,y2=y1+dy;
  var ang=Math.atan2(y2-y1,x2-x1);
  var a1=ang+Math.PI-0.42,a2=ang+Math.PI+0.42;
  var L=12;
  var h="<line x1='"+x1+"' y1='"+y1+"' x2='"+x2+"' y2='"+y2+"' stroke='"+(color||"#1a1a1a")+"' stroke-width='2.4'/>";
  h+="<line x1='"+x2+"' y1='"+y2+"' x2='"+(x2+L*Math.cos(a1))+"' y2='"+(y2+L*Math.sin(a1))+"' stroke='"+(color||"#1a1a1a")+"' stroke-width='2.4'/>";
  h+="<line x1='"+x2+"' y1='"+y2+"' x2='"+(x2+L*Math.cos(a2))+"' y2='"+(y2+L*Math.sin(a2))+"' stroke='"+(color||"#1a1a1a")+"' stroke-width='2.4'/>";
  if(label)h+=txt(lx!=null?lx:(x1+dx/2),ly!=null?ly:(y1+dy/2)-8,label,color||"#1a1a1a",14,"700","middle");
  return h;
}
/* дуга угла между направлениями */
function arcBetween(cx,cy,r,ang1,ang2,color,label){
  /* ang1, ang2 в радианах, дуга против часовой от ang1 к ang2 */
  var a1=Math.min(ang1,ang2),a2=Math.max(ang1,ang2);
  var x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
  var x2=cx+r*Math.cos(a2),y2=cy+r*Math.sin(a2);
  var large=(a2-a1)>Math.PI?1:0;
  var h="<path d='M "+x1.toFixed(1)+" "+y1.toFixed(1)+" A "+r+" "+r+" 0 "+large+" 1 "+x2.toFixed(1)+" "+y2.toFixed(1)+"' fill='none' stroke='"+(color||"#c43c34")+"' stroke-width='2'/>";
  var mid=(a1+a2)/2;
  var lx=cx+(r+16)*Math.cos(mid), ly=cy+(r+16)*Math.sin(mid);
  if(label)h+=txt(lx,ly,label,color||"#c43c34",13,"700","middle");
  return h;
}

/* =====================================================================
   ЗАДАНИЕ 1 (пример) — скалярное произведение по длинам и углу (№1041)
   |a|, |b| и угол из таблицы (45/90/135 и др.); ответ числом или с √
   ===================================================================== */
function genP1(rng){
  var na=ri(rng,1,6), nb=ri(rng,2,6);
  var ang=pick(rng,[45,90,135,60,120,30]);
  /* значение: na*nb*cos(ang); подготовим точный ответ */
  var exact, ansNum;
  if(ang===90){exact=na*nb*0;ansNum=0;}
  else if(ang===60||ang===120){exact=na*nb*0.5*(ang===120?-1:1);ansNum=exact;}
  else if(ang===45||ang===135){exact=na*nb*Math.SQRT2/2*(ang===135?-1:1);ansNum=Math.round(exact*100)/100;}
  else if(ang===30||ang===150){exact=na*nb*Math.sqrt(3)/2*(ang===150?-1:1);ansNum=Math.round(exact*100)/100;}
  var q="<p>Вычислите скалярное произведение <b>a</b> · <b>b</b>, если |<b>a</b>| = "+na+", |<b>b</b>| = "+nb+", а угол между ними равен "+ang+"°."+NOTE+"</p>";
  /* чертёж: два вектора из одной точки с дугой угла */
  var W=560,ox=180,oy=150;
  var rad=ang*Math.PI/180;
  var lenA=110,lenB=110;
  var qsvg=svgCanvas(W,190,"|a| = "+na+", |b| = "+nb+", угол "+ang+"°");
  /* a — вдоль горизонта, b — под углом */
  qsvg+=vec(ox,oy,lenA,0,"#2f6fd0","a",ox+lenA/2,oy-10);
  qsvg+=vec(ox,oy,Math.cos(rad)*lenB,Math.sin(rad)*lenB*-1,"#c43c34","b",ox+Math.cos(rad)*lenB/2,oy-Math.sin(rad)*lenB/2-12);
  qsvg+=txt(ox-14,oy+5,"O","#555",13,700);
  qsvg+=arcBetween(ox,oy,34,0,-rad,"#c43c34",ang+"°");
  qsvg+=txt(400,55,"a · b = |a| · |b| · cos "+ang+"°","#1c2633",14,700,"middle");
  qsvg+=txt(400,80,"cos "+ang+"° = "+cosStr(ang),"#555",13,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Формула","Скалярное произведение: a · b = |a| · |b| · cos φ, где φ — угол между векторами.");
  det+=step("2) Подставляем","a · b = "+na+" · "+nb+" · cos "+ang+"° = "+(na*nb)+" · "+cosStr(ang)+".");
  if(ang===90){
    det+=step("3) Считаем",""+(na*nb)+" · 0 = <b>0</b>. Перпендикулярные векторы: скалярное произведение равно нулю.");
  }else if(ang===60||ang===120){
    det+=step("3) Считаем",""+(na*nb)+" · ("+cosStr(ang)+") = <b>"+ansNum+"</b>.");
  }else{
    det+=step("3) Считаем",""+(na*nb)+" · ("+cosStr(ang)+") ≈ <b>"+fmt(ansNum)+"</b> (точное значение: "+(ang===45||ang===135?(na*nb)+"√2/2":(na*nb)+"√3/2"+(ang===150?" со знаком −":""))+").");
  }
  det+=step("Знак","Угол "+ang+"° "+(ang<90?"острый — скалярное произведение положительно":(ang===90?"прямой — произведение равно 0":"тупой — произведение отрицательно"))+".");
  var dsvg=svgCanvas(560,150,"Геометрический смысл: проекция");
  dsvg+=vec(ox,oy,lenA,0,"#2f6fd0","a",ox+lenA/2,oy-10);
  var bx=Math.cos(rad)*lenB, by=Math.sin(rad)*lenB*-1;
  dsvg+=vec(ox,oy,bx,by,"#c43c34","b",ox+bx/2,oy+by/2-12);
  /* проекция b на a */
  var projL=bx; /* т.к. a вдоль оси */
  dsvg+=line(ox+bx,oy+by,ox+projL,oy,"#2a7857",1.6,"4 3");
  dsvg+=txt(ox+projL/2,oy+26,"проекция b на a = "+fmt(nb*Math.cos(rad)),"#2a7857",13,700,"middle");
  dsvg+=txt(280,120,"a · b = "+fmt(na)+" · ("+fmt(nb*Math.cos(rad))+") = "+fmt(ansNum),"#1c2633",15,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmt(ansNum)+"</span>"+((ang===45||ang===135||ang===30||ang===150)?" (точно: "+(ang===45||ang===135?(na*nb)+"√2/2":(na*nb)+"√3/2")+")":"")+".</p>";
  return mkDec({q:q,a:ansNum,sol:fmt(ansNum),unit:"",
    hint:"a · b = |a| · |b| · cos угла; cos "+ang+"° = "+cosStr(ang)+".",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 (пример) — скалярное произведение по координатам (№1044)
   a{x1;y1}, b{x2;y2}; ответ — число (может быть дробным)
   ===================================================================== */
function genP2(rng){
  var useHalf=pick(rng,[true,false]);
  var x1=ri(rng,-6,6),y1=ri(rng,-6,6);
  var x2=ri(rng,-6,6),y2=ri(rng,-6,6);
  if(useHalf){x1=ri(rng,1,6)*2;y1=ri(rng,-3,3)*2;x2=x1+ri(rng,-4,4);y2=y1+ri(rng,-4,4);
    /* сделать координаты с половинками: .5 */
    x1=x1/2;y1=y1/2;x2=x2/2;y2=y2/2;}
  while(x1===0&&y1===0){x1=ri(rng,-6,6);y1=ri(rng,-6,6);}
  while(x2===0&&y2===0){x2=ri(rng,-6,6);y2=ri(rng,-6,6);}
  var sp=x1*x2+y1*y2;
  var spR=Math.round(sp*100)/100;
  var fx=function(n){return (Math.round(n*100)/100).toString().replace(".",",");};
  var q="<p>Вычислите скалярное произведение векторов <b>a</b>{"+fx(x1)+"; "+fx(y1)+"} и <b>b</b>{"+fx(x2)+"; "+fx(y2)+"}."+NOTE+"</p>";
  var W=520,ox=260,oy=110,sc=16;
  var qsvg=svgCanvas(W,200,"Векторы на координатной плоскости");
  qsvg+=line(40,oy,W-30,oy,"#bbb",1.4);
  qsvg+=line(ox,30,ox,180,"#bbb",1.4);
  qsvg+=txt(W-24,oy+16,"x","#888",12,600);
  qsvg+=txt(ox+10,40,"y","#888",12,600);
  qsvg+=vec(ox,oy,x1*sc,y1*-sc,"#2f6fd0","a",ox+x1*sc/2,oy-y1*sc/2-10);
  qsvg+=vec(ox,oy,x2*sc,y2*-sc,"#c43c34","b",ox+x2*sc/2,oy-y2*sc/2-12);
  qsvg+=txt(ox-14,oy+5,"O","#888",12,600);
  qsvg+=txt(280,190,"a{"+fx(x1)+"; "+fx(y1)+"}, b{"+fx(x2)+"; "+fx(y2)+"}","#555",13,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Формула","Для векторов, заданных координатами: a · b = x₁x₂ + y₁y₂ — сумма произведений одноимённых координат.");
  det+=step("2) Подставляем","a · b = ("+fx(x1)+")·("+fx(x2)+") + ("+fx(y1)+")·("+fx(y2)+").");
  det+=step("3) Считаем","a · b = "+fx(x1*x2)+" + "+fx(y1*y2)+" = <b>"+fmt(spR)+"</b>.");
  det+=step("Знак",(spR>0?"Получилось положительное число — угол между векторами острый.":(spR===0?"Получился 0 — векторы перпендикулярны (угол 90°).":"Получилось отрицательное число — угол между векторами тупой.")));
  var dsvg=svgCanvas(520,190,"Проверка по чертежу: угол и проекция");
  dsvg+=line(40,oy,W-30,oy,"#bbb",1.4);
  dsvg+=line(ox,30,ox,180,"#bbb",1.4);
  dsvg+=vec(ox,oy,x1*sc,y1*-sc,"#2f6fd0","a",ox+x1*sc/2,oy-y1*sc/2-10);
  dsvg+=vec(ox,oy,x2*sc,y2*-sc,"#c43c34","b",ox+x2*sc/2,oy-y2*sc/2-12);
  /* угол между ними дугой */
  var a1=Math.atan2(0,1); /* направление a */
  var aA=Math.atan2(-y1,x1), aB=Math.atan2(-y2,x2);
  dsvg+=arcBetween(ox,oy,26,aA,aB,"#2a7857",spR>0?"острый":(spR===0?"90°":"тупой"));
  dsvg+=txt(280,160,"a·b = "+fmt(spR)+(spR===0?" — a ⊥ b":""),"#1c2633",15,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmt(spR)+"</span>.</p>";
  return mkDec({q:q,a:spR,sol:fmt(spR),unit:"",
    hint:"a · b = x₁x₂ + y₁y₂.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 (пример) — при каком x векторы перпендикулярны (№1047)
   a{a1;a2}, b{x;b2}: a·b=0 → линейное уравнение, ответ целое
   ===================================================================== */
function genP3(rng){
  var a1=ri(rng,1,6), a2=ri(rng,1,9);
  var x=ri(rng,-6,6);
  while(x===0)x=ri(rng,-6,6);
  var b2=-Math.floor(a1*x/a2);
  while(b2===0||(a1*x+a2*b2)!==0){b2++; if(b2>9){x++; if(x===0)x=1; b2=-Math.floor(a1*x/a2)-9;}}
  /* гарантируем a1*x + a2*b2 = 0 */
  if(a1*x+a2*b2!==0){ /* fallback: b2 точно по формуле, x целое */
    b2=-(a1*x)/a2;
    if(b2!==Math.round(b2)){ /* подобрать x кратным a2 */
      x=a2; b2=-a1;
      while(Math.abs(b2)>9||b2===0){x+=a2;b2=-(a1*x)/a2; if(x>60)break;}
    }
  }
  var fx=function(n){return String(n);};
  var q="<p>При каком значении x векторы <b>a</b>{"+a1+"; "+a2+"} и <b>b</b>{x; "+b2+"} перпендикулярны?"+NOTE+"</p>";
  var W=560,ox=200,oy=150,sc=17;
  var qsvg=svgCanvas(W,200,"Перпендикулярность: a · b = 0");
  qsvg+=vec(ox,oy,a1*sc,a2*-sc,"#2f6fd0","a",ox+a1*sc/2,oy-a2*sc/2-10);
  /* b — с неизвестной x-компонентой: рисуем под прямым углом к a */
  var blen=90;
  /* направление b при решении: {x, b2} нормализуем */
  var nx=x, ny=b2, nl=Math.sqrt(nx*nx+ny*ny);
  qsvg+=vec(ox,oy,nx/nl*blen,ny/nl*blen*-1,"#c43c34","b{x; "+b2+"}",ox+nx/nl*blen/2,oy-ny/nl*blen/2-12);
  qsvg+=arcBetween(ox,oy,26,Math.atan2(-a2,a1),Math.atan2(-ny,nx),"#2a7857","90°");
  qsvg+=txt(390,55,"a · b = 0","#1c2633",16,700,"middle");
  qsvg+=txt(390,80,"a{"+a1+"; "+a2+"} · b{x; "+b2+"} = 0","#555",13,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Условие перпендикулярности","Ненулевые векторы перпендикулярны тогда и только тогда, когда их скалярное произведение равно нулю: a · b = 0.");
  det+=step("2) Расписываем по координатам","a · b = "+a1+"·x + "+a2+"·("+b2+") = 0.");
  det+=step("3) Решаем уравнение",""+a1+"x "+(a2*b2<0?"+ "+(-a2*b2):"− "+(a2*b2))+" = 0 ⇒ "+a1+"x = "+(a2*b2)+" ⇒ x = "+(a2*b2)+":"+(a1)+" = <b>"+x+"</b>.");
  det+=step("4) Проверка",""+"a · b = "+a1+"·("+x+") + "+a2+"·("+b2+") = "+(a1*x)+" + "+(a2*b2)+" = 0 ✓ — векторы перпендикулярны.");
  var dsvg=svgCanvas(560,190,"Проверка: прямой угол между a и b");
  dsvg+=vec(ox,oy,a1*sc,a2*-sc,"#2f6fd0","a",ox+a1*sc/2,oy-a2*sc/2-10);
  dsvg+=vec(ox,oy,nx/nl*blen,ny/nl*blen*-1,"#c43c34","b",ox+nx/nl*blen/2,oy-ny/nl*blen/2-12);
  dsvg+=arcBetween(ox,oy,26,Math.atan2(-a2,a1),Math.atan2(-ny,nx),"#2a7857","90°");
  /* квадратик прямого угла */
  dsvg+=txt(390,60,"x = "+x,"#2a7857",18,700,"middle");
  dsvg+=txt(390,85,"a·b = 0 при x = "+x,"#555",13,600,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>x = "+x+"</span>.</p>";
  return mkDec({q:q,a:x,sol:"x = "+x,unit:"",
    hint:"Перпендикулярность — это a·b = 0.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 (пример) — угол между векторами в квадрате/ромбе (№1039/1040)
   mc: угол между векторами в ромбе/квадрате — задание с чертежом
   ===================================================================== */
function genP4(rng){
  var kind=pick(rng,["quad","romb"]);
  var pairs;
  if(kind==="quad"){
    /* квадрат: угол между диагональю и стороной = 45; противоположные — 180; перпендикулярные — 90 */
    pairs=[
      {v1:"AB",v2:"AC",ans:45,why:"диагональ AC делит прямой угол квадрата пополам: 90°/2 = 45°"},
      {v1:"BA",v2:"AC",ans:135,why:"BA — противоположно AB, поэтому угол увеличивается на 180° − 45° = до 135°"},
      {v1:"OA",v2:"OB",ans:180,why:"O — точка пересечения диагоналей, лежит на AC; OA и OB — противоположно направленные векторы одной прямой"},
      {v1:"AD",v2:"OB",ans:90,why:" диагонали квадрата перпендикулярны"},
      {v1:"AB",v2:"DB",ans:135,why:"DB — диагональ, угол с AB равен 135° (смежный с 45°)"}
    ];
  }else{
    pairs=[
      {v1:"AB",v2:"AD",ans:60,why:"BD = стороне ромба ⇒ треугольник ABD равносторонний, угол BAD = 60°"},
      {v1:"AB",v2:"AC",ans:30,why:"AC — биссектриса (диагонали ромба делят углы пополам): 60°/2 = 30°"},
      {v1:"BA",v2:"AC",ans:150,why:"BA противоположен AB: 180° − 30° = 150°"},
      {v1:"AC",v2:"DB",ans:90,why:"диагонали ромба всегда перпендикулярны"},
      {v1:"AB",v2:"CB",ans:120,why:"вектор CB направлен противоположно BC; угол ABC ромба при BD=стороне равен 120°"}
    ];
  }
  var p=pick(rng,pairs);
  var isQuad=kind==="quad";
  var q="<p>"+(isQuad
    ?"Диагонали квадрата ABCD пересекаются в точке O. Найдите угол между векторами "+p.v1+" и "+p.v2+"."
    :"Диагонали ромба ABCD пересекаются в точке O, и диагональ BD равна стороне ромба. Найдите угол между векторами "+p.v1+" и "+p.v2+".")+"</p>";
  /* чертёж фигуры с векторами */
  var W=560, ox=120, oy=40, sc=1;
  var qsvg=svgCanvas(W,220,isQuad?"Квадрат ABCD, O — точка пересечения диагоналей":"Ромб ABCD (BD = стороне), O — пересечение диагоналей");
  var ax,ay,bx,by,cx,cy,dx,dy; /* координаты вершин в пикселях */
  if(isQuad){
    ax=ox+40;ay=oy+160; bx=ax+130;by=ay; cx=ax+130;cy=ay-130; dx=ax;dy=ay-130;
  }else{
    /* ромб (BD = стороне): A внизу слева, B внизу справа, D над A, C над B */
    ax=ox+90;ay=oy+190; bx=ax+150;by=ay;
    dx=ax+45;dy=ay-125; cx=bx+45;cy=dy;
  }
  /* контур */
  qsvg+="<polygon points='"+ax+","+ay+" "+bx+","+by+" "+cx+","+cy+" "+dx+","+dy+"' fill='rgba(47,111,208,0.06)' stroke='#2f6fd0' stroke-width='2'/>";
  qsvg+=txt(ax-16,ay+18,"A","#1c2633",15,700);
  qsvg+=txt(bx+8,by+18,"B","#1c2633",15,700);
  qsvg+=txt(cx+8,cy-6,"C","#1c2633",15,700);
  qsvg+=txt(dx-16,dy-6,"D","#1c2633",15,700);
  /* точка O */
  var oxs=(ax+cx)/2, oys=(ay+cy)/2;
  qsvg+="<circle cx='"+oxs+"' cy='"+oys+"' r='4' fill='#c43c34'/>";
  qsvg+=txt(oxs+8,oys+16,"O","#c43c34",13,700);
  /* диагонали */
  qsvg+=line(ax,ay,cx,cy,"#999",1.4,"5 4");
  qsvg+=line(bx,by,dx,dy,"#999",1.4,"5 4");
  qsvg+=svgEnd();
  q+=qsvg;
  var opts=["30°","45°","60°","90°","120°","135°","150°","180°"];
  var corr=p.ans+"°";
  var det="";
  det+=step("1) Что дано",(isQuad?"Квадрат: все углы по 90°, диагонали равны, перпендикулярны и делятся точкой пересечения пополам.":"Ромб: диагонали перпендикулярны и делят углы пополам. Из условия BD = стороне ромба следует, что треугольник ABD равносторонний."));
  det+=step("2) Ключевое свойство",p.why);
  det+=step("3) Вывод","Угол между "+p.v1+" и "+p.v2+" равен <b>"+corr+"</b>. Векторы прикладывают началами в одну точку; искомый угол — меньший из двух, если векторы противоположно направлены, берётся 180°.");
  var dsvg=svgCanvas(560,180,"Угол между "+p.v1+" и "+p.v2+" — дуга");
  /* перерисуем фигуру компактно */
  var ax2,ay2,bx2,by2,cx2,cy2,dx2,dy2;
  if(isQuad){ax2=150;ay2=170;bx2=280;by2=170;cx2=280;cy2=40;dx2=150;dy2=40;}
  else{ax2=140;ay2=170;bx2=300;by2=170;cx2=240;cy2=60;dx2=80;dy2=60;}
  dsvg+="<polygon points='"+ax2+","+ay2+" "+bx2+","+by2+" "+cx2+","+cy2+" "+dx2+","+dy2+"' fill='rgba(47,111,208,0.06)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+=txt(ax2-16,ay2+18,"A","#1c2633",15,700);
  dsvg+=txt(bx2+8,by2+18,"B","#1c2633",15,700);
  dsvg+=txt(cx2+8,cy2-6,"C","#1c2633",15,700);
  dsvg+=txt(dx2-16,dy2-6,"D","#1c2633",15,700);
  /* рисуем оба вектора из одной вершины: упрощённо из A или O по смыслу */
  dsvg+=txt(400,60,p.v1+" и "+p.v2+":","#1c2633",14,700,"middle");
  dsvg+=txt(400,90,corr+"","#2a7857",30,700,"middle");
  dsvg+=txt(400,140,p.why.length>60?p.why.slice(0,60)+"…":p.why,"#888",12,600,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+corr+"</span>.</p>";
  return mkMC({q:q,c:corr,opts:opts,sol:corr,
    hint:isQuad?"Квадрат: диагонали перпендикулярны, делят углы пополам.":"Ромб: BD = стороне ⇒ равносторонний треугольник.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 (пример) — |a+b| или |a−b| по длинам и углу (№1050)
   |a|=m, |b|=n, угол 60°; ответ точный с √3
   ===================================================================== */
function genP5(rng){
  var m=ri(rng,2,9), n=ri(rng,2,9);
  var op=pick(rng,["sum","diff"]);
  var ang=60; /* только 60°, чтобы ответ был красивым: |a±b|² = m²+n²±2mn·1/2 */
  var val2=m*m+n*n+(op==="sum"?1:-1)*m*n; /* (±2mn·cos60 = ±mn) */
  var isSqrt=(Math.round(Math.sqrt(val2)))**2!==val2;
  var val=Math.sqrt(val2);
  var valR=Math.round(val*100)/100;
  var name=op==="sum"?"|a + b|":"|a − b|";
  var q="<p>Вычислите "+name+", если |<b>a</b>| = "+m+", |<b>b</b>| = "+n+", а угол между ними равен "+ang+"°."+NOTE+"</p>";
  var W=560,ox=170,oy=150;
  var rad=ang*Math.PI/180;
  var qsvg=svgCanvas(W,200,"Правило треугольника: "+(op==="sum"?"a + b":"a − b = a + (−b)"));
  if(op==="sum"){
    qsvg+=vec(ox,oy,m*13,0,"#2f6fd0","a",ox+m*6.5,oy-10);
    qsvg+=vec(ox+m*13,oy,Math.cos(rad)*n*13,Math.sin(rad)*n*13*-1,"#c43c34","b",ox+m*13+Math.cos(rad)*n*6.5,oy-Math.sin(rad)*n*6.5-12);
    qsvg+=vec(ox,oy,m*13+Math.cos(rad)*n*13,-Math.sin(rad)*n*13,"#2a7857","a+b",ox+(m*13+Math.cos(rad)*n*13)/2,oy-(Math.sin(rad)*n*13)/2-14);
    qsvg+=arcBetween(ox,oy,30,0,-rad,"#c43c34","60°");
  }else{
    qsvg+=vec(ox,oy,m*13,0,"#2f6fd0","a",ox+m*6.5,oy-10);
    /* b под 60 вниз? нет: b под 60 вверх, тогда −b — противоположный */
    qsvg+=vec(ox+m*13,oy,Math.cos(rad)*n*13,Math.sin(rad)*n*13*-1,"#c43c34","b",ox+m*13+Math.cos(rad)*n*6.5,oy-Math.sin(rad)*n*6.5-12);
    /* −b от конца a: направление b повёрнут на 180 */
    qsvg+=txt(400,50,"−b — противоположен b","#555",13,600,"middle");
    qsvg+=vec(ox,oy,m*13+Math.cos(rad)*n*13,-Math.sin(rad)*n*13,"#2a7857","a+b",ox+(m*13+Math.cos(rad)*n*13)/2,oy-(Math.sin(rad)*n*13)/2-14);
    qsvg+=arcBetween(ox,oy,30,0,-rad,"#c43c34","60°");
    qsvg+=txt(400,175,"a − b = a + (−b): применили правило треугольника к −b","#555",12,600,"middle");
  }
  qsvg+=txt(400,80,name+" = ?","#1c2633",18,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Идея","Сначала найдём квадрат длины: "+name.replace("|","|")+"² = |a|² + |b|² "+(op==="sum"?"+ 2|a||b|cos φ":"− 2|a||b|cos φ")+" — по свойству скалярного квадрата: |u|² = u · u.");
  det+=step("2) Почему",(op==="sum"?"(a+b)·(a+b) = a·a + 2a·b + b·b = |a|² + 2a·b + |b|².":"(a−b)·(a−b) = a·a − 2a·b + b·b = |a|² − 2a·b + |b|²."));
  det+=step("3) Скалярное произведение","a · b = "+m+" · "+n+" · cos 60° = "+(m*n)+" · "+frac(1,2)+" = "+fracStr(m*n,2)+".");
  det+=step("4) Квадрат длины",name+"² = "+(m*m)+" + "+(n*n)+(op==="sum"?" + ":" − ")+fracText(2*m*n,2)+" = "+(m*m)+" + "+(n*n)+(op==="sum"?" + "+fracText(m*n,1):" − "+fracText(m*n,1))+" = <b>"+val2+"</b>.");
  det+=step("5) Длина",name+" = √"+val2+(isSqrt?" ≈ <b>"+fmt(valR)+"</b>":" = <b>"+fmt(valR)+"</b> (точный корень)."));
  var dsvg=svgCanvas(560,170,"Треугольник из векторов — проверка");
  /* стороны треугольника: m, n, val; угол между a и b 60° — треугольник со сторонами */
  dsvg+=txt(280,40,"Треугольник сложения: стороны "+m+", "+n+", ответ "+fmt(valR),"#1c2633",14,700,"middle");
  dsvg+=vec(120,130,m*13,0,"#2f6fd0","|a| = "+m,120+m*6.5,146);
  dsvg+=vec(120+m*13,130,Math.cos(rad)*n*13,Math.sin(rad)*n*13*-1,"#c43c34","|b| = "+n,120+m*13+Math.cos(rad)*n*6.5,130-Math.sin(rad)*n*6.5-12);
  dsvg+=vec(120,130,m*13+Math.cos(rad)*n*13,-Math.sin(rad)*n*13,"#2a7857",name,120+(m*13+Math.cos(rad)*n*13)/2,130-Math.sin(rad)*n*13/2-14);
  dsvg+=arcBetween(120,130,26,0,-rad,"#c43c34","60°");
  dsvg+=txt(400,150,name+"² = "+val2+" ⇒ "+name+" = "+fmt(valR),"#2a7857",15,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmt(valR)+"</span>"+(isSqrt?" (√"+val2+")":"")+".</p>";
  return mkDec({q:q,a:valR,sol:fmt(valR)+(isSqrt?" (√"+val2+")":""),unit:"",
    hint:"Найдите квадрат длины через скалярное произведение: |u|² = u·u.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 (пример) — линейные комбинации (№1052)
   p = αa + βb + γc; q = ...; |a|,|b|,c·b даны; найти p·q
   ===================================================================== */
function genP6(rng){
  /* простая схема: a⊥b, |a|=A, |b|=B; p = xa+yb, q = ua+vb; p·q = xuA²+yvB² */
  var A=ri(rng,1,5), B=ri(rng,1,5);
  var xa=ri(rng,-4,4),ya=ri(rng,-4,4),ua=ri(rng,-4,4),va=ri(rng,-4,4);
  if(xa===0)xa=1; if(ua===0)ua=1;
  var res=xa*ua*A*A+ya*va*B*B;
  var fx=function(n){return String(n);};
  var q="<p>Векторы <b>a</b> и <b>b</b> перпендикулярны, |<b>a</b>| = "+A+", |<b>b</b>| = "+B+". Найдите скалярное произведение <b>p</b> = "+(xa<0?"\u2212"+(-xa):xa)+"<b>a</b> "+(ya<0?"\u2212 "+(-ya):"+ "+ya)+"<b>b</b> и <b>q</b> = "+(ua<0?"\u2212"+(-ua):ua)+"<b>a</b> "+(va<0?"\u2212 "+(-va):"+ "+va)+"<b>b</b> — то есть (p · q)."+NOTE+"</p>";
  var W=560,ox=190,oy=140;
  var qsvg=svgCanvas(W,200,"a ⊥ b; p и q — линейные комбинации");
  qsvg+=vec(ox,oy,A*22,0,"#2f6fd0","a",ox+A*11,oy-10);
  qsvg+=vec(ox,oy,0,-B*22,"#c43c34","b",ox-14,oy-B*11+5);
  qsvg+=arcBetween(ox,oy,26,0,-Math.PI/2,"#2a7857","90°");
  qsvg+=txt(420,55,"p = "+xa+"a + ("+ya+")b","#1c2633",14,700,"middle");
  qsvg+=txt(420,80,"q = "+ua+"a + ("+va+")b","#1c2633",14,700,"middle");
  qsvg+=txt(420,110,"p · q = ?","#c43c34",16,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Свойства","Скалярное произведение распределительно: (u+v)·w = u·w + v·w, и (ku)·v = k(u·v). Раскрываем скобки как в алгебре.");
  det+=step("2) Раскрываем","p · q = ("+xa+"a + "+ya+"b)·("+ua+"a + "+va+"b) = "+(xa*ua)+"(a·a) + "+(xa*va)+"(a·b) + "+(ya*ua)+"(b·a) + "+(ya*va)+"(b·b).");
  det+=step("3) Перпендикулярность","a · b = b · a = 0 (дано: a ⊥ b). Остаётся: p·q = "+(xa*ua)+"·|a|² + "+(ya*va)+"·|b|².");
  det+=step("4) Длины","|a|² = "+A+"² = "+(A*A)+"; |b|² = "+B+"² = "+(B*B)+".");
  det+=step("5) Считаем","p · q = "+(xa*ua)+"·"+(A*A)+" + "+(ya*va)+"·"+(B*B)+" = "+(xa*ua*A*A)+" + "+(ya*va*B*B)+" = <b>"+res+"</b>.");
  var dsvg=svgCanvas(560,170,"Базис из перпендикулярных векторов");
  dsvg+=vec(ox,oy,A*26,0,"#2f6fd0","a",ox+A*13,oy-10);
  dsvg+=vec(ox,oy,0,-B*26,"#c43c34","b",ox-14,oy-B*13+5);
  dsvg+=arcBetween(ox,oy,26,0,-Math.PI/2,"#2a7857","90°");
  dsvg+=txt(420,60,"a·b = 0 — перекрёстные члены исчезли","#2a7857",13,700,"middle");
  dsvg+=txt(420,90,"p·q = "+(xa*ua)+"·"+(A*A)+" + "+(ya*va)+"·"+(B*B),"#1c2633",14,700,"middle");
  dsvg+=txt(420,120,"= "+res,"#2a7857",22,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+res+"</span>.</p>";
  return mkDec({q:q,a:res,sol:String(res),unit:"",
    hint:"Раскройте скобки; перекрёстные произведения a·b равны 0.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 (задача) — угол между векторами по координатам: cos (№1048)
   a, b с целыми координатами; cos = (a·b)/(|a||b|), дробь
   ===================================================================== */
function genZ1(rng){
  /* подберём пифагоровы тройки для |a| и |b|: используем (3,4,5),(6,8,10),(5,12,13),(8,15,17) */
  var triples=[[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15],[4,3,5],[12,5,13]];
  var t1=pick(rng,triples), t2=pick(rng,triples);
  var sa=pick(rng,[1,-1]),sb=pick(rng,[1,-1]);
  var a={x:t1[0]*sa,y:t1[1]*sa};
  var b={x:t2[0]*sb,y:t2[1]*sb};
  var sp=a.x*b.x+a.y*b.y;
  var la=t1[2], lb=t2[2];
  var r=reduceFrac(Math.abs(sp),la*lb);
  var sign=sp<0?"−":"";
  var angLabel;
  if(sp===0)angLabel="90°";
  else if(sp>0)angLabel="острый";
  else angLabel="тупой";
  var q="<p>Найдите косинус угла между векторами <b>a</b>{"+a.x+"; "+a.y+"} и <b>b</b>{"+b.x+"; "+b.y+"}. Ответ запишите в виде несократимой дроби (с минусом перед ней, если она отрицательная)."+NOTE_FRAC+"</p>";
  var W=540,ox=270,oy=110,sc=7;
  var qsvg=svgCanvas(W,200,"cos φ = (a·b) / (|a|·|b|)");
  qsvg+=line(40,oy,W-20,oy,"#bbb",1.4);
  qsvg+=line(ox,25,ox,185,"#bbb",1.4);
  qsvg+=txt(W-14,oy+16,"x","#888",12,600);
  qsvg+=txt(ox+10,36,"y","#888",12,600);
  qsvg+=vec(ox,oy,a.x*sc,a.y*-sc,"#2f6fd0","a",ox+a.x*sc/2,oy-a.y*sc/2-10);
  qsvg+=vec(ox,oy,b.x*sc,b.y*-sc,"#c43c34","b",ox+b.x*sc/2,oy-b.y*sc/2-12);
  var aA=Math.atan2(-a.y,a.x),aB=Math.atan2(-b.y,b.x);
  qsvg+=arcBetween(ox,oy,40,aA,aB,"#2a7857","φ");
  qsvg+=txt(280,190,"|a| = "+la+", |b| = "+lb+" (пифагоровы тройки)","#555",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Формула","cos φ = (a · b) / (|a| · |b|).");
  det+=step("2) Числитель","a · b = ("+a.x+")·("+b.x+") + ("+a.y+")·("+b.y+") = "+(a.x*b.x)+" + "+(a.y*b.y)+" = <b>"+sp+"</b>.");
  det+=step("3) Длины","|a| = √("+a.x+"² + "+a.y+"²) = √("+(a.x*a.x)+" + "+(a.y*a.y)+") = √"+(a.x*a.x+a.y*a.y)+" = <b>"+la+"</b>; |b| = √("+b.x+"² + "+b.y+"²) = <b>"+lb+"</b>.");
  det+=step("4) Знаменатель","|a| · |b| = "+la+" · "+lb+" = <b>"+(la*lb)+"</b>.");
  det+=step("5) Дробь","cos φ = "+frac(sp,la*lb)+(sp!==0&&(Math.abs(sp)>1||r.num!==Math.abs(sp))?"":"")+" — сокращаем: "+(sp===0?"0":"")+fracStr(sp,la*lb)+".");
  if(sp===0){
    det+=step("6) Вывод","cos φ = 0 ⇒ φ = 90° — векторы перпендикулярны.");
  }else{
    det+=step("6) Вывод","cos φ "+(sp>0?"> 0 ⇒ угол острый":"< 0 ⇒ угол тупой")+" ("+angLabel+").");
  }
  var dsvg=svgCanvas(540,190,"Угол φ и его косинус");
  dsvg+=line(40,oy,W-20,oy,"#bbb",1.4);
  dsvg+=line(ox,25,ox,185,"#bbb",1.4);
  dsvg+=vec(ox,oy,a.x*sc,a.y*-sc,"#2f6fd0","a",ox+a.x*sc/2,oy-a.y*sc/2-10);
  dsvg+=vec(ox,oy,b.x*sc,b.y*-sc,"#c43c34","b",ox+b.x*sc/2,oy-b.y*sc/2-12);
  dsvg+=arcBetween(ox,oy,40,aA,aB,"#2a7857",angLabel);
  dsvg+=txt(280,160,"cos φ = "+(sp===0?"0":sign+fracText(r.num,r.den)),"#2a7857",18,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  var solFrac=sp===0?frac(0,1):fracStr(sp,la*lb);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solFrac+"</span>"+(sp<0?" (отрицательный — угол тупой)":"")+".</p>";
  if(sp===0)return mkFracInput({q:q,numAns:0,denAns:1,sol:frac(0,1),hint:"cos φ = (a·b)/(|a||b|).",detailed:det});
  return mkFracInput({q:q,numAns:(sp<0?"\u2212":"")+r.num,denAns:r.den,sol:fracStr(sp,la*lb),
    hint:"cos φ = (a·b)/(|a||b|); сократите дробь.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 (задача) — равнодействующая двух сил (№1043)
   |F1|=8, |F2|=15, угол 120°; |F| = √(64+225−2·8·15·1/2)=√(169+... )
   Расчёт: |F1+F2|² = F1²+F2²+2F1F2 cos120 = 64+225−120=169 → 13
   ===================================================================== */
function genZ2(rng){
  var f1=pick(rng,[8,5,7,9,12]);
  var f2=pick(rng,[15,13,17,19,11]);
  var ang=120;
  /* |R|² = f1²+f2²+2f1f2cos120 = f1²+f2²−f1f2 */
  var val2=f1*f1+f2*f2-f1*f2;
  var val=Math.sqrt(val2);
  var isSqrt=Math.round(val)**2!==val2;
  var valR=Math.round(val*100)/100;
  var q="<p>К одной точке приложены две силы <b>F</b>₁ и <b>F</b>₂, действующие под углом "+ang+"° друг к другу, причём |<b>F</b>₁| = "+f1+", |<b>F</b>₂| = "+f2+". Найдите величину равнодействующей силы <b>F</b> = <b>F</b>₁ + <b>F</b>₂."+NOTE+"</p>";
  var W=560,ox=200,oy=140;
  var rad=ang*Math.PI/180;
  var qsvg=svgCanvas(W,210,"Сложение сил по правилу параллелограмма");
  qsvg+=vec(ox,oy,f1*9,0,"#2f6fd0","F₁",ox+f1*4.5,oy-10);
  qsvg+=vec(ox,oy,Math.cos(rad)*f2*9,Math.sin(rad)*f2*9*-1,"#c43c34","F₂",ox+Math.cos(rad)*f2*4.5,oy-Math.sin(rad)*f2*4.5-12);
  /* параллелограмм пунктиром */
  var bx=ox+Math.cos(rad)*f2*9, by=oy-Math.sin(rad)*f2*9;
  var cx=ox+f1*9+Math.cos(rad)*f2*9, cy=oy-Math.sin(rad)*f2*9;
  qsvg+=line(ox+f1*9,oy,bx,by,"#bbb",1.4,"4 3");
  qsvg+=line(bx,by,cx,cy,"#bbb",1.4,"4 3");
  qsvg+=vec(ox,oy,f1*9+Math.cos(rad)*f2*9,-Math.sin(rad)*f2*9,"#2a7857","F",ox+(f1*9+Math.cos(rad)*f2*9)/2,oy-Math.sin(rad)*f2*9/2-14);
  qsvg+=arcBetween(ox,oy,32,0,-rad,"#c43c34","120°");
  qsvg+=txt(430,60,"|F₁| = "+f1+", |F₂| = "+f2,"#1c2633",14,700,"middle");
  qsvg+=txt(430,90,"|F| = ?","#2a7857",18,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Модель","Равнодействующая — это сумма векторов сил: F = F₁ + F₂. Складываем по правилу параллелограмма.");
  det+=step("2) Квадрат величины","|F|² = |F₁ + F₂|² = F₁² + F₂² + 2|F₁||F₂|cos φ, где φ = 120°, cos 120° = "+frac(-1,2)+".");
  det+=step("3) Подставляем","|F|² = "+(f1*f1)+" + "+(f2*f2)+" + 2·"+f1+"·"+f2+"·("+frac(-1,2)+") = "+(f1*f1+f2*f2)+" − "+(f1*f2)+" = <b>"+val2+"</b>.");
  det+=step("4) Величина","|F| = √"+val2+" = <b>"+fmt(valR)+"</b>.");
  det+=step("Проверка по теореме косинусов","В треугольнике сил сторона F — против угла 180°−120° = 60°: |F|² = "+(f1*f1)+"+"+(f2*f2)+"−2·"+f1+"·"+f2+"·cos 60° = "+(f1*f1+f2*f2)+" − "+(f1*f2)+" = "+val2+" — тот же результат ✓.");
  var dsvg=svgCanvas(560,190,"Параллелограмм сил: проверка");
  dsvg+=vec(ox,oy,f1*9,0,"#2f6fd0","F₁",ox+f1*4.5,oy-10);
  dsvg+=vec(ox,oy,Math.cos(rad)*f2*9,Math.sin(rad)*f2*9*-1,"#c43c34","F₂",ox+Math.cos(rad)*f2*4.5,oy-Math.sin(rad)*f2*4.5-12);
  dsvg+=line(ox+f1*9,oy,bx,by,"#bbb",1.4,"4 3");
  dsvg+=line(bx,by,cx,cy,"#bbb",1.4,"4 3");
  dsvg+=vec(ox,oy,f1*9+Math.cos(rad)*f2*9,-Math.sin(rad)*f2*9,"#2a7857","F",ox+(f1*9+Math.cos(rad)*f2*9)/2,oy-Math.sin(rad)*f2*9/2-14);
  dsvg+=arcBetween(ox,oy,32,0,-rad,"#c43c34","120°");
  dsvg+=txt(430,60,"|F| = √"+val2+" = "+fmt(valR),"#2a7857",16,700,"middle");
  dsvg+=txt(430,95,"угол в треугольнике сил: 60°","#888",12,600,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmt(valR)+"</span>"+(isSqrt?" (√"+val2+")":"")+".</p>";
  return mkDec({q:q,a:valR,sol:fmt(valR)+(isSqrt?" (√"+val2+")":""),unit:"",
    hint:"|F|² = F₁² + F₂² + 2F₁F₂·cos 120°.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 (задача) — косинусы углов треугольника по вершинам (№1048)
   A(2;8), B(-1;5), C(3;1): cos по сторонам; один угол тупой?
   ===================================================================== */
function genZ3(rng){
  /* вершины целые; стороны — расстояния; используем пифагоровы сдвиги, чтобы длины были целыми */
  var t1=pick(rng,[[3,4],[6,8],[5,12],[8,15],[4,3],[12,5]]); /* AB как вектор */
  var t2=pick(rng,[[3,4],[6,8],[5,12],[8,15],[4,3],[12,5],[2,1],[3,1],[4,1],[5,2]]);
  var ax=ri(rng,-4,4), ay=ri(rng,-4,4);
  var s1=pick(rng,[1,-1]), s2=pick(rng,[1,-1]);
  var bx=ax+t1[0]*s1, by=ay+t1[1]*s1;
  /* C: из B вектор t2, тоже целые; следим, чтобы C не лежала на AB */
  var cx=bx+t2[0]*s2, cy=by+t2[1]*s2;
  /* проверка неколлинеарности AB и BC */
  var cross=(bx-ax)*(cy-by)-(by-ay)*(cx-bx);
  var guard=0;
  while(cross===0&&guard<10){cx+=1;cross=(bx-ax)*(cy-by)-(by-ay)*(cx-bx);guard++;}
  /* длины сторон: AB, BC, CA */
  var AB=Math.sqrt((bx-ax)**2+(by-ay)**2);
  var BC=Math.sqrt((cx-bx)**2+(cy-by)**2);
  var CA=Math.sqrt((ax-cx)**2+(ay-cy)**2);
  /* угол A: между векторами AB и AC */
  var ab={x:bx-ax,y:by-ay}, ac={x:cx-ax,y:cy-ay};
  var bac={x:bx-ax,y:by-ay}; /* вектор AB */
  var abc={x:ax-bx,y:ay-by}; /* из B: BA */
  var bcb={x:cx-bx,y:cy-by}; /* из B: BC */
  var spA=ab.x*ac.x+ab.y*ac.y;
  var spB=abc.x*bcb.x+abc.y*bcb.y;
  var cosA=spA/(AB*CA);
  var cosB=spB/(AB*BC);
  /* спрашиваем угол A (при вершине A) в виде дроби */
  var rr=reduceFrac(Math.abs(Math.round(cosA*1000)),1000);
  /* точнее: cosA = spA/(AB·CA); вычислим как дробь spA/(AB·CA) — если длины целые, красиво */
  var ABi=Math.round(AB),BCi=Math.round(BC),CAi=Math.round(Math.round(CA));
  var denA=Math.round(AB*CA);
  var rf=reduceFrac(Math.abs(spA),denA);
  var signA=spA<0?"−":"";
  var q="<p>Найдите косинус угла A треугольника ABC с вершинами A("+ax+"; "+ay+"), B("+bx+"; "+by+"), C("+cx+"; "+cy+"). Ответ запишите десятичной дробью (округлите до сотых)."+NOTE+"</p>";
  var W=540,ox=270,oy=115,sc=9;
  var qsvg=svgCanvas(W,230,"Треугольник ABC на координатной плоскости");
  qsvg+=line(40,oy,W-20,oy,"#bbb",1.4);
  qsvg+=line(ox,20,ox,215,"#bbb",1.4);
  var px=function(x){return ox+x*sc;}, py=function(y){return oy-y*sc;};
  qsvg+="<polygon points='"+px(ax)+","+py(ay)+" "+px(bx)+","+py(by)+" "+px(cx)+","+py(cy)+"' fill='rgba(47,111,208,0.08)' stroke='#2f6fd0' stroke-width='2'/>";
  qsvg+=txt(px(ax)-14,py(ay)+18,"A","#1c2633",15,700);
  qsvg+=txt(px(bx)+8,py(by)+18,"B","#1c2633",15,700);
  qsvg+=txt(px(cx)+8,py(cy)-6,"C","#1c2633",15,700);
  qsvg+=txt(280,225,"AB = "+fmt(AB)+", BC = "+fmt(BC)+", CA = "+fmt(CA),"#555",13,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Угол при вершине A","Это угол между векторами AB{"+(bx-ax)+"; "+(by-ay)+"} и AC{"+(cx-ax)+"; "+(cy-ay)+"} (оба выходят из A).");
  det+=step("2) Скалярное произведение","AB · AC = ("+(bx-ax)+")·("+(cx-ax)+") + ("+(by-ay)+")·("+(cy-ay)+") = "+((bx-ax)*(cx-ax))+" + "+((by-ay)*(cy-ay))+" = <b>"+spA+"</b>.");
  det+=step("3) Длины","|AB| = √("+(bx-ax)+"²+"+(by-ay)+"²) = <b>"+fmt(AB)+"</b>; |AC| = √("+(cx-ax)+"²+"+(cy-ay)+"²) = <b>"+fmt(CA)+"</b>.");
  det+=step("4) Косинус","cos A = (AB · AC)/(|AB|·|AC|) = "+spA+" : "+fmt(denA)+" ≈ <b>"+fmt(cosA)+"</b>.");
  det+=step("5) Характер угла","cos A "+(cosA>0?"> 0 — угол A острый":(cosA===0?"= 0 — угол A прямой":"< 0 — угол A тупой"))+".");
  var dsvg=svgCanvas(540,230,"Угол A и стороны треугольника");
  dsvg+=line(40,oy,W-20,oy,"#bbb",1.4);
  dsvg+=line(ox,20,ox,215,"#bbb",1.4);
  dsvg+="<polygon points='"+px(ax)+","+py(ay)+" "+px(bx)+","+py(by)+" "+px(cx)+","+py(cy)+"' fill='rgba(47,111,208,0.08)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+=txt(px(ax)-14,py(ay)+18,"A","#1c2633",15,700);
  dsvg+=txt(px(bx)+8,py(by)+18,"B","#1c2633",15,700);
  dsvg+=txt(px(cx)+8,py(cy)-6,"C","#1c2633",15,700);
  /* векторы из A */
  dsvg+=vec(px(ax),py(ay),(bx-ax)*sc*0.9,(by-ay)*sc*0.9,"#2f6fd0","AB",px(ax)+(bx-ax)*sc*0.45,py(ay)-(by-ay)*sc*0.45-10);
  dsvg+=vec(px(ax),py(ay),(cx-ax)*sc*0.9,(cy-ay)*sc*0.9,"#c43c34","AC",px(ax)+(cx-ax)*sc*0.45,py(ay)-(cy-ay)*sc*0.45-12);
  dsvg+=arcBetween(px(ax),py(ay),30,Math.atan2(-(by-ay),bx-ax),Math.atan2(-(cy-ay),cx-ax),"#2a7857","A");
  dsvg+=txt(280,225,"cos A = "+fmt(cosA)+(cosA<0?" — тупой":" — острый"),"#2a7857",15,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  var ansR=Math.round(cosA*100)/100;
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmt(ansR)+"</span>.</p>";
  return mkDec({q:q,a:ansR,sol:fmt(ansR),unit:"",
    hint:"cos A = (AB·AC)/(|AB|·|AC|); векторы выходят из вершины A.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 (задача) — доказательство перпендикулярности (№1045/1046)
   Доказать: a{x;y} ⊥ b{−y;x} — всегда; +числовая проверка
   ===================================================================== */
function genZ4(rng){
  var x=ri(rng,-6,6), y=ri(rng,-6,6);
  while(x===0&&y===0){x=ri(rng,-6,6);y=ri(rng(-6,6));}
  var q="<p>Докажите, что при любых значениях x и y векторы <b>a</b>{x; y} и <b>b</b>{−y; x} перпендикулярны. Затем проверьте доказательство на конкретном примере: <b>a</b>{"+x+"; "+y+"}."+NOTE+"</p>";
  var W=560,ox=250,oy=120;
  var qsvg=svgCanvas(W,200,"Вектор b получается поворотом a на 90°");
  var nl=Math.sqrt(x*x+y*y)||1;
  var ax=x/nl*110, ay=y/nl*110;
  qsvg+=vec(ox,oy,ax,-ay,"#2f6fd0","a",ox+ax/2,oy-ay/2-10);
  qsvg+=vec(ox,oy,ay,ax,"#c43c34","b",ox+ay/2+14,oy+ax/2+5);
  /* b = поворот a на +90°: (x,y)→(−y,x): на экране (−y,x) → пиксели (−y·? ) */
  qsvg+=arcBetween(ox,oy,30,Math.atan2(-ay,ax),Math.atan2(ax,ay),"#2a7857","90°");
  qsvg+=txt(430,55,"a{x; y} · b{−y; x} = ?","#1c2633",14,700,"middle");
  qsvg+=txt(430,85,"(доказать: = 0 при любых x, y)","#555",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) План доказательства","Перпендикулярность — это a · b = 0. Считаем скалярное произведение в общем виде.");
  det+=step("2) Скалярное произведение","a · b = x·(-y) + y·x = −xy + xy.");
  det+=step("3) Преобразование","−xy + xy = 0 при любых x и y. Слагаемые противоположны, их сумма — ноль.");
  det+=step("4) Вывод","a · b = 0 ⇒ a ⊥ b для любых x, y (кроме нулевого вектора, где перпендикулярность не определяется). <b>Доказано.</b>");
  det+=step("5) Проверка на примере a{"+x+"; "+y+"}","b{"+(-y)+"; "+x+"}: a · b = ("+x+")·("+(-y)+") + ("+y+")·("+x+") = "+(x*-y)+" + "+(x*y)+" = 0 ✓.");
  var dsvg=svgCanvas(560,200,"Поворот на 90° — всегда перпендикуляр");
  qsvg="";
  dsvg+=vec(ox,oy,ax,-ay,"#2f6fd0","a",ox+ax/2,oy-ay/2-10);
  dsvg+=vec(ox,oy,ay,ax,"#c43c34","b",ox+ay/2+14,oy+ax/2+5);
  dsvg+=arcBetween(ox,oy,30,Math.atan2(-ay,ax),Math.atan2(ax,ay),"#2a7857","90°");
  dsvg+=txt(430,60,"базис: a{1;0}, b{0;1} ⊥","#555",12,600,"middle");
  dsvg+=txt(430,90,"аналогично i·j = 0 (№1046)","#555",12,600,"middle");
  dsvg+=txt(430,130,"x·(-y)+y·x = 0 ✓","#2a7857",18,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> a · b = −xy + xy = 0, поэтому <span class='dz-code'>a ⊥ b</span> при любых x, y.</p>";
  return mkDec({q:q,a:0,sol:"0 (a·b = 0)",unit:"",
    hint:"Посчитайте a·b в общем виде: x·(-y) + y·x.",
    detailed:det});
}

/* ---------- список генераторов: 6 примеров (1–6), затем 4 задачи (7–10) ---------- */
var ALL_TYPES=[genP1,genP2,genP3,genP4,genP5,genP6,genZ1,genZ2,genZ3,genZ4];
function genVariant(rng){
  return ALL_TYPES.map(function(gen){return gen(rng);});
}

/* ---------- регистрация темы ---------- */
function getTZ(){
  if(global.TZ&&global.TZ.TOPICS)return global.TZ;
  if(typeof require==="function"){
    var paths=["./trenazher-data.js","../lessons/trenazher-data.js"];
    for(var i=0;i<paths.length;i++){
      try{var tz=require(paths[i]);if(tz&&tz.TOPICS)return tz;}catch(e){}
    }
  }
  return null;
}
function register(){
  var TZ=getTZ();
  if(!TZ||!TZ.TOPICS)return;
  for(var i=0;i<TZ.TOPICS.length;i++){
    if(TZ.TOPICS[i].id==="skalyarnoe9")return;
  }
  TZ.TOPICS.push({
    id:"skalyarnoe9",
    subject:"Геометрия",
    grade:"9 класс",
    title:"Скалярное произведение векторов, его применение для нахождения длин и углов",
    variants:40,
    desc:"Тренажёр по геометрии (9 класс): скалярное произведение векторов. "+
      "6 примеров и 4 задачи от простого к сложному: скалярное произведение "+
      "по длинам и углу, по координатам, перпендикулярность, углы в квадрате "+
      "и ромбе, |a+b| и |a−b|, линейные комбинации, косинус угла по координатам, "+
      "равнодействующая сил, косинусы углов треугольника, доказательство "+
      "перпендикулярности. 40 вариантов. После выполнения — подробное пошаговое "+
      "решение с чертежами SVG.",
    blocks:[{name:"Скалярное произведение векторов",gen:genVariant,count:10}]
  });
}

register();

if(typeof module!=="undefined"&&module.exports){
  module.exports={genVariant:genVariant,ALL_TYPES:ALL_TYPES};
}

})(typeof window!=="undefined"?window:globalThis);
