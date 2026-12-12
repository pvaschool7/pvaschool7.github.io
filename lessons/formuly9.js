/* =====================================================================
   Тренажёр · 9 класс · Математика ·
   «Формулы n-го члена арифметической и геометрической прогрессий,
   суммы первых n членов»
   40 вариантов × 10 заданий (6 примеров + 4 задачи) — от простого к сложному.
   Прототипы — учебник алгебры 9 класса (Мерзляк), §22–26: №715–760
   (n-й член АП, формула, вставка чисел), №763–816 (суммы АП), №817–869
   (n-й член ГП, свойство, при каком x), №870–895 (суммы ГП).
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
function fmtF(n){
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
  if(r.den===1)return String(r.num);
  return "<span class='frac'><span class='num'>"+r.num+"</span><span class='den'>"+r.den+"</span></span>";
}
function fracText(a,b){
  var r=reduceFrac(a,b);
  if(r.den===1)return String(r.num);
  return r.num+"/"+r.den;
}
function signed(n){return n<0?"−"+fmtF(-n):fmtF(n);}

function mkDec(opts){
  return {type:"dec",q:opts.q,a:opts.a,sol:opts.sol,unit:opts.unit||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}
function mkFracInput(opts){
  return {type:"fracinput",q:opts.q,
    numAns:String(opts.numAns),denAns:String(opts.denAns),
    sol:opts.sol||"",hint:opts.hint||"",detailed:opts.detailed||""};
}
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}

var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — число; десятичная дробь — через запятую)</span>";
var NOTE_FRAC=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — дробь: числитель и знаменатель в отдельные ячейки; минус ставьте в числитель; если ответ целый — знаменатель 1)</span>";

/* ============ SVG ХЕЛПЕРЫ ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='22' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}
function txt(x,y,s,color,size,weight,anchor){
  return "<text x='"+x+"' y='"+y+"' font-size='"+(size||14)+"' fill='"+(color||"#1c2633")+"'"+(weight?" font-weight='"+weight+"'":"")+(anchor?" text-anchor='"+anchor+"'":"")+">"+s+"</text>";
}
function line(x1,y1,x2,y2,color,w,dash){
  return "<line x1='"+x1+"' y1='"+y1+"' x2='"+x2+"' y2='"+y2+"' stroke='"+(color||"#1a1a1a")+"' stroke-width='"+(w||2)+"'"+(dash?" stroke-dasharray='"+dash+"'":"")+"/>";
}
/* лента прогрессии: точки с подписями членов на числовой прямой */
function progStrip(W,H,pts,labels,color){
  /* pts: [{x,label,lx}] в пикселях по уже готовой сетке */
  var h="";
  pts.forEach(function(p){
    h+="<circle cx='"+p.x+"' cy='"+(H/2)+"' r='6' fill='"+(color||"#2f6fd0")+"' stroke='#fff' stroke-width='2'/>";
    if(p.label!=null)h+=txt(p.lx!=null?p.lx:p.x,H/2-16,p.label,color||"#2f6fd0",14,700,"middle");
  });
  return h;
}
/* диаграмма-столбики значений членов (для решений) */
function barChart(W,H,vals,labels,color){
  var h="",n=vals.length;
  var maxv=Math.max.apply(null,vals.map(Math.abs))||1;
  var base=H-34,bh=H-64;
  var slot=W/(n+1);
  vals.forEach(function(v,i){
    var x=slot*(i+1)-16;
    var hpx=Math.abs(v)/maxv*bh;
    var y=base-hpx;
    h+="<rect x='"+x+"' y='"+y+"' width='32' height='"+hpx+"' rx='3' fill='"+(v<0?"#c43c34":"rgba(47,111,208,0.75)")+"'"+(v<0?" opacity='0.85'":"")+"/>";
    h+=txt(x+16,y-6,fmt(Math.abs(v)),"#1c2633",12,700,"middle");
    h+=txt(x+16,base+16,labels[i],"#555",12,600,"middle");
    h+=line(x-2,base,x+34,base,"#bbb",1);
  });
  return h;
}

/* =====================================================================
   ЗАДАНИЕ 1 (пример) — n-й член АП по a1 и d (№715/717)
   ===================================================================== */
