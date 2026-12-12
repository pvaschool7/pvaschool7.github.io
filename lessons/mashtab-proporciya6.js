/* =====================================================================
   Тренажёр · 6 класс · Математика · Масштаб. Пропорция
   40 вариантов × 10 заданий (6 примеров и 4 задачи) — от простого к сложному.
   Прототипы — §3 учебника 6 класса (№18–21): отношения, пропорция,
   прямая и обратная пропорциональные зависимости, масштаб.
   Все дроби рисуются вертикально через CSS-класс .frac.
   Чертежи SVG — в заданиях (по описанию задачи) и в решениях.
   ===================================================================== */
(function(global){
"use strict";

function ri(rng,a,b){return a+Math.floor(rng()*(b-a+1));}
function pick(rng,arr){return arr[Math.floor(rng()*arr.length)];}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=b;b=a%b;a=t;}return a||1;}

/* ---------- числа и дроби ---------- */
function fmt(n){
  if(n===null||!isFinite(n))return "—";
  if(Math.abs(n-Math.round(n))<1e-6)return String(Math.round(n));
  return n.toFixed(2).replace(".",",");
}
function frac(num,den){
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
  return frac(r.num,r.den);
}
function fracText(a,b){
  var r=reduceFrac(a,b);
  if(r.den===1)return String(r.num);
  return r.num+"/"+r.den;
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

var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — число)</span>";
var NOTE_FRAC=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — дробь: числитель и знаменатель в отдельные ячейки; если ответ целый — знаменатель 1)</span>";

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
function dot(x,y,color){return "<circle cx='"+x+"' cy='"+y+"' r='4' fill='"+(color||"#1a4d8f")+"'/>";}

/* =====================================================================
   ЗАДАНИЕ 1 (пример) — найти отношение двух чисел (№18, ПР-1.1)
   a к b; ответ — несократимая дробь.
   ===================================================================== */
