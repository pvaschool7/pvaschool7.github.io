/* =====================================================================
   Тренажёр · 6 класс · Математика · Деление в данном отношении
   40 вариантов × 7 заданий. Прототипы — из учебника 6 класса.
   Все дроби рисуются вертикально через CSS-класс .frac.
   Ответ — дробь: числитель и знаменатель в две ячейки (тип fracinput).
   Задания:
     1  — разделить число в отношении a:b (две части)
     2  — разделить число в отношении a:b:c (три части)
     3  — найти отношение двух величин (числа)
     4  — найти отношение a к b и b к a
     5  — найти часть от числа по отношению (какую часть составляет)
     6  — прикладная задача (сплав/смесь/класс)
     7  — найти исходное число по отношению и одной части
   ===================================================================== */
(function(global){
"use strict";

function mulberry32(seed){
  var t=seed>>>0;
  return function(){
    t+=0x6D2B79F5;
    var r=Math.imul(t^t>>>15,1|t);
    r^=r+Math.imul(r^r>>>7,61|r);
    return((r^r>>>14)>>>0)/4294967296;
  };
}
function ri(rng,a,b){return a+Math.floor(rng()*(b-a+1));}
function pick(rng,arr){return arr[Math.floor(rng()*arr.length)];}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=b;b=a%b;a=t;}return a||1;}

/* ---------- дробь ---------- */
function frac(num,den){
  return "<span class='frac'><span class='num'>"+num+"</span><span class='den'>"+den+"</span></span>";
}
/* сократимая дробь из двух чисел: возвращает {num, den} сокращённые */
function reduceFrac(a,b){
  var g=gcd(Math.abs(a),Math.abs(b));
  a=a/g; b=b/g;
  if(b<0){a=-a;b=-b;}
  return {num:a, den:b};
}
/* строка дроби (HTML), сокращённая */
function fracStr(a,b){
  var r=reduceFrac(a,b);
  return frac(r.num, r.den);
}
/* plain text дроби для ответа: "3/4" или "5" если den=1 */
function fracText(a,b){
  var r=reduceFrac(a,b);
  if(r.den===1)return String(r.num);
  return r.num+"/"+r.den;
}

function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}
function mkFracInput(opts){
  return {type:"fracinput",q:opts.q,
    numAns:opts.numAns||"",denAns:opts.denAns||"",
    sol:opts.sol||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}
var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель равен 1 — напишите в знаменателе 1)</span>";

/* ============ SVG ХЕЛПЕРЫ ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='24' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}

/* Схема: отрезок, разделённый в отношении a:b */
function ratioDiagram(total,a,b,W){
  W=W||640;
  var h=svgCanvas(W,120,"Деление в отношении "+a+":"+b);
  var x0=60,x1=W-60,L=x1-x0;
  var ha=a/(a+b);
  var splitX=x0+L*ha;
  /* главный отрезок */
  h+="<line x1='"+x0+"' y1='60' x2='"+x1+"' y2='60' stroke='#2f6fd0' stroke-width='3'/>";
  /* точки */
  h+="<circle cx='"+x0+"' cy='60' r='4' fill='#1a4d8f'/>";
  h+="<circle cx='"+splitX+"' cy='60' r='4' fill='#c43c34'/>";
  h+="<circle cx='"+x1+"' cy='60' r='4' fill='#1a4d8f'/>";
  /* подписи частей */
  h+="<text x='"+((x0+splitX)/2)+"' y='45' font-size='14' fill='#2a7857' font-weight='700' text-anchor='middle'>"+a+" частей</text>";
  h+="<text x='"+((splitX+x1)/2)+"' y='45' font-size='14' fill='#c43c34' font-weight='700' text-anchor='middle'>"+b+" частей</text>";
  /* подпись всего */
  h+="<text x='"+(W/2)+"' y='95' font-size='14' fill='#1c2633' font-weight='600' text-anchor='middle'>Всего: "+(a+b)+" частей = "+total+"</text>";
  h+=svgEnd();
  return h;
}