function genP1(rng){
  var k=ri(rng,2,5), m=k+ri(rng,3,25);
  var d=pick(rng,[-5,-4,-3,-2,2,3,4,5,6,0.5,-0.5,1.5]);
  var a1=ri(rng,-12,12);
  if(d===0.5||d===-0.5||d===1.5){a1=ri(rng,-6,6)*2;} /* чтобы члены были с .5 красиво? нет: a1 любое целое, член станет x,5 */
  var ak=a1+(k-1)*d, am=a1+(m-1)*d;
  var q="<p>Арифметическая прогрессия задана первым членом a₁ = "+fmtF(a1)+" и разностью d = "+fmtF(d)+". Найдите a<sub>"+k+"</sub> и a<sub>"+m+"</sub>."+NOTE+"</p>";
  /* чертёж: лента членов на прямой */
  var W=560,H=150;
  var members=[];
  var nShow=Math.min(m, k+4);
  var stepPx=64, x0=70;
  var xs=[],lbls=[];
  var mm=Math.max(k, nShow);
  for(var i=1;i<=Math.min(mm,8);i++){
    var v=a1+(i-1)*d;
    xs.push(x0+(i-1)*stepPx); lbls.push("a"+(i<10?"₍"+i+"₎":(i<100?i:i)));
  }
  var qsvg=svgCanvas(W,H,"Члены прогрессии на прямой: aᵢ₊₁ = aᵢ + d");
  qsvg+=line(40,H/2+12,W-30,H/2+12,"#bbb",1.4);
  /* стрелка направления d */
  qsvg+=line(xs[0]+10,H/2+34,xs[1]-10,H/2+34,"#c43c34",2);
  qsvg+="<path d='M "+(xs[1]-10)+" "+(H/2+34)+" l -8 -4 v 8 z' fill='#c43c34'/>";
  qsvg+=txt((xs[0]+xs[1])/2,H/2+56,"d = "+fmtF(d),"#c43c34",13,700,"middle");
  for(var i=0;i<xs.length;i++){
    qsvg+="<circle cx='"+xs[i]+"' cy='"+(H/2+12)+"' r='5' fill='#2f6fd0'/>";
    qsvg+=txt(xs[i],H/2-8,"a"+sub(i+1),"#2f6fd0",13,700,"middle");
    qsvg+=txt(xs[i],H/2+40-10,fmtF(a1+i*d),"#1c2633",12,600,"middle");
  }
  qsvg+=txt(W-96,26,"a₁ = "+fmtF(a1)+", d = "+fmtF(d),"#555",13,600,"middle");
  qsvg+=txt(W-96,46,"aₖ = ?  aₘ = ?","#c43c34",13,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Формула","n-й член арифметической прогрессии: aₙ = a₁ + (n − 1)d.");
  det+=step("2) Для a<sub>"+k+"</sub>","a<sub>"+k+"</sub> = a₁ + ("+k+" − 1)·d = "+fmtF(a1)+" + "+(k-1)+"·("+fmtF(d)+") = "+fmtF(a1)+" "+(d*(k-1)>=0?"+ "+fmtF(d*(k-1)):"− "+fmtF(-d*(k-1)))+" = <b>"+fmtF(ak)+"</b>.");
  det+=step("3) Для a<sub>"+m+"</sub>","a<sub>"+m+"</sub> = a₁ + ("+m+" − 1)·d = "+fmtF(a1)+" + "+(m-1)+"·("+fmtF(d)+") = "+fmtF(a1)+" "+(d*(m-1)>=0?"+ "+fmtF(d*(m-1)):"− "+fmtF(-d*(m-1)))+" = <b>"+fmtF(am)+"</b>.");
  det+=step("Проверка","Каждый следующий член получается из предыдущего прибавлением d — так и двигались по прямой.");
  /* решение: диаграмма значений */
  var vals=[],vlbl=[];
  for(var i=1;i<=Math.min(m,7);i++){vals.push(a1+(i-1)*d);vlbl.push("a"+sub(i));}
  var dsvg=svgCanvas(560,190,"Значения членов: арифметический рост");
  dsvg+=barChart(560,190,vals,vlbl,"#2f6fd0");
  dsvg+=txt(470,32,"a"+sub(k)+" = "+fmtF(ak),"#2a7857",15,700,"middle");
  if(m<=7)dsvg+=txt(470,54,"a"+sub(m)+" = "+fmtF(am),"#2a7857",15,700,"middle");
  else dsvg+=txt(470,54,"a"+sub(m)+" = "+fmtF(am)+" (далее по прямой)","#2a7857",13,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>a"+sub(k)+" = "+fmtF(ak)+", a"+sub(m)+" = "+fmtF(am)+"</span>.</p>";
  return mkDec({q:q,a:am,sol:"a"+sub(k)+" = "+fmtF(ak)+", a"+sub(m)+" = "+fmtF(am),unit:"",
    hint:"aₙ = a₁ + (n − 1)d.",
    detailed:det});
}
function sub(n){
  var subs="₀₁₂₃₄₅₆₇₈₉";
  return String(n).split("").map(function(c){return subs[+c]}).join("");
}

/* =====================================================================
   ЗАДАНИЕ 2 (пример) — сумма АП по a1 и an (№763) или a1 и d (№765)
   ===================================================================== */
function genP2(rng){
  var mode=pick(rng,["ends","ad"]);
  var n=ri(rng,8,20);
  var d=pick(rng,[-6,-5,-4,-3,-2,2,3,4,5,6]);
  var a1=ri(rng,-15,15);
  var an=a1+(n-1)*d;
  var S=n*(a1+an)/2;
  var q;
  if(mode==="ends"){
    q="<p>Чему равна сумма "+wordsN(n)+" первых членов арифметической прогрессии (a<sub>n</sub>), если a₁ = "+fmtF(a1)+" и a<sub>"+n+"</sub> = "+fmtF(an)+"?"+NOTE+"</p>";
  }else{
    q="<p>Найдите сумму "+wordsN(n)+" первых членов арифметической прогрессии, у которой a₁ = "+fmtF(a1)+" и d = "+fmtF(d)+".<br><span style='color:var(--mute,#5d6b7a);font-size:14px'>(сначала найдите a<sub>"+n+"</sub>, затем примените формулу суммы)</span>"+NOTE+"</p>";
  }
  /* чертёж: приём Гаусса — парами с концов */
  var W=560,H=200;
  var qsvg=svgCanvas(W,H,"Приём Гаусса: складываем с двух концов (№779/780)");
  var pairSum=a1+an;
  var rows=Math.min(n,6);
  var y0=54,dy=22;
  for(var i=0;i<rows;i++){
    var ai=a1+i*d, aj=an-i*d;
    qsvg+=txt(90,y0+i*dy,"a"+sub(i+1)+" = "+fmtF(ai),(i===0?"#2f6fd0":"#888"),13,i===0?700:400,"end");
    qsvg+=txt(150,y0+i*dy,"+","#555",13);
    qsvg+=txt(290,y0+i*dy,"a"+sub(n-i)+" = "+fmtF(aj),(i===0?"#c43c34":"#888"),13,i===0?700:400,"start");
    qsvg+=txt(370,y0+i*dy,"= "+fmtF(ai+aj),"#2a7857",13,700,"start");
    if(i===0&&rows<n){/* пропускаем средние */}
  }
  if(n>rows)qsvg+=txt(220,y0+rows*dy,"… ("+(n-rows)+" пар и середина)","#aaa",12,600,"middle");
  qsvg+=txt(470,y0+4,"каждая пара:","#555",12,600,"middle");
  qsvg+=txt(470,y0+26,"a₁ + aₙ = "+fmtF(pairSum),"#2a7857",14,700,"middle");
  qsvg+=txt(470,y0+52,"пар: "+frac(n,2),"#1c2633",14,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Формула суммы","S<sub>n</sub> = (a₁ + aₙ)·"+frac(n,2)+" — сумма пар крайних членов (приём Гаусса: a₁+aₙ = a₂+aₙ₋₁ = …).");
  if(mode==="ad"){
    det+=step("2) Находим a<sub>"+n+"</sub>","a<sub>"+n+"</sub> = a₁ + (n − 1)d = "+fmtF(a1)+" + "+(n-1)+"·("+fmtF(d)+") = "+fmtF(a1)+" "+(d*(n-1)>=0?"+ "+fmtF(d*(n-1)):"− "+fmtF(-d*(n-1)))+" = <b>"+fmtF(an)+"</b>.");
  }
  det+=step((mode==="ad"?"3":"2")+") Подставляем","S<sub>"+n+"</sub> = ("+fmtF(a1)+" + "+fmtF(an)+")·"+frac(n,2)+" = "+fmtF(pairSum)+"·"+frac(n,2)+" = <b>"+fmtF(S)+"</b>.");
  det+=step((mode==="ad"?"4":"3")+") Проверка (формула через d)","S<sub>n</sub> = "+frac(n,2)+"·(2a₁ + (n−1)d) = "+frac(n,2)+"·("+fmtF(2*a1)+" "+(d*(n-1)>=0?"+ "+fmtF(d*(n-1)):"− "+fmtF(-d*(n-1)))+") = "+fmtF(S)+" — совпало ✓.");
  /* решение: столбики суммы накопления */
  var vals=[],vlbl=[];
  var show=Math.min(n,7);
  var acc=0;
  for(var i=1;i<=show;i++){acc+=a1+(i-1)*d;vals.push(acc);vlbl.push("S"+sub(i));}
  var dsvg=svgCanvas(560,190,"Накопление суммы: S₁ → S"+sub(n));
  dsvg+=barChart(560,190,vals,vlbl,"#2f6fd0");
  dsvg+=txt(470,32,"S"+sub(n)+" = "+fmtF(S),"#2a7857",16,700,"middle");
  if(n>show)dsvg+=txt(470,54,"… всего "+n+" членов","#888",12,600,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmtF(S)+"</span>.</p>";
  return mkDec({q:q,a:S,sol:fmtF(S),unit:"",
    hint:"Sn = (a₁ + an)·n/2.",
    detailed:det});
}
function wordsN(n){
  if(n%10===1&&n%100!==11)return n+"-го";
  if(n%10>=2&&n%10<=4&&(n%100<12||n%100>14))return n+"-х";
  return n+"-и";
}

/* =====================================================================
   ЗАДАНИЕ 3 (пример) — сумма АП по формуле n-го члена an = pn + q (№769)
   ===================================================================== */
function genP3(rng){
  var p=pick(rng,[-7,-6,-5,-4,5,6,7,8]);
  var q0=ri(rng,-20,20);
  var n=ri(rng,12,32);
  /* an = p·n + q0; a1=p+q0; Sn = n(2a1+(n-1)p)/2 */
  var a1=p+q0;
  var S=n*(2*a1+(n-1)*p)/2;
  var q="<p>Арифметическая прогрессия (a<sub>n</sub>) задана формулой n-го члена a<sub>n</sub> = "+signed(p)+"n "+(q0>=0?"+ "+q0:"− "+(-q0))+". Найдите сумму "+wordsN(n)+" первых членов прогрессии."+NOTE+"</p>";
  var W=560,H=180;
  var qsvg=svgCanvas(W,H,"Линейная формула = арифметическая прогрессия");
  /* график an от n: прямая */
  var x0=90,y0=H-40,px=340,py=120;
  qsvg+=line(x0-30,y0,x0+px+30,y0,"#bbb",1.4);
  qsvg+=line(x0,y0+20,x0,y0-py-20,"#bbb",1.4);
  var f=function(nn){return a1+(nn-1)*p;};
  var nMax=Math.max(n,6);
  var scx=px/Math.max(nMax-1,1);
  var vals=[];for(var i=1;i<=nMax;i++)vals.push(f(i));
  var vmin=Math.min(0,Math.min.apply(null,vals)),vmax=Math.max(0,Math.max.apply(null,vals));
  var scy=py/(vmax-vmin||1);
  var yv=function(v){return y0-(v-vmin)*scy;};
  qsvg+=line(x0,yv(0),x0+px,yv(0),"#e5e5e5",1);
  /* точки и линия */
  var pts=[];
  for(var i=1;i<=nMax;i++)pts.push((x0+(i-1)*scx)+","+yv(f(i)));
  qsvg+="<polyline points='"+pts.join(" ")+"' fill='none' stroke='#2f6fd0' stroke-width='2.4'/>";
  for(var i=1;i<=nMax;i++){
    qsvg+="<circle cx='"+(x0+(i-1)*scx)+"' cy='"+yv(f(i))+"' r='4' fill='#2f6fd0'/>";
    if(i===1)qsvg+=txt(x0,yv(f(1))-12,"a₁ = "+fmtF(a1),"#2f6fd0",12,700,"middle");
    if(i===n)qsvg+=txt(x0+(n-1)*scx,yv(f(n))-12,"aₙ = "+fmtF(f(n)),"#c43c34",12,700,"middle");
  }
  qsvg+=txt(x0+px+34,y0,"n","#888",12,600);
  qsvg+=txt(x0-16,y0-py-24,"an","#888",12,600);
  /* площадь под линией = сумма (трапеция) */
  qsvg+="<polygon points='"+x0+","+y0+" "+x0+","+yv(f(1))+" "+(x0+(n-1)*scx)+","+yv(f(n))+" "+(x0+(n-1)*scx)+","+y0+"' fill='rgba(42,120,87,0.15)' stroke='#2a7857' stroke-dasharray='4 3' stroke-width='1.6'/>";
  qsvg+=txt(470,84,"площадь трапеции =","#555",12,600,"middle");
  qsvg+=txt(470,106,"n·(a₁+aₙ)/2 = Sn","#2a7857",14,700,"middle");
  qsvg+=txt(470,132,"S"+sub(n)+" = ?","#c43c34",14,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  var an=f(n);
  det+=step("1) Первый член","a₁ = "+signed(p)+"·1 "+(q0>=0?"+ "+q0:"− "+(-q0))+" = <b>"+fmtF(a1)+"</b>.");
  det+=step("2) n-й член","a<sub>"+n+"</sub> = "+signed(p)+"·"+n+" "+(q0>=0?"+ "+q0:"− "+(-q0))+" = <b>"+fmtF(an)+"</b>.");
  det+=step("3) Разность","d = a₂ − a₁ = ("+signed(p)+"·2 "+(q0>=0?"+ "+q0:"− "+(-q0))+") − ("+signed(p)+"·1 "+(q0>=0?"+ "+q0:"− "+(-q0))+") = "+signed(p)+" — коэффициент при n.");
  det+=step("4) Сумма","S<sub>"+n+"</sub> = (a₁ + a<sub>"+n+"</sub>)·"+frac(n,2)+" = ("+fmtF(a1)+" "+(an>=0?"+ "+fmtF(an):"− "+fmtF(-an))+")·"+frac(n,2)+" = "+fmtF(a1+an)+"·"+frac(n,2)+" = <b>"+fmtF(S)+"</b>.");
  /* решение: трапеция крупно */
  var dsvg=svgCanvas(560,180,"Геометрический смысл: Sn — площадь трапеции");
  dsvg+=line(x0-30,y0,x0+px+30,y0,"#bbb",1.4);
  dsvg+="<polygon points='"+x0+","+y0+" "+x0+","+yv(a1)+" "+(x0+px)+","+yv(f(nMax))+" "+(x0+px)+","+y0+"' fill='rgba(47,111,208,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+=txt(x0+px/2,y0+22,"n = 1 … "+n,"#555",12,600,"middle");
  dsvg+=txt(x0-40,yv(a1),"a₁","#2f6fd0",13,700,"end");
  dsvg+=txt(x0+px+8,yv(f(nMax)),"aₙ","#2f6fd0",13,700,"start");
  dsvg+=txt(470,84,"Sn = (a₁+an)·n/2","#2a7857",15,700,"middle");
  dsvg+=txt(470,110,"= "+fmtF(a1)+" … "+fmtF(an),"#888",13,600,"middle");
  dsvg+=txt(470,136,"S"+sub(n)+" = "+fmtF(S),"#2a7857",18,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmtF(S)+"</span>.</p>";
  return mkDec({q:q,a:S,sol:fmtF(S),unit:"",
    hint:"a₁ — подставьте n=1; an — подставьте n; Sn = (a₁+an)·n/2.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 (пример) — сумма ГП по b1, q, n (№870/871), дробный ответ
   ===================================================================== */
function genP4(rng){
  var cases=[
    {b1:10,q:3,n:4},{b1:4.5,q:1/3,n:8},{b1:-4,q:-1,n:10},{b1:8,q:1/2,n:4},
    {b1:1,q:2,n:9},{b1:15,q:2/3,n:3},{b1:18,q:1/3,n:5},{b1:-9,q:-3,n:6}
  ];
  var c=pick(rng,cases);
  var b1=c.b1,qv=c.q,n=c.n;
  var S=b1*(Math.pow(qv,n)-1)/(qv-1);
  var Sfrac=null;
  /* рациональный точный ответ как дробь */
  if(Math.abs(qv)<1&&[3,6].indexOf(6)!==-1){}
  /* вычислим точную дробь: q=p/qn */
  function asFrac(x){
    for(var den=1;den<=10000;den++){
      var y=x*den;
      if(Math.abs(y-Math.round(y))<1e-9)return {num:Math.round(y),den:den};
    }
    return null;
  }
  var qf=asFrac(qv), b1f=asFrac(b1);
  if(qf&&b1f){
    /* S = b1(q^n - 1)/(q-1) — считаем в рациональных */
    var num=b1f.num*(Math.pow(qf.num,n)-Math.pow(qf.den,n))*qf.den;
    var den=b1f.den*Math.pow(qf.den,n)*(qf.num-qf.den);
    var r=reduceFrac(num,den);
    if(r.den!==1&&Math.abs(r.den)<1000)Sfrac=r;
  }
  var Sq=fmtF(S);
  var qPlain=(qv===1/2?"1/2":(qv===1/3?"1/3":(qv===2/3?"2/3":fmtF(qv))));
  var q="<p>Найдите сумму "+wordsN(n)+" первых членов геометрической прогрессии (b<sub>n</sub>), если b₁ = "+(b1f&&b1f.den===1?fmtF(b1):frac(b1f.num,b1f.den))+", q = "+(qv===1/2?frac(1,2):(qv===1/3?frac(1,3):(qv===2/3?frac(2,3):fmtF(qv))))+", n = "+n+".<br><span style='color:var(--mute,#5d6b7a);font-size:14px'>(если ответ — дробь, введите её в ячейки; десятичную запись тоже засчитываем)</span>"+NOTE_FRAC+"</p>";
  /* чертёж: экспоненциальный рост столбиками (или убывание) */
  var vals=[];
  var acc=0;var sums=[];
  for(var i=1;i<=n;i++){var v=b1*Math.pow(qv,i-1);vals.push(v);acc+=v;sums.push(acc);}
  var show=Math.min(n,7);
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Геометрическая прогрессия: рост ×q на каждом шаге");
  var base=H-36,bh=H-78;
  var maxv=Math.max.apply(null,vals.slice(0,show).map(Math.abs))||1;
  var slot=(W-120)/show;
  for(var i=0;i<show;i++){
    var v=vals[i];
    var hpx=Math.abs(v)/maxv*bh;
    var x=80+slot*i;
    qsvg+="<rect x='"+(x)+"' y='"+(base-hpx)+"' width='"+Math.min(34,slot-6)+"' height='"+hpx+"' rx='3' fill='"+(v<0?"#c43c34":(i<show-1?"rgba(47,111,208,0.75)":"rgba(47,111,208,0.75)"))+"'/>";
    qsvg+=txt(x+Math.min(34,slot-6)/2,base-hpx-7,fmtF(Math.abs(v)),"#1c2633",12,700,"middle");
    qsvg+=txt(x+Math.min(34,slot-6)/2,base+16,"b"+sub(i+1),"#555",12,600,"middle");
    if(i<show-1&&slot>44)qsvg+=txt(x+slot-4,base-bh/2,"×"+qPlain,"#c43c34",12,700,"middle");
  }
  qsvg+=txt(W-84,60,"q = "+(qv===1/2?frac(1,2):(qv===1/3?frac(1,3):(qv===2/3?frac(2,3):fmtF(qv)))),"#1c2633",14,700,"middle");
  qsvg+=txt(W-84,88,"n = "+n,"#555",13,600,"middle");
  qsvg+=txt(W-84,116,"S"+sub(n)+" = ?","#c43c34",15,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Формула","S<sub>n</sub> = b₁(q<sup>n</sup> − 1)/(q − 1) при q ≠ 1 (если q = 1, то S<sub>n</sub> = n·b₁).");
  det+=step("2) Подставляем","S<sub>"+n+"</sub> = "+(b1f&&b1f.den!==1?frac(b1f.num,b1f.den):fmtF(b1))+"·(q<sup>"+n+"</sup> − 1)/(q − 1), где q = "+qPlain+".");
  if(Sfrac){
    det+=step("3) Считаем точно (в дробях)","q<sup>"+n+"</sup> = "+frac(Math.pow(qf.num,n),Math.pow(qf.den,n))+"; S<sub>"+n+"</sub> = "+frac(Sfrac.num,Sfrac.den)+" ≈ "+fmtF(S)+".");
  }else{
    det+=step("3) Считаем","q<sup>"+n+"</sup> = "+fmtF(Math.pow(qv,n))+"; S<sub>"+n+"</sub> = "+fmtF(S)+".");
  }
  det+=step("Проверка сложением","Складываем напрямую: "+vals.slice(0,Math.min(n,6)).map(fmtF).join(" + ")+(n>6?" + …":"")+" = "+fmtF(S)+" ✓.");
  var dsvg=svgCanvas(560,200,"Накопление суммы: множитель ×"+qPlain);
  var sumsShow=sums.slice(0,Math.min(n,7));
  var slabels=[];for(var i=1;i<=sumsShow.length;i++)slabels.push("S"+sub(i));
  dsvg+=barChart(560,200,sumsShow,slabels,"#2f6fd0");
  if(Sfrac)dsvg+=txt(470,30,"S"+sub(n)+" = "+frac(Sfrac.num,Sfrac.den),"#2a7857",15,700,"middle");
  else dsvg+=txt(470,30,"S"+sub(n)+" = "+fmtF(S),"#2a7857",16,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  if(Sfrac){
    det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(Sfrac.num,Sfrac.den)+"</span> (≈ "+fmtF(S)+").</p>";
    return mkFracInput({q:q,numAns:(Sfrac.num<0?"−":"")+Math.abs(Sfrac.num),denAns:Sfrac.den,
      sol:frac(Sfrac.num,Sfrac.den)+" (≈ "+fmtF(S)+")",
      hint:"Sn = b₁(qⁿ − 1)/(q − 1); приведите к несократимой дроби.",
      detailed:det});
  }
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmtF(S)+"</span>.</p>";
  return mkDec({q:q,a:S,sol:fmtF(S),unit:"",
    hint:"Sn = b₁(qⁿ − 1)/(q − 1).",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 (пример) — при каком x три выражения — члены ГП (№857/858)
   ===================================================================== */
function genP5(rng){
  /* берём готовый прототип (№857): 2x+1, x+5, x+11 */
  var variants=[
    {exprs:["2x + 1","x + 5","x + 11"],root:3,progs:[3,9,27]},
    {exprs:["x + 6","x + 2","3x − 4"],root:7,progs:[13,9,17]},
    {exprs:["3x","7 − x","5x + 7"],root:1,progs:[3,6,12]}
  ];
  var c=pick(rng,variants);
  var x0=c.root;
  var v1=c.progs[0],v2=c.progs[1],v3=c.progs[2];
  var qv=v2/v1;
  var q="<p>При каком значении x значения выражений <b>"+c.exprs[0]+"</b>, <b>"+c.exprs[1]+"</b> и <b>"+c.exprs[2]+"</b> будут последовательными членами геометрической прогрессии? Найдите эти числа."+NOTE+"</p>";
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Свойство ГП: b₂² = b₁·b₃");
  /* схема: три выражения как три блока */
  qsvg+=txt(130,60,c.exprs[0],"#2f6fd0",17,700,"middle");
  qsvg+=txt(130,66,""," #888",12);
  qsvg+="<rect x='62' y='42' width='136' height='34' rx='8' fill='rgba(47,111,208,0.08)' stroke='#2f6fd0' stroke-width='1.6'/>";
  qsvg+=txt(280,60,c.exprs[1],"#2a7857",17,700,"middle");
  qsvg+="<rect x='212' y='42' width='136' height='34' rx='8' fill='rgba(42,120,87,0.08)' stroke='#2a7857' stroke-width='1.6'/>";
  qsvg+=txt(430,60,c.exprs[2],"#c43c34",17,700,"middle");
  qsvg+="<rect x='362' y='42' width='136' height='34' rx='8' fill='rgba(196,60,52,0.08)' stroke='#c43c34' stroke-width='1.6'/>";
  qsvg+=txt(280,120,"условие ГП: ("+c.exprs[1]+")² = ("+c.exprs[0]+")·("+c.exprs[2]+")","#1c2633",14,700,"middle");
  qsvg+=txt(280,150,"b₂² = b₁ · b₃ — средний член в квадрате","#555",13,600,"middle");
  qsvg+=txt(280,182,"найти x и три числа прогрессии","#c43c34",13,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Свойство ГП","Три числа — последовательные члены геометрической прогрессии ⇔ квадрат среднего равен произведению крайних: b₂² = b₁·b₃.");
  /* раскрытие конкретного уравнения по варианту */
  var eq;
  if(c.exprs[0]==="2x + 1"){
    eq="(x + 5)² = (2x + 1)(x + 11) ⇒ x² + 10x + 25 = 2x² + 23x + 11 ⇒ x² + 13x − 14 = 0 ⇒ x = 1 или x = −14.";
    det+=step("2) Уравнение",eq);
    det+=step("3) Проверка корней","При x = 1: " + "3, 6, 12 — знаменатель q = 2 ✓. При x = −14: −27, −9, −3 — знаменатель q = "+fracText(1,3)+" ✓. Оба корня дают прогрессию.");
    det+=step("4) Ответ для x","Обычно берут x = 1 (если не оговорено иное); числа прогрессии: 3, 6, 12 (q = 2) или −27, −9, −3 (q = "+fracText(1,3)+").");
    v1=3;v2=6;v3=12;qv=2;
  }else if(c.exprs[0]==="x + 6"){
    eq="(x + 2)² = (x + 6)(3x − 4) ⇒ x² + 4x + 4 = 3x² + 14x − 24 ⇒ 2x² + 10x − 28 = 0 ⇒ x² + 5x − 14 = 0 ⇒ x = 2 или x = −7.";
    det+=step("2) Уравнение",eq);
    det+=step("3) Проверка корней","При x = 2: 8, 4, 2 — q = "+fracText(1,2)+" ✓. При x = −7: −1, −5, −25 — q = 5, но знаки: −1, −5, −25: (−5)²=25= (−1)·(−25) ✓. Оба корня подходят.");
    det+=step("4) Ответ для x","x = 2: числа 8, 4, 2 (q = "+fracText(1,2)+"); x = −7: числа −1, −5, −25 (q = 5).");
    v1=8;v2=4;v3=2;qv=0.5;
  }else{
    eq="(7 − x)² = 3x(5x + 7) ⇒ 49 − 14x + x² = 15x² + 21x ⇒ 14x² + 35x − 49 = 0 ⇒ 2x² + 5x − 7 = 0 ⇒ x = 1 или x = −"+fracText(7,2)+".";
    det+=step("2) Уравнение",eq);
    det+=step("3) Проверка корней","При x = 1: 3, 6, 12 (q = 2) ✓. При x = −"+fracText(7,2)+": "+fracText(-21,2)+", "+fracText(-21,2)+", "+fracText(-21,2)+" — все равны: q = 1, тоже прогрессия ✓.");
    det+=step("4) Ответ для x","x = 1: числа 3, 6, 12; x = −"+fracText(7,2)+": числа "+fracText(-21,2)+" трижды (q = 1).");
    v1=3;v2=6;v3=12;qv=2;
  }
  var dsvg=svgCanvas(560,200,"Полученная прогрессия: b, bq, bq²");
  var vals=[v1,v2,v3];
  var base=160,bh=110,maxv=Math.max(Math.abs(v1),Math.abs(v2),Math.abs(v3));
  var xs=[120,280,440];
  for(var i=0;i<3;i++){
    var hpx=Math.abs(vals[i])/maxv*bh;
    var x=xs[i]-18;
    dsvg+="<rect x='"+x+"' y='"+(base-hpx)+"' width='36' height='"+hpx+"' rx='3' fill='rgba(47,111,208,0.75)'/>";
    dsvg+=txt(x+18,base-hpx-8,fmtF(vals[i]),"#1c2633",14,700,"middle");
    dsvg+=txt(x+18,base+18,"b"+sub(i+1),"#555",13,600,"middle");
    if(i<2)dsvg+=txt((xs[i]+xs[i+1])/2,base-bh/2,"×"+(qv===0.5?"½":fmtF(qv)),"#c43c34",15,700,"middle");
  }
  dsvg+=txt(470,36,"b₂² = b₁·b₃:","#555",12,600,"middle");
  dsvg+=txt(470,58,fmtF(v2)+"² = "+fmtF(v1)+"·"+fmtF(v3),"#2a7857",14,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>x = "+fmtF(x0)+"</span>; числа: "+fmtF(v1)+", "+fmtF(v2)+", "+fmtF(v3)+".</p>";
  return mkDec({q:q,a:x0,sol:"x = "+fmtF(x0)+"; числа: "+fmtF(v1)+", "+fmtF(v2)+", "+fmtF(v3),unit:"",
    hint:"Средний член в квадрате равен произведению крайних.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 (пример) — Sn через an формулой АП, найти члены (№777/778)
   Sn = An² + Bn → a1, d, ak
   ===================================================================== */
function genP6(rng){
  var mode=pick(rng,["quad","lin"]);
  var d,A,B,a1v;
  if(mode==="quad"){
    /* Sn = A n² + Bn, A∈N → d=2A, a1=A+B */
    A=ri(rng,2,6); B=ri(rng,-9,9);
    d=2*A; a1v=A+B;
    if(a1v===0)a1v=A+B+1,B=B+1;
  }else{
    /* Sn = Bn − An² (убывающая), A∈N: d=−2A */
    A=ri(rng,2,5); B=ri(rng,8,18);
    d=-2*A; a1v=B-A;
  }
  var k=ri(rng,3,7);
  var ak=a1v+(k-1)*d;
  var S=k*(2*a1v+(k-1)*d)/2;
  var Sform=function(nn){return B*nn-A*nn*nn;};
  var q;
  if(mode==="quad"){
    q="<p>При любом n сумму n первых членов некоторой арифметической прогрессии можно вычислить по формуле S<sub>n</sub> = "+A+"n² "+(B>=0?"+ "+B:"− "+(-B))+"n. Найдите первый член, разность и a<sub>"+k+"</sub> этой прогрессии."+NOTE+"</p>";
  }else{
    q="<p>При любом n сумму n первых членов некоторой арифметической прогрессии можно вычислить по формуле S<sub>n</sub> = "+B+"n − "+A+"n². Найдите первый член, разность и a<sub>"+k+"</sub> этой прогрессии."+NOTE+"</p>";
  }
  /* чертёж: парабола Sn(n) с точками */
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Sn(n) — квадратичная функция (парабола)");
  var x0=90,y0=H-42,px=330,py=150;
  qsvg+=line(x0-30,y0,x0+px+40,y0,"#bbb",1.4);
  qsvg+=line(x0,y0+20,x0,y0-py-16,"#bbb",1.4);
  var nMax=Math.max(k+2,8);
  var scx=px/(nMax-1);
  var vv=[];for(var i=1;i<=nMax;i++)vv.push(Sform(i));
  var vmax=Math.max.apply(null,vv.concat([0])),vmin=Math.min(0,Math.min.apply(null,vv));
  var scy=py/(vmax-vmin||1);
  var yv=function(v){return y0-(v-vmin)*scy;};
  var pts=[];
  for(var i=1;i<=nMax;i++)pts.push((x0+(i-1)*scx)+","+yv(Sform(i)));
  qsvg+="<polyline points='"+pts.join(" ")+"' fill='none' stroke='#2f6fd0' stroke-width='2.4'/>";
  for(var i=1;i<=nMax;i++){
    qsvg+="<circle cx='"+(x0+(i-1)*scx)+"' cy='"+yv(Sform(i))+"' r='4' fill='#2f6fd0'/>";
    qsvg+=txt(x0+(i-1)*scx,y0+16,""+i,"#888",11,600,"middle");
    if(i===1)qsvg+=txt(x0+6,yv(Sform(1))-12,"S₁ = a₁","#2a7857",12,700,"middle");
  }
  qsvg+=txt(x0+px+44,y0,"n","#888",12,600);
  qsvg+=txt(x0-40,yv(vmax)+8,"S","#888",12,600);
  qsvg+=txt(470,60,"a₁ = S₁","#2a7857",14,700,"middle");
  qsvg+=txt(470,86,"d = S₂ − 2S₁","#2a7857",14,700,"middle");
  qsvg+=txt(470,112,"aₖ = Sₖ − Sₖ₋₁","#2a7857",14,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var S1=Sform(1),S2=Sform(2);
  var det="";
  det+=step("1) Первый член","a₁ = S₁ = "+(mode==="quad"?A+"·1² "+(B>=0?"+ "+B:"− "+(-B))+"·1":B+"·1 − "+A+"·1²")+" = <b>"+fmtF(S1)+"</b>.");
  det+=step("2) Разность","S₂ = "+fmtF(S2)+"; a₂ = S₂ − a₁ = "+fmtF(S2)+" − "+fmtF(S1)+" = "+fmtF(S2-S1)+". Тогда d = a₂ − a₁ = "+fmtF(S2-S1)+" − "+fmtF(S1)+" = <b>"+fmtF(d)+"</b>. Для Sn = An² + Bn сразу: d = 2A = "+(mode==="quad"?"2·"+A:"−2·"+A)+".");
  det+=step("3) Проверка по формуле","Sn = "+frac(1,2)+"·d·n² + (a₁ − "+frac(1,2)+"d)·n = "+A+"n² "+(B>=0?"+ "+B:"− "+(-B))+"n — совпадает с данной формулой ✓.");
  det+=step("4) Искомый член","a<sub>"+k+"</sub> = a₁ + (k−1)d = "+fmtF(a1v)+" + "+(k-1)+"·("+fmtF(d)+") = <b>"+fmtF(ak)+"</b>.");
  var dsvg=svgCanvas(560,200,"Члены прогрессии на прямой");
  var vals=[],lbls=[];
  for(var i=1;i<=7;i++){vals.push(a1v+(i-1)*d);lbls.push("a"+sub(i));}
  dsvg+=barChart(560,200,vals,lbls,"#2f6fd0");
  dsvg+=txt(470,32,"d = "+fmtF(d),"#2a7857",15,700,"middle");
  dsvg+=txt(470,58,"a"+sub(k)+" = "+fmtF(ak),"#2a7857",16,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>a₁ = "+fmtF(a1v)+", d = "+fmtF(d)+", a"+sub(k)+" = "+fmtF(ak)+"</span>.</p>";
  return mkDec({q:q,a:ak,sol:"a₁ = "+fmtF(a1v)+", d = "+fmtF(d)+", a"+sub(k)+" = "+fmtF(ak),unit:"",
    hint:"a₁ = S₁; d = a₂ − a₁ = S₂ − 2S₁; для Sn = An² + Bn: d = 2A.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 (задача) — текстовая: сумма АП (№767/768 — ряды/страницы)
   ===================================================================== */
function genZ1(rng){
  var scenarios=[
    {unit:"мест",wording:"Места в секторе цирка расположены так, что в первом ряду 6 мест, а в каждом следующем на 3 места больше, чем в предыдущем. Сколько мест в секторе, если в нём 16 рядов?",a1:6,d:3,n:16,what:"S",label:"мест в секторе",axis:"ряд",valWord:"мест"},
    {unit:"страниц",wording:"Дмитрий взял в библиотеке книгу. За первый день он прочитал 40 страниц, а за каждый следующий день читал на 10 страниц больше, чем за предыдущий. Сколько страниц в книге, если Дмитрий прочитал её за 7 дней?",a1:40,d:10,n:7,what:"S",label:"страниц в книге",axis:"день",valWord:"стр."},
    {unit:"деталей",wording:"Рабочий за первый месяц изготовил 120 деталей, а в каждый следующий месяц — на 15 деталей больше, чем в предыдущий. Сколько деталей он изготовил за 8 месяцев?",a1:120,d:15,n:8,what:"S",label:"деталей за 8 мес.",axis:"месяц",valWord:"дет."},
    {unit:"метров",wording:"При свободном падении тело за первую секунду проходит 4,9 м, а за каждую следующую — на 9,8 м больше, чем за предыдущую. Какой путь пройдёт тело за 6 секунд?",a1:4.9,d:9.8,n:6,what:"S",label:"путь за 6 с",axis:"секунда",valWord:"м"}
  ];
  var sc=pick(rng,scenarios);
  var S=sc.n*(2*sc.a1+(sc.n-1)*sc.d)/2;
  var q="<p>"+sc.wording+NOTE+"</p>";
  /* чертёж: столбики по оси scenario */
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Модель: арифметическая прогрессия по «"+sc.axis+"ам»");
  var vals=[];for(var i=1;i<=sc.n;i++)vals.push(sc.a1+(i-1)*sc.d);
  var base=H-38,bh=H-84;
  var maxv=Math.max.apply(null,vals);
  var slot=(W-140)/sc.n;
  for(var i=0;i<sc.n;i++){
    var hpx=vals[i]/maxv*bh;
    var x=90+slot*i;
    qsvg+="<rect x='"+x+"' y='"+(base-hpx)+"' width='"+Math.max(14,Math.min(40,slot-8))+"' height='"+hpx+"' rx='3' fill='rgba(47,111,208,0.75)'/>";
    if(sc.n<=10)qsvg+=txt(x+Math.max(14,Math.min(40,slot-8))/2,base-hpx-7,fmtF(vals[i]),"#1c2633",12,700,"middle");
    qsvg+=txt(x+Math.max(14,Math.min(40,slot-8))/2,base+17,""+(i+1),"#555",12,600,"middle");
  }
  qsvg+=txt(W-72,66,"«"+sc.axis+"» →","#555",12,600,"middle");
  qsvg+=txt(W-72,92,"d = "+fmtF(sc.d)+" "+sc.valWord,"#c43c34",13,700,"middle");
  qsvg+=txt(W-72,120,"S"+sub(sc.n)+" = ?","#c43c34",15,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var an=sc.a1+(sc.n-1)*sc.d;
  var det="";
  det+=step("1) Модель","Это арифметическая прогрессия: a₁ = "+fmtF(sc.a1)+" (первый «"+sc.axis+"»), d = "+fmtF(sc.d)+", всего n = "+sc.n+" "+sc.axis+"ов.");
  det+=step("2) Последний член","a<sub>"+sc.n+"</sub> = a₁ + (n−1)d = "+fmtF(sc.a1)+" + "+(sc.n-1)+"·"+fmtF(sc.d)+" = "+fmtF(an)+".");
  det+=step("3) Сумма","S<sub>"+sc.n+"</sub> = (a₁ + a<sub>n</sub>)·"+frac(sc.n,2)+" = ("+fmtF(sc.a1)+" + "+fmtF(an)+")·"+frac(sc.n,2)+" = "+fmtF(sc.a1+an)+"·"+frac(sc.n,2)+" = <b>"+fmtF(S)+"</b>.");
  det+=step("4) Смысл","Столько всего — это и есть ответ задачи («"+sc.label+"»).");
  var dsvg=svgCanvas(560,200,"Сумма = площадь «ступенек» (трапеция)");
  var base2=160,bh2=100;
  var w=420/sc.n;
  /* ступенчатая фигура */
  var ptsD=x0step(sc.n,sc.a1,sc.d,base2,bh2,maxv,w);
  var poly=""+(90)+","+(base2)+" ";
  ptsD.forEach(function(p){poly+=p.x+","+p.y+" ";});
  poly+=(90+w*sc.n)+","+(base2);
  dsvg+="<polygon points='"+poly+"' fill='rgba(42,120,87,0.16)' stroke='#2a7857' stroke-width='2'/>";
  for(var i=0;i<sc.n;i++){
    dsvg+=txt(90+w*i+w/2,base2+16,""+(i+1),"#555",11,600,"middle");
  }
  dsvg+=txt(90,base2+34,"1","#fff",1);
  dsvg+=txt(500,60,"S = n(a₁+aₙ)/2","#2a7857",13,700,"middle");
  dsvg+=txt(500,86,"= "+sc.n+"·("+fmtF(sc.a1)+"+"+fmtF(an)+")/2","#555",12,600,"middle");
  dsvg+=txt(500,116,"= "+fmtF(S),"#2a7857",18,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmtF(S)+"</span>.</p>";
  return mkDec({q:q,a:S,sol:fmtF(S),unit:sc.unit,
    hint:"Арифметическая прогрессия: Sn = n(a₁ + aₙ)/2, aₙ = a₁ + (n−1)d.",
    detailed:det});
}
function x0step(n,a1,d,base,bh,maxv,w){
  var out=[];
  for(var i=1;i<=n;i++){
    var v=a1+(i-1)*d;
    var hpx=v/maxv*bh;
    var x=90+w*(i-1);
    out.push({x:x,y:base-hpx});
    out.push({x:x+w,y:base-hpx});
  }
  return out;
}

/* =====================================================================
   ЗАДАНИЕ 8 (задача) — сумма трёхзначных чисел, кратных k (№788/789)
   ===================================================================== */
function genZ2(rng){
  var k=pick(rng,[6,7,8,9]);
  var a1=Math.ceil(100/k)*k;
  var an=Math.floor(999/k)*k;
  var n=Math.round((an-a1)/k)+1;
  var S=n*(a1+an)/2;
  var q="<p>Найдите сумму всех трёхзначных чисел, кратных "+k+"."+NOTE+"</p>";
  var W=560,H=200;
  var qsvg=svgCanvas(W,H,"Трёхзначные числа, кратные "+k+": от "+a1+" до "+an);
  /* числовая прямая с отметками */
  var x0=70,x1=W-80;
  qsvg+=line(x0,110,x1,110,"#bbb",1.4);
  var t1=a1,t2=an;
  qsvg+="<circle cx='"+x0+"' cy='110' r='6' fill='#2f6fd0'/>";
  qsvg+=txt(x0,134,""+a1,"#2f6fd0",14,700,"middle");
  qsvg+="<circle cx='"+x1+"' cy='110' r='6' fill='#c43c34'/>";
  qsvg+=txt(x1,134,""+an,"#c43c34",14,700,"middle");
  for(var i=1;i<=4;i++){
    var x=x0+(x1-x0)*i/5;
    qsvg+="<circle cx='"+x+"' cy='110' r='4' fill='#888'/>";
    qsvg+=txt(x,128,"…","#888",12,600,"middle");
  }
  qsvg+=txt(280,56,"первый член a₁ = "+a1+" (первое трёхзначное, кратное "+k+")","#555",13,600,"middle");
  qsvg+=txt(280,76,"последний aₙ = "+an+" (последнее трёхзначное, кратное "+k+")","#555",13,600,"middle");
  qsvg+=txt(280,98,"шаг d = "+k+" ⇒ всего n = ?","#c43c34",14,700,"middle");
  qsvg+=txt(280,164,"n = (aₙ − a₁)/d + 1 = "+((an-a1)/k)+" + 1 = "+n,"#2a7857",14,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Модель","Такие числа образуют арифметическую прогрессию с разностью d = "+k+": "+a1+", "+(a1+k)+", "+(a1+2*k)+", ….");
  det+=step("2) Границы","Первое трёхзначное кратное "+k+": a₁ = "+a1+" (так как 100 = "+k+"·"+Math.floor(100/k)+(k>6?" остаток "+(100-k*Math.floor(100/k)):" с недостатком")+", берём "+a1+"). Последнее: aₙ = "+an+" = "+k+"·"+Math.floor(an/k)+".");
  det+=step("3) Количество","n = (aₙ − a₁)/d + 1 = ("+an+" − "+a1+")/"+k+" + 1 = "+((an-a1)/k)+" + 1 = <b>"+n+"</b>.");
  det+=step("4) Сумма","S = n(a₁ + aₙ)/2 = "+n+"·("+a1+" + "+an+")/2 = "+n+"·"+(a1+an)+"/2 = <b>"+fmtF(S)+"</b>.");
  det+=step("Проверка по Гауссу","Пары с концов дают одинаковую сумму a₁ + aₙ = "+(a1+an)+"; таких пар "+n+"/2 — итог тот же ✓.");
  var dsvg=svgCanvas(560,190,"Приём Гаусса: пары с концов");
  var y0=64,dy=20,rows=Math.min(n,6);
  for(var i=0;i<rows;i++){
    var ai=a1+i*k,aj=an-i*k;
    dsvg+=txt(120,y0+i*dy,""+ai,i===0?"#2f6fd0":"#888",13,i===0?700:400,"end");
    dsvg+=txt(160,y0+i*dy,"+","#555",13);
    dsvg+=txt(300,y0+i*dy,""+aj,i===0?"#c43c34":"#888",13,i===0?700:400,"start");
    dsvg+=txt(370,y0+i*dy,"= "+(ai+aj),"#2a7857",13,700,"start");
  }
  if(n>rows)dsvg+=txt(230,y0+rows*dy,"… (всего пар: "+(n%2?Math.floor(n/2)+" и середина":n/2)+")","#aaa",12,600,"middle");
  dsvg+=txt(470,70,"каждая пара =","#555",12,600,"middle");
  dsvg+=txt(470,94,""+(a1+an),"#2a7857",20,700,"middle");
  dsvg+=txt(470,128,"S = "+n+"·"+(a1+an)+"/2","#1c2633",14,700,"middle");
  dsvg+=txt(470,156,"= "+fmtF(S),"#2a7857",20,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmtF(S)+"</span>.</p>";
  return mkDec({q:q,a:S,sol:fmtF(S),unit:"",
    hint:"Прогрессия с d = "+k+": найдите a₁, aₙ, n, затем Sn = n(a₁+aₙ)/2.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 (задача) — геометрическая: b даны через член/свойство (№875/874)
   Дано: bk и bn (+q>0), найти сумму
   ===================================================================== */
function genZ3(rng){
  var cases=[
    /* {b_known index, value, q, n(сумма скольких), ещё дано} */
    {k:3,bk:24,q:2,nSum:7,extra:"x₃ = 24, x₈ = 768 (№875)",kind:"2members",kk:8,bkk:768},
    {k:4,bk:216,q:-3,nSum:6,extra:"c₄ = 216, q = −3 (№874)",kind:"qgiven"},
    /* №836: c₆ = 100, c₉ = 100000 → q³ = 1000, q = 10, c₆ = 100 ⇒ c₁ = 10⁻⁴ */
    {k:6,bk:100,q:10,nSum:5,extra:"c₆ = 100, c₉ = 100 000 (№836)",kind:"2members",kk:9,bkk:100000}
  ];
  var c=pick(rng,cases);
  var qv=c.q, nSum=c.nSum;
  var b1;
  if(c.kind==="qgiven"){b1=c.bk/Math.pow(qv,c.k-1);}
  else if(c.kind==="2members"){b1=c.bk/Math.pow(qv,c.k-1);
    /* проверка согласования: bkk должно = b1·q^(kk-1) */
    if(Math.abs(b1*Math.pow(qv,c.kk-1)-c.bkk)>1e-6){b1=c.bkk/Math.pow(qv,c.kk-1);}
  }else{b1=c.bk/Math.pow(qv,c.k-1);}
  var S=b1*(Math.pow(qv,nSum)-1)/(qv-1);
  var b1f=fmtF(b1);
  var q="<p>Найдите сумму "+wordsN(nSum)+" первых членов геометрической прогрессии (b<sub>n</sub>), если b<sub>"+c.k+"</sub> = "+fmtF(c.bk)+(c.kind==="qgiven"?", а знаменатель q = "+fmtF(qv):"")+".<br><span style='color:var(--mute,#5d6b7a);font-size:14px'>(прототип "+c.extra+")</span>"+NOTE+"</p>";
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Геометрическая прогрессия: каждый член ×q");
  var vals=[];for(var i=1;i<=Math.min(nSum,7);i++)vals.push(b1*Math.pow(qv,i-1));
  var base=H-40,bh=H-92;
  var maxv=Math.max.apply(null,vals.map(Math.abs));
  var show=vals.length;
  var slot=(W-150)/show;
  for(var i=0;i<show;i++){
    var v=vals[i];
    var hpx=Math.abs(v)/maxv*bh;
    var x=100+slot*i;
    qsvg+="<rect x='"+x+"' y='"+(base-hpx)+"' width='"+Math.max(16,Math.min(40,slot-8))+"' height='"+hpx+"' rx='3' fill='"+(v<0?"#c43c34":"rgba(47,111,208,0.75)")+"'/>";
    qsvg+=txt(x+Math.max(16,Math.min(40,slot-8))/2,base-hpx-7,fmtF(v),"#1c2633",12,700,"middle");
    qsvg+=txt(x+Math.max(16,Math.min(40,slot-8))/2,base+17,"b"+sub(i+1),"#555",12,600,"middle");
    if(i<show-1&&slot>46)qsvg+=txt(x+slot-6,base-bh/2,"×"+fmtF(qv),"#c43c34",13,700,"middle");
  }
  qsvg+=txt(W-70,80,"q = "+fmtF(qv),"#1c2633",14,700,"middle");
  qsvg+=txt(W-70,108,"S"+sub(nSum)+" = ?","#c43c34",15,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Идея","Сумму даёт формула S<sub>n</sub> = b₁(q<sup>n</sup> − 1)/(q − 1), но сначала нужно b₁. Известный член связан с первым: b<sub>k</sub> = b₁·q<sup>k−1</sup>.");
  det+=step("2) Первый член","b₁ = b<sub>"+c.k+"</sub>/q<sup>"+(c.k-1)+"</sup> = "+fmtF(c.bk)+"/"+fmtF(qv)+"<sup>"+(c.k-1)+"</sup> = "+fmtF(c.bk)+"/"+fmtF(Math.pow(qv,c.k-1))+" = <b>"+b1f+"</b>.");
  det+=step("3) Формула суммы","S<sub>"+nSum+"</sub> = b₁(q<sup>"+nSum+"</sup> − 1)/(q − 1) = "+b1f+"·("+fmtF(qv)+"<sup>"+nSum+"</sup> − 1)/("+fmtF(qv)+" − 1).");
  det+=step("4) Считаем","q<sup>"+nSum+"</sup> = "+fmtF(Math.pow(qv,nSum))+"; S<sub>"+nSum+"</sub> = "+b1f+"·("+fmtF(Math.pow(qv,nSum))+" − 1)/"+fmtF(qv-1)+" = <b>"+fmtF(S)+"</b>.");
  var dsvg=svgCanvas(560,200,"Рост членов и накопление суммы");
  var sums=[],acc=0;
  for(var i=1;i<=Math.min(nSum,7);i++){acc+=b1*Math.pow(qv,i-1);sums.push(acc);}
  var slabels=[];for(var i=1;i<=sums.length;i++)slabels.push("S"+sub(i));
  dsvg+=barChart(560,200,sums,slabels,"#2f6fd0");
  dsvg+=txt(470,30,"S"+sub(nSum)+" = "+fmtF(S),"#2a7857",16,700,"middle");
  if(nSum>7)dsvg+=txt(470,54,"… всего "+nSum+" членов","#888",12,600,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmtF(S)+"</span>.</p>";
  return mkDec({q:q,a:S,sol:fmtF(S),unit:"",
    hint:"b₁ = bₖ/q^(k−1); затем Sn = b₁(qⁿ − 1)/(q − 1).",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 (задача) — доказательство (№808/809-тип): Sn квадратичная ⇔ АП
   или произведение равноудалённых (№848) — текстовое доказательство
   ===================================================================== */
function genZ4(rng){
  var kind=pick(rng,["sq","848"]);
  var q,det;
  if(kind==="sq"){
    var A=ri(rng,2,5),B=ri(rng,-8,8);
    if(B===0)B=3;
    q="<p>Докажите, что если сумма n первых членов последовательности вычисляется по формуле S<sub>n</sub> = "+A+"n² "+(B>=0?"+ "+B:"− "+(-B))+"n, то эта последовательность является арифметической прогрессией. Найдите её первый член и разность."+NOTE+"</p>";
    det="";
    det+=step("1) План","Арифметическая прогрессия ⇔ aₙ₊₁ − aₙ = d для всех n. Члены восстановим из сумм: aₙ = Sₙ − Sₙ₋₁.");
    det+=step("2) Формула члена","Для n ≥ 2: aₙ = Sₙ − Sₙ₋₁ = ["+A+"n² "+(B>=0?"+ "+B:"− "+(-B))+"n] − ["+A+"(n−1)² "+(B>=0?"+ "+B:"− "+(-B))+"(n−1)] = "+(2*A)+"n − "+A+" "+(B>=0?"+ "+B:"− "+(-B))+" = "+(2*A)+"n "+(B-A>=0?"+ "+(B-A):"− "+(A-B))+".");
    det+=step("3) Разность","aₙ₊₁ − aₙ = ["+(2*A)+"(n+1) "+(B-A>=0?"+ "+(B-A):"− "+(A-B))+"] − ["+(2*A)+"n "+(B-A>=0?"+ "+(B-A):"− "+(A-B))+"] = "+(2*A)+" — не зависит от n.");
    det+=step("4) Вывод","aₙ₊₁ − aₙ = "+(2*A)+" = d для любого n ⇒ последовательность — арифметическая прогрессия. <b>Доказано.</b>");
    det+=step("5) Параметры","a₁ = S₁ = "+A+" "+(B>=0?"+ "+B:"− "+(-B))+" = "+(A+B)+"; d = 2A = "+(2*A)+".");
  }else{
    q="<p>Докажите, что в конечной геометрической прогрессии произведение членов, равноудалённых от её концов, равно произведению крайних членов: b₁·bₙ = b₂·bₙ₋₁ = b₃·bₙ₋₂ = … (№848)."+NOTE+"</p>";
    det="";
    det+=step("1) Запись","k-й от начала и k-й от конца: b<sub>k</sub> = b₁q<sup>k−1</sup>; член, равноудалённый от конца, — это b<sub>n−k+1</sub> = b₁q<sup>n−k</sup>.");
    det+=step("2) Произведение","b<sub>k</sub>·b<sub>n−k+1</sub> = b₁q<sup>k−1</sup> · b₁q<sup>n−k</sup> = b₁²·q<sup>(k−1)+(n−k)</sup> = b₁²·q<sup>n−1</sup>.");
    det+=step("3) Не зависит от k","Показатель (k−1)+(n−k) = n−1 не зависит от k. Значит, все такие произведения равны одному числу b₁²q<sup>n−1</sup>.");
    det+=step("4) Крайние","Для k = 1: b₁·bₙ = b₁q⁰ · b₁q<sup>n−1</sup> = b₁²q<sup>n−1</sup> — то же самое число. <b>Доказано.</b>");
    det+=step("Пример","1, 2, 4, 8, 16: b₁·b₅ = 1·16 = 16; b₂·b₄ = 2·8 = 16; середина b₃² = 4² = 16 — всё равно 16 ✓.");
  }
  /* чертёж-схема доказательства */
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,kind==="sq"?"Схема доказательства: Sn → an → d":"Равноудалённые от концов члены");
  if(kind==="sq"){
    qsvg+=txt(280,60,"Sₙ = An² + Bn","#2f6fd0",16,700,"middle");
    qsvg+=txt(280,100,"↓  aₙ = Sₙ − Sₙ₋₁","#c43c34",15,700,"middle");
    qsvg+=txt(280,140,"aₙ = 2An + (B − A) — линейная по n","#1c2633",14,700,"middle");
    qsvg+=txt(280,180,"aₙ₊₁ − aₙ = 2A = d ⇒ арифметическая прогрессия","#2a7857",14,700,"middle");
    qsvg+=line(280,72,280,88,"#c43c34",1.6,"4 3");
  }else{
    /* линия членов с дугами пар */
    var x0=100,x1=480,y=120;
    qsvg+=line(x0-20,y,x1+20,y,"#bbb",1.4);
    var xs=[];for(var i=0;i<5;i++){xs.push(x0+(x1-x0)*i/4);
      qsvg+="<circle cx='"+xs[i]+"' cy='"+y+"' r='6' fill='#2f6fd0'/>";
      qsvg+=txt(xs[i],y+22,"b"+sub(i+1),"#2f6fd0",13,700,"middle");
    }
    qsvg+=txt(xs[0],y-14,"b₁·b₅","#c43c34",13,700,"middle");
    qsvg+=txt(xs[1],y-14,"b₂·b₄","#c43c34",13,700,"middle");
    qsvg+=txt(xs[2],y-40,"b₃² (середина)","#c43c34",13,700,"middle");
    /* дуги */
    qsvg+="<path d='M "+xs[0]+" "+(y+8)+" C "+xs[0]+" 168, "+xs[4]+" 168, "+xs[4]+" "+(y+8)+"' fill='none' stroke='#c43c34' stroke-width='1.6' stroke-dasharray='4 3'/>";
    qsvg+="<path d='M "+xs[1]+" "+(y+8)+" C "+xs[1]+" 182, "+xs[3]+" 182, "+xs[3]+" "+(y+8)+"' fill='none' stroke='#c43c34' stroke-width='1.6' stroke-dasharray='4 3'/>";
    qsvg+=txt(280,196,"все произведения равны b₁²·qⁿ⁻¹","#2a7857",14,700,"middle");
  }
  qsvg+=svgEnd();
  q+=qsvg;
  det+="<div class='svg-center'>"+qsvg+"</div>";
  var ans=kind==="sq"?(A+B):0;
  if(kind==="sq"){
    det+="<p><b>Ответ:</b> <span class='dz-code'>a₁ = "+(A+B)+", d = "+(2*A)+"</span> — доказано, что это арифметическая прогрессия.</p>";
    return mkDec({q:q,a:ans,sol:"a₁ = "+(A+B)+", d = "+(2*A),unit:"",
      hint:"aₙ = Sₙ − Sₙ₋₁ должно быть линейным по n.",
      detailed:det});
  }
  det+="<p><b>Ответ:</b> доказано: b₁·bₙ = b₂·bₙ₋₁ = … = b₁²q<sup>n−1</sup>. Введите 0.</p>";
  return mkDec({q:q,a:0,sol:"0 (доказательство)",unit:"",
    hint:"bₖ = b₁q^(k−1); перемножьте k-й от начала и k-й от конца.",
    detailed:det});
}

/* ---------- список генераторов: 6 примеров, затем 4 задачи ---------- */
var ALL_TYPES=[genP1,genP2,genP3,genP4,genP5,genP6,genZ1,genZ2,genZ3,genZ4];
function genVariant(rng){
  return ALL_TYPES.map(function(gen){return gen(rng);});
}

/* ---------- регистрация ---------- */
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
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="formuly9")return;
  TZ.TOPICS.push({
    id:"formuly9",
    subject:"Математика",
    grade:"9 класс",
    title:"Формулы n-го члена арифметической и геометрической прогрессий, суммы первых n членов",
    variants:40,
    desc:"Тренажёр (9 класс): n-й член и суммы арифметической и геометрической прогрессий. "+
      "6 примеров и 4 задачи от простого к сложному: n-й член АП по a₁ и d, суммы АП "+
      "(приём Гаусса, формула Sn = n(a₁+aₙ)/2), Sn по формуле n-го члена (линейная an), "+
      "суммы ГП b₁(qⁿ−1)/(q−1) с дробями, «при каком x три выражения — члены ГП», "+
      "Sn = An² + Bn (восстановление прогрессии), текстовые задачи (ряды цирка, страницы, "+
      "свободное падение), сумма трёхзначных чисел, кратных k, суммы ГП через известный член, "+
      "доказательства. 40 вариантов. После выполнения — подробное пошаговое решение с чертежами.",
    blocks:[{name:"Формулы n-го члена и сумм прогрессий",gen:genVariant,count:10}]
  });
}
register();
if(typeof module!=="undefined"&&module.exports){
  module.exports={genVariant:genVariant,ALL_TYPES:ALL_TYPES};
}
})(typeof window!=="undefined"?window:globalThis);