function genP1(rng){
  var a=ri(rng,2,48), b=ri(rng,2,48);
  while(a===b){b=ri(rng,2,48);}
  var r=reduceFrac(a,b);
  var q="<p>Найдите отношение "+a+" к "+b+". Ответ запишите в виде несократимой дроби."+NOTE_FRAC+"</p>";
  /* чертёж: два отрезка на числовой шкале — a и b */
  var W=560,sc=380/Math.max(a,b);
  var qsvg=svgCanvas(W,120,"Отношение "+a+" к "+b+": длина первого отрезка — "+a+", длина второго — "+b);
  qsvg+=line(50,55,50+(a*sc),55,"#2f6fd0",4);
  qsvg+=line(50,90,50+(b*sc),90,"#c43c34",4);
  qsvg+=txt(50+(a*sc)/2,45,a,"#2f6fd0",14,"700","middle");
  qsvg+=txt(50+(b*sc)/2,110,b,"#c43c34",14,"700","middle");
  qsvg+=txt(W-12,60,"?","#555",16,"700","end");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что такое отношение","Отношением чисел "+a+" и "+b+" называют их частное "+a+" : "+b+". Его можно записать дробью: "+a+" : "+b+" = "+frac(a,b)+".");
  det+=step("Сокращаем дробь","НОД("+a+", "+b+") = "+gcd(a,b)+": делим числитель и знаменатель на "+gcd(a,b)+" — получаем "+fracStr(a,b)+".");
  if(r.num!==a)det+=step("Проверка",""+frac(r.num,r.den)+" ≈ "+fmt(a/b)+" — во столько раз первое число больше второго.");
  else det+=step("Проверка",""+frac(a,b)+" ≈ "+fmt(a/b)+" — во столько раз первое число больше второго.");
  var dsvg=svgCanvas(560,140,"Отношение: первое число составляет "+fracText(a,b)+" второго");
  dsvg+=line(50,55,50+(a*sc),55,"#2f6fd0",4);
  dsvg+=line(50,95,50+(b*sc),95,"#c43c34",4);
  dsvg+=txt(50+(a*sc)/2,45,a,"#2f6fd0",14,"700","middle");
  dsvg+=txt(50+(b*sc)/2,115,b,"#c43c34",14,"700","middle");
  /* доля первого во втором: часть шкалы */
  dsvg+=line(50,130,50+(a*sc),130,"#2a7857",2,"4 4");
  dsvg+=txt(50+(a*sc)+14,134,a+" — это "+fracText(a,b)+" от "+b,"#2a7857",13,"600");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(r.num,r.den)+"</span> — отношение "+a+" к "+b+".</p>";
  return mkFracInput({q:q,numAns:r.num,denAns:r.den,sol:frac(r.num,r.den),
    hint:"Отношение — это частное. Сократите дробь.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 (пример) — отношение величин с разными единицами (№18, ПР-1.2а-в)
   45 мин к 1 ч 15 мин; 28 дм к 3 м; 4 кг к 1 т и т.п. Ответ — дробь или число.
   ===================================================================== */
var UNITS=[
  {unit1:"мин",unit2:"ч",k1:1,k2:60,gen:function(rng){var m=ri(rng,15,50);var h=ri(rng,1,2);var mm=ri(rng,0,55-60*h+59);if(h===2)mm=0;var total=h*60+mm;if(total<=m)m=total+5;return {a:m+" мин",b:h+" ч "+(mm?(" "+mm+" мин"):"(целых часов)") ,av:m,bv:total};},cap:"время"},
  {unit1:"дм",unit2:"м",k1:1,k2:10,gen:function(rng){var dm=ri(rng,12,88);var m=ri(rng,2,9);var total=m*10;if(total<=dm)dm=total+2;return {a:dm+" дм",b:m+" м",av:dm,bv:total};},cap:"длина"},
  {unit1:"г",unit2:"кг",k1:1,k2:1000,gen:function(rng){var g=ri(rng,2,9)*100+ri(rng,0,9)*10;var kg=ri(rng,1,9);var total=kg*1000;if(total<=g)g=total+50;return {a:g+" г",b:kg+" кг",av:g,bv:total};},cap:"масса"},
  {unit1:"см",unit2:"м",k1:1,k2:100,gen:function(rng){var cm=ri(rng,2,9)*10+5;var m=ri(rng,2,9);var total=m*100;if(total<=cm)cm=total+5;return {a:cm+" см",b:m+" м",av:cm,bv:total};},cap:"длина"}
];
function genP2(rng){
  var u=pick(rng,UNITS);
  var d=u.gen(rng);
  var r=reduceFrac(d.av,d.bv);
  var q="<p>Найдите отношение "+d.a+" к "+d.b+". Ответ запишите в виде несократимой дроби."+NOTE_FRAC+"</p>";
  var qsvg=svgCanvas(560,130,u.cap+": привести к одинаковым единицам");
  qsvg+=txt(280,60,d.a,"#2f6fd0",16,"700","middle");
  qsvg+=txt(280,95,"к"," #555",14,600,"middle");
  qsvg+=txt(280,120,d.b,"#c43c34",16,"700","middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Приводим к одинаковым единицам",""+d.a+" = "+d.av+" "+u.unit1+"; "+d.b+" = "+d.bv+" "+u.unit1+" (перевели всё в "+u.unit1+").");
  det+=step("2) Записываем отношение",""+d.av+" : "+d.bv+" = "+frac(d.av,d.bv)+".");
  det+=step("3) Сокращаем","НОД("+d.av+", "+d.bv+") = "+gcd(d.av,d.bv)+": "+frac(d.av,d.bv)+" = "+fracStr(d.av,d.bv)+".");
  var dsvg=svgCanvas(560,170,"Привели к общим единицам ("+u.unit1+"): отношение "+fracText(d.av,d.bv));
  var maxL=400, sc=maxL/Math.max(d.av,d.bv);
  dsvg+=line(70,60,70+d.av*sc,60,"#2f6fd0",4);
  dsvg+=line(70,120,70+d.bv*sc,120,"#c43c34",4);
  dsvg+=txt(70+d.av*sc/2,50,d.av+" "+u.unit1,"#2f6fd0",14,"700","middle");
  dsvg+=txt(70+d.bv*sc/2,140,d.bv+" "+u.unit1,"#c43c34",14,"700","middle");
  dsvg+=txt(280,95,fracText(d.av,d.bv)+" = "+frac(r.num,r.den),"#2a7857",16,"700","middle");
  dsvg+=txt(280,158,"первое составляет "+fracText(d.av,d.bv)+" второго","#888",12,600,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(r.num,r.den)+"</span>.</p>";
  return mkFracInput({q:q,numAns:r.num,denAns:r.den,sol:frac(r.num,r.den),
    hint:"Сначала выразите обе величины в одинаковых единицах.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 (пример) — пропорция: крайние и средние члены, основное свойство
   (№19, ПР: 6,72 : 3,2 = x : 1,2)
   ===================================================================== */
function genP3(rng){
  /* целочисленная пропорция a : b = c : d, одна из ячеек скрыта */
  var a=ri(rng,2,12), b=ri(rng,2,12);
  while(a===b)b=ri(rng,2,12);
  var k=ri(rng,2,6);
  var c=a*k, d=b*k;
  var hide=pick(rng,["c","d"]); /* что спрашиваем */
  var asked, rest;
  if(hide==="c"){asked=c;rest="x : "+d+" (найти x)";}
  else{asked=d;rest=c+" : x (найти x)";}
  var lhs=a+" : "+b, rhs=(hide==="c"?"x : "+d:c+" : x");
  var q="<p>Найдите неизвестный член пропорции "+a+" : "+b+" = "+rhs+"."+NOTE+"</p>";
  var qsvg=svgCanvas(560,150,"Пропорция "+lhs+" = "+rhs);
  /* члены в кружках: a b = c d с подписями крайние/средние */
  qsvg+=txt(120,80,a,"#2f6fd0",22,"700","middle");
  qsvg+=txt(215,80,b,"#2f6fd0",22,"700","middle");
  qsvg+=txt(280,80,"=","#1c2633",22,"700","middle");
  qsvg+=txt(345,80,(hide==="c"?"x":c),"#c43c34",22,"700","middle");
  qsvg+=txt(440,80,(hide==="d"?"x":d),"#c43c34",22,"700","middle");
  qsvg+=txt(120,115,"крайний","#888",12,600,"middle");
  qsvg+=txt(215,115,"средний","#888",12,600,"middle");
  qsvg+=txt(345,115,"средний","#888",12,600,"middle");
  qsvg+=txt(440,115,"крайний","#888",12,600,"middle");
  qsvg+=txt(280,40,a+" : "+b+" = "+rhs,"#1c2633",15,"700","middle");
  qsvg+=txt(280,55,"— крайние: "+a+" и "+(hide==="d"?"x":d)+"; средние: "+b+" и "+(hide==="c"?"x":c),"#555",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Основное свойство пропорции","В верной пропорции произведение крайних членов равно произведению средних членов: "+a+" · "+(hide==="d"?"x":d)+" = "+b+" · "+(hide==="c"?"x":c)+".");
  det+=step("Кто неизвестен","Неизвестен "+(hide==="c"?"средний":"крайний")+" член (x). Записываем: "+a+" · "+(hide==="d"?"x":d)+" = "+b+" · "+(hide==="c"?"x":c)+" ⇒ "+(hide==="c"?(b+" · "+c):(a+" · "+d))+" = "+(hide==="c"?(a+" · "+(hide==="d"?"x":d)):(b+" · "+(hide==="c"?"x":c)))+"… точнее: x = ("+(hide==="c"?(b+" · "+c+" / "+a):(a+" · "+d+" / "+b))+").");
  det+=step("Вычисляем","x = "+(hide==="c"?(b+" · "+c+" : "+a+" = "+(b*c)+": "+a+" = "+asked):(a+" · "+d+" : "+b+" = "+(a*d)+": "+b+" = "+asked))+".");
  var dsvg=svgCanvas(560,180,"Крест пропорции: произведение крайних = произведение средних");
  var A={x:120,y:55},B={x:220,y:55},C={x:340,y:55},D={x:440,y:55};
  dsvg+=txt(A.x,A.y,a,"#2f6fd0",22,"700","middle");
  dsvg+=txt(B.x,B.y,b,"#2f6fd0",22,"700","middle");
  dsvg+=txt(280,C.y-10,"=","#1c2633",22,"700","middle");
  dsvg+=txt(C.x,C.y,(hide==="c"?"x = "+asked:asked),"#c43c34",22,"700","middle");
  dsvg+=txt(D.x,D.y,(hide==="d"?"x = "+asked:asked),"#c43c34",22,"700","middle");
  dsvg+=txt(A.x,A.y+24,"крайний","#888",11,600,"middle");
  dsvg+=txt(B.x,B.y+24,"средний","#888",11,600,"middle");
  dsvg+=txt(C.x,C.y+24,"средний","#888",11,600,"middle");
  dsvg+=txt(D.x,D.y+24,"крайний","#888",11,600,"middle");
  /* крест */
  dsvg+=line(A.x,A.y+34,D.x,D.y+34,"#2a7857",1.6,"5 4");
  dsvg+=line(B.x,B.y+34,C.x,C.y+34,"#c43c34",1.6,"5 4");
  dsvg+=txt(160,140,a+" · "+(hide==="d"?"x":d),"#2a7857",15,700,"middle");
  dsvg+=txt(280,140,"=","#1c2633",15,700,"middle");
  dsvg+=txt(400,140,b+" · "+(hide==="c"?"x":c),"#c43c34",15,700,"middle");
  dsvg+=txt(280,166,""+(a*(hide==="d"?asked:d))+" = "+(b*(hide==="c"?asked:c))+" ✓","#2a7857",14,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+asked+"</span>.</p>";
  return mkDec({q:q,a:asked,sol:"x = "+asked,unit:"",
    hint:"Произведение крайних = произведение средних.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 (пример) — прямая или обратная пропорциональность?
   (№20, ПР-1.1/1.2) mc: увеличили в k раз — что со второй?
   ===================================================================== */
function genP4(rng){
  var direct=pick(rng,[true,false]);
  var k=pick(rng,[2,3,4,5,6]);
  var q=direct
    ?"<p>Одну из двух <b>прямо пропорциональных</b> величин увеличили в "+k+" раза. Как изменится вторая величина?</p>"
    :"<p>Одну из двух <b>обратно пропорциональных</b> величин уменьшили в "+k+" раза. Как изменится вторая величина?</p>";
  var opts=["увеличится в "+k+" раз","уменьшится в "+k+" раз","не изменится","увеличится в "+(k*k)+" раз"];
  var corr=direct?opts[0]:opts[1];
  var qsvg=svgCanvas(560,170,direct?"Прямая пропорциональность":"Обратная пропорциональность");
  /* две стрелки: x и y; при прямой — в одну сторону, при обратной — одна вверх, одна вниз */
  var rows=direct?["y ↑ в "+k+" раз — так же, как x ↑","обе величины растут вместе"]:["x ↓ в "+k+" раз","y ↑ в "+k+" раз"];
  if(direct){
    qsvg+=txt(140,70,"x ↑"," #2f6fd0",18,"700","middle");
    qsvg+=txt(420,70,"y ↑"," #c43c34",18,"700","middle");
    qsvg+=txt(280,70,"⇒"," #555",20,"700","middle");
    qsvg+=txt(280,115,"обе увеличились в "+k+" раз"," #2a7857",13,600,"middle");
  }else{
    qsvg+=txt(140,70,"x ↓"," #2f6fd0",18,"700","middle");
    qsvg+=txt(420,70,"y ↑"," #c43c34",18,"700","middle");
    qsvg+=txt(280,70,"⇔"," #555",20,"700","middle");
    qsvg+=txt(280,115,"одна уменьшилась, другая увеличилась"," #2a7857",13,600,"middle");
    qsvg+=txt(280,145,"x₁ · y₁ = x₂ · y₂ — произведение постоянно"," #888",12,600,"middle");
  }
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  if(direct){
    det+=step("Определение","Величины называют прямо пропорциональными, если при увеличении одной из них в несколько раз другая увеличивается во столько же раз.");
    det+=step("Пример","Если товар стоит "+k+" раза дороже, то за него нужно отдать в "+k+" раз больше денег. Отношения идут в одну сторону.");
    det+=step("Вывод","Первая величина выросла в "+k+" раз ⇒ и вторая <b>увеличится в "+k+" раз</b>.");
  }else{
    det+=step("Определение","Величины называют обратно пропорциональными, если при увеличении одной из них в несколько раз другая уменьшается во столько же раз.");
    det+=step("Пример","Если скорость машины уменьшить, время той же дороги вырастет. Идти медленнее — придёт позже.");
    det+=step("Наоборот","Здесь первую величину <b>уменьшили</b> в "+k+" раз ⇒ вторая <b>увеличится в "+k+" раз</b> (двигаемся в противоположные стороны).");
    det+=step("Проверка произведением","Обратно пропорциональные величины сохраняют произведение: x · y = const. Было x·y, стало (x/"+k+")·(y·"+k+") = x·y ✓.");
  }
  var dsvg=svgCanvas(560,200,direct?"График прямой пропорциональности — прямая":"График обратной пропорциональности — гипербола");
  var ox=80,oy=170,iw=420,ih=130;
  dsvg+=line(ox,oy,ox+iw,oy,"#1a1a1a",1.6);
  dsvg+=line(ox,oy,ox,oy-ih,"#1a1a1a",1.6);
  dsvg+=txt(ox+iw,oy+16,"x","#555",13,700);
  dsvg+=txt(ox-14,oy-ih+6,"y","#555",13,700);
  if(direct){
    dsvg+=line(ox,oy,ox+iw-20,oy-Math.round(iw*ih/(iw+80)),"#2f6fd0",3);
    dsvg+=txt(ox+120,oy-70,"y растёт вместе с x","#2f6fd0",13,700,"middle");
    dsvg+=txt(280,55,"x ↑ в "+k+" раз ⇒ y ↑ в "+k+" раз","#2a7857",15,700,"middle");
  }else{
    var pts="";
    for(var xx=18;xx<=300;xx+=6){
      var yy=Math.round(4000/xx);
      if(yy<=ih&&yy>4){pts+=(ox+xx)+","+(oy-yy)+" ";}
    }
    dsvg+="<polyline points='"+pts.trim()+"' fill='none' stroke='#c43c34' stroke-width='3'/>";
    dsvg+=line(ox,oy,ox+iw-20,oy-8,"#c43c34",1.4,"4 4");
    dsvg+=txt(280,55,"x ↑ ⇒ y ↓ (произведение постоянно)","#2a7857",15,700,"middle");
  }
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+corr+"</span>.</p>";
  return mkMC({q:q,c:corr,opts:opts,sol:corr,
    hint:direct?"Обе величины меняются в одну сторону.":"Величины меняются в противоположные стороны.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 (пример) — решить пропорцию с дробным ответом-отношением
   деление числа в отношении с суммой (№19-20, сквозной прототип)
   a : b = c : x, где ответ — дробь/число из таблицы каши (ПР №20-2)
   ===================================================================== */
function genP5(rng){
  /* Таблица каши: норма на 100 г крупы; спрашиваем сколько жидкости на N г */
  var dishes=[
    {name:"рисовая рассыпчатая",liq:210,salt:4,out:280},
    {name:"рисовая вязкая",liq:370,salt:4,out:450},
    {name:"рисовая жидкая",liq:570,salt:5,out:650},
    {name:"овсяная вязкая",liq:320,salt:4,out:400},
    {name:"овсяная жидкая",liq:420,salt:5,out:500},
    {name:"манная вязкая",liq:370,salt:4,out:450},
    {name:"манная жидкая",liq:570,salt:6,out:650}
  ];
  var d=pick(rng,dishes);
  var outKg=ri(rng,2,9)*100; /* выход каши: 200..900 */
  var liq=Math.round(d.liq*outKg/d.out);
  var isLiq=liq*d.out===d.liq*outKg;
  /* подгоняем выход, чтобы жидкость делилась нацело: перебор */
  var found=false;
  for(var ok=200;ok<=900&&!found;ok+=50){
    var l=Math.round(d.liq*ok/d.out);
    if(l*d.out===d.liq*ok){outKg=ok;liq=l;found=true;}
  }
  if(!found){outKg=200;liq=Math.round(d.liq*200/d.out);}
  var q="<p>Для приготовления "+d.name+" каши на каждые "+d.out+" г каши требуется "+d.liq+" г жидкости. Сколько жидкости нужно, чтобы получить "+outKg+" г этой каши?"+NOTE+"</p>";
  /* таблица — как в учебнике */
  var qsvg=svgCanvas(620,190,"Норма жидкости на "+d.out+" г каши — "+d.liq+" г; выход "+outKg+" г");
  qsvg+="<rect x='60' y='50' width='500' height='40' fill='rgba(47,111,208,0.10)' stroke='#2f6fd0'/>";
  qsvg+="<rect x='60' y='90' width='500' height='40' fill='rgba(196,60,52,0.08)' stroke='#c43c34'/>";
  qsvg+=txt(310,68,"жидкость: "+d.liq+" г · выход: "+d.out+" г","#2f6fd0",14,"700","middle");
  qsvg+=txt(310,108,"жидкость: ? г · выход: "+outKg+" г","#c43c34",14,"700","middle");
  qsvg+=txt(310,150,"x / "+outKg+" = "+d.liq+" / "+d.out,"#1c2633",15,"700","middle");
  qsvg+=txt(310,170,"прямо пропорциональные величины","#888",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Зависимость","Чем больше каши нужно получить, тем больше жидкости требуется: выход и жидкость — <b>прямо пропорциональные</b> величины (как в таблице №20 учебника).");
  det+=step("2) Составляем пропорцию","Обозначим неизвестную массу жидкости через x. Отношения равны: "+frac("x",d.out)+" = "+frac(d.liq,d.out)+"… аккуратно: x относится к "+outKg+" так же, как "+d.liq+" к "+d.out+":");
  det+=step("3) Пропорция",""+frac("x",outKg)+" = "+frac(d.liq,d.out)+" ⇒ x = "+d.liq+" · "+outKg+" : "+d.out+".");
  det+=step("4) Вычисляем","x = "+(d.liq*outKg)+" : "+d.out+" = <b>"+liq+"</b> г жидкости.");
  det+=step("5) Проверка",""+outKg+" г каши — это "+fmt(outKg/d.out)+" раза по "+d.out+" г; "+d.liq+" · "+fmt(outKg/d.out)+" = "+liq+" ✓.");
  var dsvg=svgCanvas(620,200,"Пропорция решена: x = "+liq+" г");
  /* столбики: норма и искомое */
  var maxV=Math.max(d.liq,liq), base=170, sh=100;
  dsvg+="<rect x='150' y='"+(base-d.liq/maxV*sh)+"' width='70' height='"+(d.liq/maxV*sh)+"' fill='rgba(47,111,208,0.25)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+="<rect x='400' y='"+(base-liq/maxV*sh)+"' width='70' height='"+(liq/maxV*sh)+"' fill='rgba(196,60,52,0.20)' stroke='#c43c34' stroke-width='2'/>";
  dsvg+=txt(185,base-d.liq/maxV*sh-8,d.liq+" г","#2f6fd0",14,700,"middle");
  dsvg+=txt(435,base-liq/maxV*sh-8,liq+" г","#c43c34",14,700,"middle");
  dsvg+=txt(185,188,"выход "+d.out+" г","#2f6fd0",13,700,"middle");
  dsvg+=txt(435,188,"выход "+outKg+" г","#c43c34",13,700,"middle");
  dsvg+=txt(310,50,"жидкость / выход = "+d.liq+" / "+d.out+" — одинаково для обеих порций","#1c2633",13,700,"middle");
  dsvg+=txt(310,70,"x = "+d.liq+" · "+outKg+" : "+d.out+" = "+liq,"#2a7857",15,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+liq+" г</span> жидкости.</p>";
  return mkDec({q:q,a:liq,sol:liq+" г",unit:"г",
    hint:"Выход и жидкость — прямо пропорциональны. Составьте пропорцию x/"+outKg+" = "+d.liq+"/"+d.out+".",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 (пример) — масштаб карты: расстояние на местности
   (№21, ПР-1: модель 1:100, высота модели 57 см)
   ===================================================================== */
function genP6(rng){
  var div=pick(rng,[1,10,100,1000]); /* знаменатель масштаба */
  var obj=pick(rng,[
    {name:"тактильная бронзовая модель архитектурного объекта Золотого кольца",h:57,what:"высота",unit:"м"},
    {name:"модель бронтозавра",h:5,what:"высота",unit:"м"},
    {name:"модель башни",h:34,what:"высота",unit:"м"},
    {name:"модель моста",h:22,what:"длина",unit:"м"}
  ]);
  var m=ri(rng,2,40); /* размер модели, см */
  var real=m*div; /* размер объекта, см */
  var realStr=div>=100?(fmt(real/100)+" м"):(real+" см");
  var q="<p>Модель выполнена в масштабе 1 : "+div+". "+obj.what.charAt(0).toUpperCase()+obj.what.slice(1)+" модели — "+m+" см. Какова "+obj.what+" объекта? "+NOTE_FRAC+"</p>";
  var qsvg=svgCanvas(560,200,"Масштаб 1 : "+div+" — модель и объект");
  /* объект: большой прямоугольник, внутри маленький */
  qsvg+="<rect x='90' y='60' width='180' height='100' fill='rgba(47,111,208,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
  qsvg+=txt(180,52,obj.name.slice(0,24),"#2f6fd0",13,700,"middle");
  qsvg+=txt(180,95,"?"," #2f6fd0",26,"700","middle");
  qsvg+="<rect x='330' y='135' width='34' height='25' fill='rgba(196,60,52,0.10)' stroke='#c43c34' stroke-width='2'/>";
  qsvg+=txt(347,168,"модель","#c43c34",12,700,"middle");
  qsvg+=txt(347,185,m+" см","#c43c34",13,700,"middle");
  qsvg+=txt(280,30,"1 : "+div," #1c2633",18,"700","middle");
  qsvg+=txt(280,44,"1 см модели = "+div+" см объекта"," #888",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что означает масштаб 1 : "+div,"Запись 1 : "+div+" означает: 1 см на модели соответствует "+div+" см реального объекта. Все размеры модели в "+div+" раз меньше настоящих.");
  det+=step("Составляем пропорцию","Размеры модели и объекта <b>прямо пропорциональны</b>: "+frac(1,div)+" = "+frac(m,"x")+" ⇒ x = "+m+" · "+div+".");
  det+=step("Вычисляем","x = "+m+" · "+div+" = "+real+" см"+(div>=100?" = "+fmt(real/100)+" м":"")+".");
  det+=step("Проверка","Обратно: "+real+" см : "+div+" = "+m+" см — размер модели получен ✓ (прямая пропорциональность).");
  var dsvg=svgCanvas(560,210,"Масштаб 1 : "+div+": размеры объекта в "+div+" раз больше");
  dsvg+="<rect x='110' y='60' width='300' height='90' fill='rgba(47,111,208,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+=txt(260,52,obj.what+" объекта","#2f6fd0",13,700,"middle");
  dsvg+=txt(260,110,(div>=100?fmt(real/100)+" м":real+" см"),"#2f6fd0",22,"700","middle");
  dsvg+="<rect x='330' y='150' width='40' height='18' fill='rgba(196,60,52,0.10)' stroke='#c43c34' stroke-width='2'/>";
  dsvg+=txt(350,185,"модель: "+m+" см","#c43c34",13,700,"middle");
  dsvg+=txt(280,30,"1 : "+div+"   (1 см модели = "+div+" см объекта)","#1c2633",15,700,"middle");
  dsvg+=txt(260,180,"x = "+m+" · "+div+" = "+real+" см"+(div>=100?" = "+fmt(real/100)+" m":""),"#2a7857",15,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+(div>=100?fmt(real/100)+" м":real+" см")+"</span>.</p>";
  var ans=div>=100?Math.round(real/100*100)/100:real;
  return mkDec({q:q,a:ans,sol:(div>=100?fmt(real/100)+" м":real+" см"),unit:div>=100?"м":"см",
    hint:"Масштаб 1 : "+div+" значит: размер объекта = размер модели · "+div+".",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 (задача) — деление числа в отношении (№19, ПР-2.1)
   693 в отношении a : b — целочисленные части
   ===================================================================== */
function genZ1(rng){
  var a=ri(rng,2,9), b=ri(rng,2,9);
  while(a===b)b=ri(rng,2,9);
  var sum=a+b;
  var total=ri(rng,4,12)*sum;
  var p1=total*a/sum, p2=total*b/sum;
  var askBig=pick(rng,[true,false]);
  var asked=askBig?Math.max(p1,p2):Math.min(p1,p2);
  var q="<p>Разделите число "+total+" в отношении "+a+" : "+b+". В ответе укажите "+(askBig?"большую":"меньшую")+" часть."+NOTE+"</p>";
  var qsvg=svgCanvas(620,150,"Число "+total+" делится на "+sum+" частей: "+a+" и "+b);
  var x0=70,x1=550,L=x1-x0,splitX=x0+L*a/sum;
  qsvg+=line(x0,80,x1,80,"#2f6fd0",4);
  qsvg+="<circle cx='"+x0+"' cy='80' r='5' fill='#1a4d8f'/>";
  qsvg+="<circle cx='"+splitX+"' cy='80' r='5' fill='#c43c34'/>";
  qsvg+="<circle cx='"+x1+"' cy='80' r='5' fill='#1a4d8f'/>";
  qsvg+=txt((x0+splitX)/2,65,a+" частей","#2a7857",15,700,"middle");
  qsvg+=txt((splitX+x1)/2,65,b+" частей","#c43c34",15,700,"middle");
  qsvg+=txt(310,115,"всего "+sum+" частей = "+total,"#1c2633",14,700,"middle");
  qsvg+=txt(310,135,"1 часть = ?","#888",13,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Сколько всего частей","Отношение "+a+" : "+b+" означает: число делится на "+a+"+"+b+" = "+sum+" частей; первая часть — "+a+" долей, вторая — "+b+" долей.");
  det+=step("2) Приходится на одну часть",total+" : "+sum+" = "+(total/sum)+" — столько составляет одна часть.");
  det+=step("3) Первая часть",""+a+" · "+(total/sum)+" = <b>"+p1+"</b>.");
  det+=step("4) Вторая часть",""+b+" · "+(total/sum)+" = <b>"+p2+"</b>.");
  det+=step("5) Проверка",p1+" + "+p2+" = "+total+" ✓; "+p1+" : "+p2+" = "+a+" : "+b+" (сократили на "+(total/sum)+") ✓.");
  var dsvg=svgCanvas(620,160,"Проверка: "+p1+" : "+p2+" = "+a+" : "+b);
  var sc=L/total;
  dsvg+=line(x0,70,x1,70,"#2f6fd0",4);
  dsvg+="<circle cx='"+x0+"' cy='70' r='5' fill='#1a4d8f'/>";
  dsvg+="<circle cx='"+(x0+p1*sc)+"' cy='70' r='5' fill='#c43c34'/>";
  dsvg+="<circle cx='"+x1+"' cy='70' r='5' fill='#1a4d8f'/>";
  dsvg+=txt((x0+p1*sc)/2,55,p1+"","#2a7857",16,700,"middle");
  dsvg+=txt((x0+p1*sc+x1)/2,55,p2+"","#c43c34",16,700,"middle");
  dsvg+=txt(310,110,p1+" : "+p2+" = "+a+" : "+b+" — верно ✓","#2a7857",14,700,"middle");
  dsvg+=txt(310,135,"первая : вторая части, после сокращения на "+(total/sum),"#888",12,600,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+(askBig?"большая":"меньшая")+" часть = "+asked+"</span> (части: "+p1+" и "+p2+").</p>";
  return mkDec({q:q,a:asked,sol:asked+"",unit:"",
    hint:"Сначала найдите, сколько приходится на одну часть: "+total+" : "+sum+".",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 (задача) — задача по схеме «Покупка» (№20, ПР-1.4а)
   Масса товара 2,5 кг — 185 р.; x кг — 407 р. Составить и решить.
   ===================================================================== */
function genZ2(rng){
  var price=ri(rng,2,9)*10+ri(rng,0,9); /* цена за кг, 20..99 р. */
  var m1=ri(rng,2,5), m2=m1+ri(rng,1,4); /* массы кг: целые */
  var c1=price*m1, c2=price*m2;
  var q="<p>За "+m1+" кг товара заплатили "+c1+" р. Сколько нужно заплатить за "+m2+" кг того же товара?"+NOTE+"</p>";
  var qsvg=svgCanvas(620,190,"Схема покупки (№20 учебника)");
  qsvg+="<rect x='60' y='50' width='240' height='60' fill='rgba(47,111,208,0.10)' stroke='#2f6fd0'/>";
  qsvg+="<rect x='330' y='50' width='240' height='60' fill='rgba(196,60,52,0.08)' stroke='#c43c34'/>";
  qsvg+=txt(180,72,"Покупка I","#2f6fd0",13,700,"middle");
  qsvg+=txt(180,95,m1+" кг — "+c1+" р.","#2f6fd0",15,700,"middle");
  qsvg+=txt(450,72,"Покупка II","#c43c34",13,700,"middle");
  qsvg+=txt(450,95,m2+" кг — ? р.","#c43c34",15,700,"middle");
  qsvg+=txt(310,150,"x / "+m2+" = "+c1+" / "+m1,"#1c2633",15,700,"middle");
  qsvg+=txt(310,170,"масса и стоимость — прямо пропорциональны","#888",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Зависимость","Масса товара и стоимость покупки — <b>прямо пропорциональные</b> величины: чем больше товара, тем больше денег (при той же цене).");
  det+=step("2) Пропорция",""+frac("x",m2)+" = "+frac(c1,m1)+" (стоимость относится к массе одинаково для обеих покупок).");
  det+=step("3) Решаем","x = "+c1+" · "+m2+" : "+m1+" = "+(c1*m2)+" : "+m1+" = <b>"+c2+"</b>.");
  det+=step("4) Проверка","Цена за 1 кг: "+c1+" : "+m1+" = "+(c1/m1)+" р. Тогда за "+m2+" кг: "+(c1/m1)+" · "+m2+" = "+c2+" р. ✓ (прямой путь через цену даёт то же).");
  var dsvg=svgCanvas(620,150,"Столбчатая проверка: стоимость растёт вместе с массой");
  var maxC=Math.max(c1,c2), bw=60, base=130, sh=70;
  dsvg+="<rect x='150' y='"+(base-c1/maxC*sh)+"' width='"+bw+"' height='"+(c1/maxC*sh)+"' fill='rgba(47,111,208,0.25)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+="<rect x='350' y='"+(base-c2/maxC*sh)+"' width='"+bw+"' height='"+(c2/maxC*sh)+"' fill='rgba(196,60,52,0.20)' stroke='#c43c34' stroke-width='2'/>";
  dsvg+=txt(180,base-c1/maxC*sh-8,c1+" р.","#2f6fd0",14,700,"middle");
  dsvg+=txt(380,base-c2/maxC*sh-8,c2+" р.","#c43c34",14,700,"middle");
  dsvg+=txt(180,148,m1+" кг","#2f6fd0",13,700,"middle");
  dsvg+=txt(380,148,m2+" кг","#c43c34",13,700,"middle");
  dsvg+=txt(310,55,"масса ↑ в "+fmt(m2/m1)+" раза ⇒ стоимость ↑ в "+fmt(m2/m1)+" раза","#1c2633",13,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+c2+" р.</span></p>";
  return mkDec({q:q,a:c2,sol:c2+" р.",unit:"р.",
    hint:"Составьте пропорцию: x/"+m2+" = "+c1+"/"+m1+".",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 (задача) — обратная пропорциональность: движение теплохода
   (№20, ПР-1.4б) 2 ч 45 мин — 20 км/ч; 2 ч 12 мин — x км/ч
   ===================================================================== */
function genZ3(rng){
  var v1=ri(rng,15,60); /* км/ч — кратное 3 или 5 для удобных минут */
  /* времена: t1 и t2 в минутах, кратные 12/45 — возьмём целочисленно */
  var t1m=pick(rng,[132,144,156,168,180,120]); /* 2:12..3:00 */
  var t2m=t1m*ri(rng,1,3)+ri(rng,-20,20);
  /* подгоняем: путь одинаков, скорость·время = const */
  var dist=v1*t1m/60; /* км */
  /* подберём t2m так, чтобы v2 = dist*60/t2m было целым */
  var v2=0, found=false;
  for(var cand=t1m-40;cand<=t1m+80&&!found;cand++){
    if(cand<60)continue;
    var vv=Math.round(dist*60/cand);
    if(vv>0&&vv!==v1&&Math.abs(vv-dist*60/cand)<1e-9){t2m=cand;v2=vv;found=true;}
  }
  if(!found){t2m=t1m;v2=v1;}
  var fmtT=function(m){return Math.floor(m/60)+" ч "+(m%60?(" "+(m%60)+" мин"):"")+" (итого "+m+" мин)";};
  var q="<p>Теплоход прошёл один и тот же путь за "+Math.floor(t1m/60)+" ч "+(t1m%60)+" мин, идя со скоростью "+v1+" км/ч. Затем тот же путь он прошёл за "+Math.floor(t2m/60)+" ч "+(t2m%60)+" мин. С какой скоростью шёл теплоход во второй раз?"+NOTE+"</p>";
  var qsvg=svgCanvas(620,190,"Время и скорость — обратно пропорциональны");
  qsvg+="<rect x='60' y='50' width='240' height='64' fill='rgba(47,111,208,0.10)' stroke='#2f6fd0'/>";
  qsvg+="<rect x='330' y='50' width='240' height='64' fill='rgba(196,60,52,0.08)' stroke='#c43c34'/>";
  qsvg+=txt(180,72,"Теплоход I","#2f6fd0",13,700,"middle");
  qsvg+=txt(180,95,Math.floor(t1m/60)+" ч "+(t1m%60)+" мин — "+v1+" км/ч","#2f6fd0",14,700,"middle");
  qsvg+=txt(450,72,"Теплоход II (тот же путь)","#c43c34",12,700,"middle");
  qsvg+=txt(450,95,Math.floor(t2m/60)+" ч "+(t2m%60)+" мин — ? км/ч","#c43c34",14,700,"middle");
  qsvg+=txt(310,150,"v₁ · t₁ = v₂ · t₂","#1c2633",16,700,"middle");
  qsvg+=txt(310,170,"произведение времени и скорости постоянно","#888",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var distKm=Math.round(v1*t1m/60*100)/100;
  var det="";
  det+=step("1) Зависимость","Время и скорость при постоянном пути — <b>обратно пропорциональные</b> величины: чем больше скорость, тем меньше времени нужно.");
  det+=step("2) Путь","Путь один и тот же: s = "+v1+" · "+(t1m/60)+" = "+fmt(distKm)+" км (время "+Math.floor(t1m/60)+" ч "+(t1m%60)+" мин = "+(t1m/60)+" ч = "+fracText(t1m,60)+" ч).");
  det+=step("3) Пропорция (обратная)",""+frac(v1,"v₂")+" = "+frac(t2m,t1m)+" — скорости обратно пропорциональны временам: во сколько раз время <b>меньше</b>, во столько раз скорость <b>больше</b>.");
  det+=step("4) Вычисляем","v₂ = "+v1+" · "+t1m+" : "+t2m+" = "+(v1*t1m)+" : "+t2m+" = <b>"+v2+"</b> км/ч.");
  det+=step("5) Проверка","s = v₂ · t₂ = "+v2+" · "+(t2m/60)+" = "+fmt(v2*t2m/60)+" км — путь тот же ✓; произведения: "+v1+" · "+(t1m/60)+" = "+fmt(v1*t1m/60)+" и "+v2+" · "+(t2m/60)+" = "+fmt(v2*t2m/60)+" равны ✓.");
  var dsvg=svgCanvas(620,160,"Проверка: v·t одинаково");
  var maxT=Math.max(t1m,t2m),bh=60,base=140;
  dsvg+="<rect x='150' y='"+(base-t1m/maxT*bh)+"' width='60' height='"+(t1m/maxT*bh)+"' fill='rgba(47,111,208,0.25)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+="<rect x='350' y='"+(base-t2m/maxT*bh)+"' width='60' height='"+(t2m/maxT*bh)+"' fill='rgba(196,60,52,0.20)' stroke='#c43c34' stroke-width='2'/>";
  dsvg+=txt(180,base-t1m/maxT*bh-8,t1m+" мин","#2f6fd0",14,700,"middle");
  dsvg+=txt(380,base-t2m/maxT*bh-8,t2m+" мин","#c43c34",14,700,"middle");
  dsvg+=txt(310,60,v1+" · "+t1m+" = "+v2+" · "+t2m+" (привели к минутам·км/ч)","#1c2633",13,700,"middle");
  dsvg+=txt(310,158,"время ↑ ⇒ скорость ↓ — обратная зависимость","#2a7857",13,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+v2+" км/ч</span>.</p>";
  return mkDec({q:q,a:v2,sol:v2+" км/ч",unit:"км/ч",
    hint:"v₁·t₁ = v₂·t₂ — составьте уравнение.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 (задача) — план участка в масштабе (№21, ПР-3/4):
   прямоугольный участок на плане 26,1 × 11,3 см, масштаб 1:300; найти площадь
   ===================================================================== */
function genZ4(rng){
  var div=pick(rng,[100,200,300,500]);
  var aM=ri(rng,2,30), bM=ri(rng,2,25); /* размеры на местности, м */
  var aPl=Math.round(aM*100/div*100)/100; /* на плане, см */
  var bPl=Math.round(bM*100/div*100)/100;
  /* подгоняем: размеры участка кратны, чтобы на плане были точными — берём сразу в см на плане */
  var aPlCm=ri(rng,10,30)+ri(rng,0,9)/10; /* см с одним знаком */
  var bPlCm=ri(rng,8,25)+ri(rng,0,9)/10;
  aM=Math.round(aPlCm*div/100*100)/100;
  bM=Math.round(bPlCm*div/100*100)/100;
  var Sm=aM*bM; /* м² */
  var q="<p>На плане длина прямоугольного участка равна "+fmt(aPlCm)+" см, а ширина — "+fmt(bPlCm)+" см. Найдите площадь участка, если план выполнен в масштабе 1 : "+div+". Ответ дайте в квадратных метрах."+NOTE+"</p>";
  var qsvg=svgCanvas(620,240,"План участка: "+fmt(aPlCm)+" см × "+fmt(bPlCm)+" см; масштаб 1 : "+div);
  qsvg+="<rect x='170' y='70' width='280' height='110' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2'/>";
  qsvg+=txt(310,62,"план участка","#2a7857",13,700,"middle");
  /* размерные линии */
  qsvg+=line(170,60,450,60,"#2f6fd0",1.5,"3 3");
  qsvg+=txt(310,55,fmt(aPlCm)+" см","#2f6fd0",13,700,"middle");
  qsvg+=line(160,70,160,180,"#c43c34",1.5,"3 3");
  qsvg+=txt(150,125,fmt(bPlCm)+" см","#c43c34",13,700,"end");
  qsvg+=txt(310,200,"масштаб 1 : "+div+" ⇒ 1 см плана = "+div+" см = "+fmt(div/100)+" м местности","#1c2633",14,700,"middle");
  qsvg+=txt(310,222,"S = ? м²","#c43c34",16,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var aReal=fmt(aM), bReal=fmt(bM);
  var det="";
  det+=step("1) Что даёт масштаб","1 : "+div+" — 1 см на плане соответствует "+div+" см = "+fmt(div/100)+" м на местности. Каждое измерение на плане увеличиваем в "+div+" раз (и переводим в метры).");
  det+=step("2) Длина участка",""+fmt(aPlCm)+" см · "+div+" = "+(aPlCm*div)+" см = <b>"+aReal+" м</b>.");
  det+=step("3) Ширина участка",""+fmt(bPlCm)+" см · "+div+" = "+(bPlCm*div)+" см = <b>"+bReal+" м</b>.");
  det+=step("4) Площадь","S = "+aReal+" · "+bReal+" = <b>"+fmt(Sm)+"</b> м².");
  var det2=svgCanvas(620,230,"Участок в реальных размерах: "+aReal+" м × "+bReal+" м");
  det2+="<rect x='150' y='60' width='340' height='120' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2'/>";
  det2+=line(150,50,490,50,"#2f6fd0",1.5,"3 3");
  det2+=txt(320,45,aReal+" м","#2f6fd0",14,700,"middle");
  det2+=line(140,60,140,180,"#c43c34",1.5,"3 3");
  det2+=txt(130,125,bReal+" м","#c43c34",14,700,"end");
  det2+=txt(320,205,"S = "+aReal+" · "+bReal+" = "+fmt(Sm)+" м²","#1c2633",15,700,"middle");
  det2+=svgEnd();
  det+="<div class='svg-center'>"+det2+"</div>";
  det+=step("Проверка","Стороны пропорциональны размерам плана: "+aReal+" м : "+fmt(aPlCm)+" см = "+div+" (см→м в масштабе) — одинаково для длины и ширины ✓.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fmt(Sm)+" м²</span>.</p>";
  var ans=Math.round(Sm*100)/100;
  return mkDec({q:q,a:ans,sol:fmt(Sm)+" м²",unit:"м²",
    hint:"Сначала найдите реальные размеры: размеры плана умножьте на "+div+" и переведите в метры.",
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
    if(TZ.TOPICS[i].id==="mashtab-proporciya6")return;
  }
  TZ.TOPICS.push({
    id:"mashtab-proporciya6",
    subject:"Математика",
    grade:"6 класс",
    title:"Масштаб. Пропорция",
    variants:40,
    desc:"Тренажёр по математике (6 класс): отношения, пропорции, прямая и "+
      "обратная пропорциональные зависимости, масштаб. 6 примеров и 4 задачи "+
      "от простого к сложному: отношение чисел и величин, основной закон "+
      "пропорции, пропорциональные величины, деление в отношении, задачи на "+
      "покупку и движение, план участка в масштабе. 40 вариантов. "+
      "После выполнения — подробное пошаговое решение с чертежами SVG.",
    blocks:[{name:"Масштаб. Пропорция",gen:genVariant,count:10}]
  });
}

register();

if(typeof module!=="undefined"&&module.exports){
  module.exports={genVariant:genVariant,ALL_TYPES:ALL_TYPES};
}

})(typeof window!=="undefined"?window:globalThis);