/* =====================================================================
   ЗАДАНИЕ 1 — разделить число в отношении a:b (две части)
   ===================================================================== */
function genR1(rng){
  var a=ri(rng,2,7), b=ri(rng,2,7);
  while(a===b)b=ri(rng,2,7);
  var sum=a+b;
  var total=ri(rng,3,15)*sum; /* чтобы делилось нацело */
  var part1=total*a/sum, part2=total*b/sum;
  var q="<p>Разделите число "+total+" в отношении "+a+":"+b+"."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано: число "+total+", отношение "+a+":"+b);
  qsvg+="<text x='320' y='55' font-size='18' font-weight='700' fill='#1c2633' text-anchor='middle'>"+total+" → "+a+":"+b+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что значит «в отношении "+a+":"+b+"»","Число делится на "+sum+" частей: первая часть составляет "+a+" частей, вторая — "+b+" частей.");
  det+=step("Сколько приходится на одну часть",total+" / "+sum+" = <b>"+(total/sum)+"</b>.");
  det+=step("Первая часть",a+" · "+(total/sum)+" = <b>"+part1+"</b>.");
  det+=step("Вторая часть",b+" · "+(total/sum)+" = <b>"+part2+"</b>.");
  det+=step("Проверка",part1+" + "+part2+" = "+(part1+part2)+" = "+total+" ✓; "+part1+":"+part2+" = "+(part1/(total/sum))+":"+(part2/(total/sum))+" = "+a+":"+b+" ✓.");
  det+=ratioDiagram(total,a,b);
  /* ответ — отношение первой части ко второй: a/b */
  var solText=fracStr(a,b);
  det+="<p><b>Ответ:</b> первая часть = "+part1+", вторая часть = "+part2+". Отношение первой части ко второй: <span class='dz-code'>"+solText+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:String(a),denAns:String(b),
    sol:solText,
    hint:"Разделите число на (a+b) частей, найдите одну часть, умножьте на a и на b",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — разделить число в отношении a:b:c (три части)
   ===================================================================== */
function genR2(rng){
  var a=ri(rng,2,6), b=ri(rng,2,6), c=ri(rng,2,6);
  while(b===a)b=ri(rng,2,6);
  while(c===a||c===b)c=ri(rng,2,6);
  var sum=a+b+c;
  var total=ri(rng,2,10)*sum;
  var p1=total*a/sum, p2=total*b/sum, p3=total*c/sum;
  var q="<p>Разделите число "+total+" в отношении "+a+":"+b+":"+c+"."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано: число "+total+", отношение "+a+":"+b+":"+c);
  qsvg+="<text x='320' y='55' font-size='18' font-weight='700' fill='#1c2633' text-anchor='middle'>"+total+" → "+a+":"+b+":"+c+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Сумма частей",a+" + "+b+" + "+c+" = <b>"+sum+"</b> частей.");
  det+=step("Одна часть",total+" / "+sum+" = <b>"+(total/sum)+"</b>.");
  det+=step("Первая часть",a+" · "+(total/sum)+" = <b>"+p1+"</b>.");
  det+=step("Вторая часть",b+" · "+(total/sum)+" = <b>"+p2+"</b>.");
  det+=step("Третья часть",c+" · "+(total/sum)+" = <b>"+p3+"</b>.");
  det+=step("Проверка",p1+" + "+p2+" + "+p3+" = "+(p1+p2+p3)+" = "+total+" ✓.");
  /* ответ — отношение первой части к сумме второй и третьей: a/(b+c) */
  var numA=a, denA=b+c;
  var r=reduceFrac(numA,denA);
  var solText=frac(r.num,r.den);
  det+="<p><b>Ответ:</b> части равны "+p1+", "+p2+", "+p3+". Отношение первой части к сумме остальных: <span class='dz-code'>"+solText+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:String(r.num),denAns:String(r.den),
    sol:solText,
    hint:"Найдите сумму частей, одну часть, умножьте на a, b, c",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — найти отношение двух величин
   ===================================================================== */
function genR3(rng){
  var a=ri(rng,2,20), b=ri(rng,2,20);
  while(a===b)b=ri(rng,2,20);
  var r=reduceFrac(a,b);
  var q="<p>Найдите отношение числа "+a+" к числу "+b+"."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано: "+a+" и "+b);
  qsvg+="<text x='320' y='55' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+a+" : "+b+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что найти","Отношение числа "+a+" к числу "+b+" — это дробь "+fracStr(a,b)+".");
  det+=step("Сокращаем",""+frac(a,b)+" = "+frac(r.num,r.den)+" (сократили на "+gcd(a,b)+").");
  var solText=frac(r.num,r.den);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:String(r.num),denAns:String(r.den),
    sol:solText,
    hint:"Отношение a к b — это дробь a/b; сократите её",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — найти отношение a к b и b к a
   ===================================================================== */
function genR4(rng){
  var a=ri(rng,3,15), b=ri(rng,3,15);
  while(a===b)b=ri(rng,3,15);
  var r1=reduceFrac(a,b);
  var r2=reduceFrac(b,a);
  var q="<p>Найдите отношение числа "+a+" к числу "+b+" и отношения числа "+b+" к числу "+a+". В ответ запишите отношение a к b."+NOTE+"</p>";
  var qsvg=svgCanvas(640,110,"Дано: "+a+" и "+b);
  qsvg+="<text x='320' y='50' font-size='18' font-weight='700' fill='#1c2633' text-anchor='middle'>a : b и b : a</text>";
  qsvg+="<text x='320' y='80' font-size='15' fill='#5d6b7a' text-anchor='middle'>"+a+" : "+b+"  и  "+b+" : "+a+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Отношение a к b",frac(a,b)+" = "+frac(r1.num,r1.den)+" (сократили на "+gcd(a,b)+").");
  det+=step("Отношение b к a",frac(b,a)+" = "+frac(r2.num,r2.den)+" (сократили на "+gcd(a,b)+").");
  det+=step("Связь","Эти два отношения взаимно обратны: "+frac(r1.num,r1.den)+" · "+frac(r2.num,r2.den)+" = "+frac(r1.num*r2.num,r1.den*r2.den)+" = 1.");
  var solText=frac(r1.num,r1.den);
  det+="<p><b>Ответ:</b> a : b = <span class='dz-code'>"+solText+"</span>, b : a = "+frac(r2.num,r2.den)+".</p>";
  return mkFracInput({q:q,
    numAns:String(r1.num),denAns:String(r1.den),
    sol:solText,
    hint:"a/b и b/a — взаимно обратные дроби; сократите",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 — какую часть составляет одно число от другого
   ===================================================================== */
function genR5(rng){
  var whole=ri(rng,12,40), part=ri(rng,3,whole-1);
  var r=reduceFrac(part,whole);
  var q="<p>Какую часть число "+part+" составляет от числа "+whole+"?"+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано: часть = "+part+", целое = "+whole);
  qsvg+="<text x='320' y='55' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+part+" из "+whole+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что найти","Чтобы узнать, какую часть "+part+" составляет от "+whole+", нужно "+part+" разделить на "+whole+": "+frac(part,whole)+".");
  det+=step("Сокращаем",""+frac(part,whole)+" = "+frac(r.num,r.den)+" (сократили на "+gcd(part,whole)+").");
  var solText=frac(r.num,r.den);
  det+="<p><b>Ответ:</b> число "+part+" составляет <span class='dz-code'>"+solText+"</span> от числа "+whole+".</p>";
  return mkFracInput({q:q,
    numAns:String(r.num),denAns:String(r.den),
    sol:solText,
    hint:"Разделите часть на целое и сократите дробь",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — прикладная задача (сплав/смесь/класс)
   ===================================================================== */
function genR6(rng){
  var scenario=pick(rng,[
    {tpl:"В сплаве "+a()+" кг олова и "+b()+" кг меди. Какую часть сплава составляет олов?",unit:""},
    {tpl:"В классе "+whole()+" учеников, из них "+part()+" девочек. Какую часть класса составляют мальчики?",unit:""},
    {tpl:"В саду "+whole()+" деревьев, из них "+part()+" яблони. Какую часть сада составляют яблони?",unit:""},
    {tpl:"Сплав массой "+total()+" кг состоит из свинца и олова в отношении "+ra()+":"+rb()+". Какую часть сплава составляет свинец?",unit:""}
  ]);
  function a(){return ri(rng,2,15);}
  function b(){return ri(rng,2,15);}
  function whole(){return ri(rng,20,40);}
  function part(){return ri(rng,5,18);}
  function total(){return ri(rng,10,30);}
  function ra(){return ri(rng,2,5);}
  function rb(){return ri(rng,2,5);}
  var s=scenario;
  var num, den, label;
  if(s.tpl.indexOf("олова и")>=0){
    var oa=a(), ob=b();
    num=oa; den=oa+ob; label="олово / весь сплав";
    var rr=reduceFrac(num,den);
    var q="<p>В сплаве "+oa+" кг олова и "+ob+" кг меди. Какую часть сплава составляет олово?"+NOTE+"</p>";
    return buildR6(q, num, den, rr, "олово", "сплав", oa, ob);
  } else if(s.tpl.indexOf("девочек")>=0){
    var w=whole(), girls=part(); var boys=w-girls;
    num=boys; den=w; label="мальчики / весь класс";
    var rr2=reduceFrac(num,den);
    var q2="<p>В классе "+w+" учеников, из них "+girls+" девочек. Какую часть класса составляют мальчики?"+NOTE+"</p>";
    return buildR6(q2, num, den, rr2, "мальчики", "класс", boys, w-boys);
  } else if(s.tpl.indexOf("яблони")>=0){
    var w2=whole(), apples=part();
    num=apples; den=w2; label="яблони / все деревья";
    var rr3=reduceFrac(num,den);
    var q3="<p>В саду "+w2+" деревьев, из них "+apples+" яблони. Какую часть сада составляют яблони?"+NOTE+"</p>";
    return buildR6(q3, num, den, rr3, "яблони", "сад", apples, w2-apples);
  } else {
    var tot=total(), pa=ra(), pb=rb(), sum=pa+pb;
    num=pa; den=sum; label="свинец / весь сплав";
    var rr4=reduceFrac(num,den);
    var q4="<p>Сплав массой "+tot+" кг состоит из свинца и олова в отношении "+pa+":"+pb+". Какую часть сплава составляет свинец?"+NOTE+"</p>";
    var det4="";
    det4+=step("Что найти","Свинец составляет "+pa+" частей из "+sum+", значит его доля = "+frac(pa,sum)+".");
    det4+=step("Сокращаем",""+frac(pa,sum)+" = "+frac(rr4.num,rr4.den)+".");
    var sol4=frac(rr4.num,rr4.den);
    det4+="<p><b>Ответ:</b> свинец составляет <span class='dz-code'>"+sol4+"</span> сплава.</p>";
    return mkFracInput({q:q4, numAns:String(rr4.num),denAns:String(rr4.den), sol:sol4,
      hint:"Доля = число частей вещества / общее число частей", detailed:det4});
  }
}
function buildR6(q, num, den, r, labelWhat, labelWhole, vWhat, vOther){
  var det="";
  det+=step("Что найти","Доля = ("+labelWhat+") / ("+labelWhole+") = "+vWhat+" / "+(vWhat+vOther)+" = "+frac(num,den)+".");
  det+=step("Сокращаем",""+frac(num,den)+" = "+frac(r.num,r.den)+" (сократили на "+gcd(num,den)+").");
  var solText=frac(r.num,r.den);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:String(r.num),denAns:String(r.den),
    sol:solText,
    hint:"Доля = часть / целое; сократите дробь",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — найти исходное число по отношению и одной части
   ===================================================================== */
function genR7(rng){
  var a=ri(rng,2,7), b=ri(rng,2,7);
  while(a===b)b=ri(rng,2,7);
  var sum=a+b;
  /* часть, соответствующая a, = partA; найти всё число */
  var onePart=ri(rng,3,12);
  var partA=a*onePart;
  var total=sum*onePart;
  var partB=b*onePart;
  var q="<p>Число разделено в отношении "+a+":"+b+". Меньшая часть равна "+Math.min(partA,partB)+". Найдите само число."+NOTE+"</p>";
  var qsvg=svgCanvas(640,100,"Дано: отношение "+a+":"+b+", меньшая часть = "+Math.min(partA,partB));
  qsvg+="<text x='320' y='60' font-size='18' font-weight='700' fill='#1c2633' text-anchor='middle'>"+a+":"+b+" → меньшая часть = "+Math.min(partA,partB)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  var minPart=Math.min(a,b);
  var minVal=Math.min(partA,partB);
  det+=step("Что известно","Меньшая часть ("+minPart+" из "+sum+") равна "+minVal+".");
  det+=step("Одна часть",minVal+" / "+minPart+" = <b>"+(minVal/minPart)+"</b>.");
  det+=step("Всё число",sum+" · "+(minVal/minPart)+" = <b>"+total+"</b>.");
  det+=step("Проверка","Части: "+partA+" и "+partB+", сумма = "+(partA+partB)+" = "+total+" ✓.");
  /* ответ — отношение всего числа к меньшей части: sum/minPart */
  var rr=reduceFrac(sum,minPart);
  var solText=frac(rr.num,rr.den);
  det+="<p><b>Ответ:</b> число = "+total+". Отношение всего числа к меньшей части: <span class='dz-code'>"+solText+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:String(rr.num),denAns:String(rr.den),
    sol:solText,
    hint:"Найдите одну часть (меньшая часть / её долю), умножьте на сумму частей",
    detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (7 заданий)
   ===================================================================== */
var SECTIONS=[
  {name:"Деление в отношении",tasks:[genR1,genR2]},
  {name:"Отношения величин",tasks:[genR3,genR4,genR5]},
  {name:"Прикладные задачи",tasks:[genR6,genR7]}
];
var GENERATORS=[genR1,genR2,genR3,genR4,genR5,genR6,genR7];

function genVariant(seed){
  var rng=mulberry32(seed||1);
  return GENERATORS.map(function(g){return g(rng);});
}

/* ---------- регистрация в общей базе тренажёра ---------- */
function getTZ(){
  if(global.TZ&&global.TZ.TOPICS)return global.TZ;
  if(typeof require==="function"){
    var p=["./trenazher-data.js","../lessons/trenazher-data.js"];
    for(var i=0;i<p.length;i++){try{var tz=require(p[i]);if(tz&&tz.TOPICS)return tz;}catch(e){}}
  }
  return null;
}
function register(){
  var TZ=getTZ();if(!TZ||!TZ.TOPICS)return;
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="delenie6")return;
  TZ.TOPICS.push({id:"delenie6",subject:"Математика",grade:"6 класс",
    title:"Деление в данном отношении",variants:40,
    desc:"Тренажёр по математике (6 класс): деление числа в данном отношении, нахождение отношения величин, прикладные задачи. 40 вариантов по 7 заданий с чертежами и подробными поэтапными решениями. Ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель равен 1, в знаменателе пишется 1.",
    blocks:[{name:"Деление в данном отношении",
      gen:function(rng, variant){
        if(typeof rng==="function")return GENERATORS.map(function(g){return g(rng);});
        return genVariant(variant||1);
      }}]});
}
register();
global.DL6={genVariant:genVariant,SECTIONS:SECTIONS,GENERATORS:GENERATORS,mulberry32:mulberry32};
if(typeof module!=="undefined"&&module.exports)module.exports=global.DL6;
})(typeof window!=="undefined"?window:globalThis);
