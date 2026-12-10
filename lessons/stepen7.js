/* =====================================================================
   Тренажёр · 7 класс · Алгебра · Степень и её свойства
   40 вариантов × 10 заданий. Прототипы — из учебника 7 класса (§6).
   Все дроби рисуются вертикально (числитель над знаменателем) через
   CSS-класс .frac, уже определённый в trenazher.html.
   Задания (по нарастанию сложности):
     1  — произведение двух степеней с одинаковым основанием (x⁵·x⁸ = x^13)
     2  — произведение нескольких степеней (x²·x⁵·x⁴)
     3  — представить число как степень и записать произведение (5⁸·25 = 5^10)
     4  — найти значение числового произведения по таблице (2⁶·4 = 256)
     5  — частное двух степеней (x⁵:x³ = x²)
     6  — найти значение числового частного (5⁶:5⁴ = 25)
     7  — найти значение дроби (8⁶/8⁴ = 64) — дробь рисуется вертикально
     8  — степень степени ((c⁴)² = c⁸)
     9  — нулевая степень с дробными значениями (27·a⁰·c³ при a=2/3, c=−1/3 = −1)
     10 — комбинированная дробь ((7⁹·7⁵)/7¹² = 49) — дробь рисуется вертикально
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

/* ---------- отображение степеней и дробей ---------- */
/* sup(n) — HTML-надстрочный показатель: sup(13) → <sup>13</sup>; sup(1) → "" */
function sup(n){
  if(n===0)return "<sup>0</sup>";
  if(n===1)return "";
  return "<sup>"+n+"</sup>";
}
/* supStr(n) — то же, но без <sup>0</sup> (для ответов в виде x^0) */
function supShow(n){
  if(n===1)return "";
  return "<sup>"+n+"</sup>";
}
/* supSvg(n) — показатель степени для SVG <text>: <sup> внутри SVG не работает,
   поэтому используем <tspan> с уменьшенным шрифтом и сдвигом вверх. */
function supSvg(n){
  if(n===1)return "";
  if(n===0)return "<tspan font-size='14' dy='-7'>0</tspan><tspan dy='7'></tspan>";
  return "<tspan font-size='14' dy='-7'>"+n+"</tspan><tspan dy='7'></tspan>";
}
/* htmlSupToSvg(s) — преобразует HTML <sup>X</sup> в SVG-совместимые <tspan>.
   Используется, когда в SVG нужно вставить строку, уже содержащую HTML-надстрочные. */
function htmlSupToSvg(s){
  return String(s||"").replace(/<sup>([^<]*)<\/sup>/g, function(m,inner){
    return "<tspan font-size='14' dy='-7'>"+inner+"</tspan><tspan dy='7'></tspan>";
  });
}
/* frac(num, den) — вертикальная дробь (HTML) */
function frac(num,den){
  return "<span class='frac'><span class='num'>"+num+"</span><span class='den'>"+den+"</span></span>";
}
/* sign(x): − для отрицательных, + для положительных */
function sgn(x,first){return x<0?(first?"−":" − "):(first?"":" + ");}

function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}

/* Задание с дробным ответом: ученик вводит числитель и знаменатель
   в две отдельные ячейки. opts.numAns / opts.denAns — строки-ответы
   (plain text, без HTML) для автопроверки. opts.sol — HTML для разбора. */
function mkFracInput(opts){
  return {type:"fracinput",q:opts.q,
    numAns:opts.numAns||"",denAns:opts.denAns||"",
    sol:opts.sol||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}

/* Подсказка: во всех заданиях ответ — дробь (числитель и знаменатель).
   Если знаменатель полностью сокращается — напишите в знаменателе 1.
   Степень записывается как x^13 или x¹³ — оба варианта принимаются. */
var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель равен 1, напишите в знаменателе 1. Степень записывайте как x^13 или x¹³)</span>";

/* ============ SVG ХЕЛПЕРЫ ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='26' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}

/* Схема «умножение степеней»: a^m · a^n = a^(m+n) = a^sum
   Показывает сложение показателей визуально. */
function mulDiagram(base,m,n,sum,W){
  W=W||640;
  var H=170;
  var h=svgCanvas(W,H,"Умножение степеней");
  /* левая часть: base^m */
  h+="<text x='90' y='80' font-size='24' font-weight='700' fill='#1c2633' text-anchor='middle'>"+base+supSvg(m)+"</text>";
  h+="<text x='90' y='120' font-size='13' fill='#5d6b7a' text-anchor='middle'>показатель "+m+"</text>";
  /* знак · */
  h+="<text x='170' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>·</text>";
  /* вторая степень */
  h+="<text x='250' y='80' font-size='24' font-weight='700' fill='#1c2633' text-anchor='middle'>"+base+supSvg(n)+"</text>";
  h+="<text x='250' y='120' font-size='13' fill='#5d6b7a' text-anchor='middle'>показатель "+n+"</text>";
  /* знак = */
  h+="<text x='340' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  /* результат с подсветкой сложения */
  h+="<text x='460' y='80' font-size='24' font-weight='700' fill='#2a7857' text-anchor='middle'>"+base+supSvg(m+"+"+n)+"</text>";
  h+="<text x='460' y='120' font-size='13' fill='#c43c34' font-weight='600' text-anchor='middle'>"+m+" + "+n+" = "+sum+"</text>";
  /* знак = */
  h+="<text x='555' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  h+="<text x='605' y='90' font-size='26' font-weight='700' fill='#2a7857' text-anchor='middle'>"+base+supSvg(sum)+"</text>";
  h+=svgEnd();
  return h;
}

/* Схема «деление степеней»: a^m : a^n = a^(m−n) = a^res */
function divDiagram(base,m,n,res,W){
  W=W||640;
  var H=170;
  var h=svgCanvas(W,H,"Деление степеней");
  h+="<text x='90' y='80' font-size='24' font-weight='700' fill='#1c2633' text-anchor='middle'>"+base+supSvg(m)+"</text>";
  h+="<text x='90' y='120' font-size='13' fill='#5d6b7a' text-anchor='middle'>показатель "+m+"</text>";
  h+="<text x='170' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>:</text>";
  h+="<text x='250' y='80' font-size='24' font-weight='700' fill='#1c2633' text-anchor='middle'>"+base+supSvg(n)+"</text>";
  h+="<text x='250' y='120' font-size='13' fill='#5d6b7a' text-anchor='middle'>показатель "+n+"</text>";
  h+="<text x='340' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  h+="<text x='460' y='80' font-size='24' font-weight='700' fill='#2a7857' text-anchor='middle'>"+base+supSvg(m+"−"+n)+"</text>";
  h+="<text x='460' y='120' font-size='13' fill='#c43c34' font-weight='600' text-anchor='middle'>"+m+" − "+n+" = "+res+"</text>";
  h+="<text x='555' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  h+="<text x='605' y='90' font-size='26' font-weight='700' fill='#2a7857' text-anchor='middle'>"+base+supSvg(res)+"</text>";
  h+=svgEnd();
  return h;
}

/* Схема «значение дроби» для задач 7 и 10: показывает дробь вертикально
   и пошаговое вычисление. numStr/denStr/intermediateStr могут содержать HTML <sup>,
   который конвертируется в SVG <tspan>. */
function fracValueDiagram(numStr,denStr,intermediateStr,resultStr,W){
  W=W||560;
  var H=200;
  var h=svgCanvas(W,H,"Вычисление дроби");
  numStr=htmlSupToSvg(numStr);
  denStr=htmlSupToSvg(denStr);
  intermediateStr=htmlSupToSvg(intermediateStr);
  resultStr=htmlSupToSvg(resultStr);
  /* исходная дробь (вертикально) */
  var cx=110;
  h+="<text x='"+cx+"' y='78' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+numStr+"</text>";
  h+="<line x1='40' y1='92' x2='180' y2='92' stroke='#1c2633' stroke-width='2'/>";
  h+="<text x='"+cx+"' y='125' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+denStr+"</text>";
  /* знак = */
  h+="<text x='230' y='100' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  /* промежуточный шаг */
  h+="<text x='350' y='100' font-size='20' font-weight='700' fill='#2a7857' text-anchor='middle'>"+intermediateStr+"</text>";
  /* знак = */
  h+="<text x='450' y='100' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  /* результат */
  h+="<text x='510' y='100' font-size='26' font-weight='700' fill='#2a7857' text-anchor='middle'>"+resultStr+"</text>";
  h+=svgEnd();
  return h;
}

/* Схема «степень степени»: (a^m)^n = a^(m·n) */
function powPowDiagram(base,m,n,prod,W){
  W=W||640;
  var H=170;
  var h=svgCanvas(W,H,"Степень степени");
  /* (a^m)^n */
  h+="<text x='110' y='90' font-size='26' font-weight='700' fill='#1c2633' text-anchor='middle'>("+base+supSvg(m)+")"+supSvg(n)+"</text>";
  h+="<text x='110' y='125' font-size='13' fill='#5d6b7a' text-anchor='middle'>внешний показатель "+n+"</text>";
  /* знак = */
  h+="<text x='250' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  /* результат с подсветкой умножения */
  h+="<text x='400' y='80' font-size='26' font-weight='700' fill='#2a7857' text-anchor='middle'>"+base+supSvg(m+"·"+n)+"</text>";
  h+="<text x='400' y='120' font-size='13' fill='#c43c34' font-weight='600' text-anchor='middle'>"+m+" · "+n+" = "+prod+"</text>";
  /* знак = */
  h+="<text x='525' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  h+="<text x='595' y='90' font-size='26' font-weight='700' fill='#2a7857' text-anchor='middle'>"+base+supSvg(prod)+"</text>";
  h+=svgEnd();
  return h;
}

/* Схема «нулевая степень»: показывает, что a⁰ = 1 при любом a≠0
   exprStr/substStr могут содержать HTML <sup>, конвертируется в SVG. */
function zeroPowDiagram(exprStr, substStr, resultStr, W){
  W=W||560;
  var H=170;
  var h=svgCanvas(W,H,"Нулевая степень");
  exprStr=htmlSupToSvg(exprStr);
  substStr=htmlSupToSvg(substStr);
  resultStr=htmlSupToSvg(resultStr);
  h+="<text x='80' y='90' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+exprStr+"</text>";
  h+="<text x='180' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  h+="<text x='280' y='90' font-size='20' fill='#5d6b7a' text-anchor='middle'>"+substStr+"</text>";
  h+="<text x='380' y='90' font-size='26' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  h+="<text x='470' y='90' font-size='26' font-weight='700' fill='#2a7857' text-anchor='middle'>"+resultStr+"</text>";
  h+="<text x='280' y='130' font-size='13' fill='#c43c34' font-weight='600' text-anchor='middle'>a⁰ = 1 при любом a ≠ 0</text>";
  h+=svgEnd();
  return h;
}

/* =====================================================================
   ЗАДАНИЕ 1 — произведение двух степеней с одинаковым основанием
   a^m · a^n = a^(m+n). Образец: x⁵·x⁸ (учебник §6, № 23–24).
   ===================================================================== */
function genS1(rng){
  var v=pick(rng,["x","a","y","b","c","m"]);
  var m=ri(rng,2,9);
  var n=ri(rng,2,9);
  while(n===m)n=ri(rng,2,9);
  var sum=m+n;
  var expr=v+sup(m)+" · "+v+sup(n);
  var q="<p>Представьте в виде степени произведение <span class='math'>"+expr+"</span>."+NOTE+"</p>";
  q+=mulDiagram(v,m,n,sum);
  var det="";
  det+=step("Что значит «представить в виде степени»",
    "Записать произведение "+expr+" как одну степень с тем же основанием "+v+".");
  det+=step("Определение степени",
    v+sup(m)+" — это произведение "+m+" множителей, каждый из которых равен "+v+": "+v+"·"+v+"·…·"+v+" ("+m+" раз). "+
    v+sup(n)+" — это "+n+" таких же множителей. Значит, всего множителей "+v+" в произведении "+m+" + "+n+" = "+sum+".");
  det+=step("Основное свойство",
    "При умножении степеней с одинаковым основанием основание оставляют тем же, а показатели складывают: "+
    "<b>"+v+"<sup>m</sup> · "+v+"<sup>n</sup> = "+v+"<sup>m+n</sup></b>.");
  det+=step("Применяем",
    v+sup(m)+" · "+v+sup(n)+" = "+v+sup("m+n")+" = "+v+supShow("m+n")+" = <b>"+v+sup(sum)+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(v+sup(sum),"1")+"</span> (в знаменателе 1 — это целое выражение, а не дробь).</p>";
  return mkFracInput({q:q,
    numAns:v+"^"+sum,denAns:"1",
    sol:frac(v+sup(sum),"1"),
    hint:"При умножении степеней с одинаковым основанием показатели складываются: m + n",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — произведение нескольких степеней (3 множителя)
   a^p · a^q · a^r = a^(p+q+r). Образец: x²x⁵x⁴ (№ 23а).
   ===================================================================== */
function genS2(rng){
  var v=pick(rng,["x","a","y","b","c","m"]);
  var p=ri(rng,2,6);
  var qe=ri(rng,2,6);
  var r=ri(rng,2,6);
  var sum=p+qe+r;
  var expr=v+sup(p)+"·"+v+sup(qe)+"·"+v+sup(r);
  var q="<p>Представьте в виде степени произведение <span class='math'>"+expr+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+expr+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Идея",
    "Все три степени имеют одинаковое основание "+v+". Применяем то же правило, что и для двух множителей: показатели складываем.");
  det+=step("Основное свойство (обобщение)",
    "Для любого числа множителей: <b>"+v+"<sup>p</sup>·"+v+"<sup>q</sup>·"+v+"<sup>r</sup> = "+v+"<sup>p+q+r</sup></b>. "+
    "Это следует из определения степени: всего множителей "+v+" ровно p + q + r.");
  det+=step("Складываем показатели",
    p+" + "+qe+" + "+r+" = "+(p+qe)+" + "+r+" = <b>"+sum+"</b>.");
  det+=step("Записываем ответ",
    v+sup(p)+"·"+v+sup(qe)+"·"+v+sup(r)+" = <b>"+v+sup(sum)+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(v+sup(sum),"1")+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:v+"^"+sum,denAns:"1",
    sol:frac(v+sup(sum),"1"),
    hint:"Сложите все три показателя: p + q + r",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — представить число как степень и записать произведение
   Например: 5⁸·25 = 5⁸·5² = 5^10. Образец: № 25 (5⁸·25, 3¹²·27, 2⁹·32).
   ===================================================================== */
function genS3(rng){
  /* пулы: base и factor, где factor = base^k для некоторого k */
  var pool=[
    {base:5, factor:25,  k:2},
    {base:5, factor:125, k:3},
    {base:3, factor:27,  k:3},
    {base:3, factor:9,   k:2},
    {base:3, factor:81,  k:4},
    {base:2, factor:32,  k:5},
    {base:2, factor:16,  k:4},
    {base:2, factor:8,   k:3},
    {base:2, factor:4,   k:2},
    {base:6, factor:36,  k:2},
    {base:6, factor:216, k:3},
    {base:7, factor:49,  k:2},
    {base:10,factor:100, k:2},
    {base:10,factor:1000,k:3}
  ];
  var item=pick(rng,pool);
  var m=ri(rng,2,8);
  var sum=m+item.k;
  /* выражение в HTML: base^m · factor */
  var expr=item.base+sup(m)+" · "+item.factor;
  var q="<p>Представьте в виде степени произведение <span class='math'>"+expr+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+expr+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Замечаем общее основание",
    "Число "+item.factor+" — это степень числа "+item.base+": "+item.factor+" = "+item.base+sup(item.k)+
    " (проверка: "+item.base+" · "+item.base+(item.k>2?" · …":"")+" — "+item.k+" раза — даёт "+item.factor+").");
  det+=step("Записываем оба множителя как степени с основанием "+item.base,
    expr+" = "+item.base+sup(m)+" · "+item.base+sup(item.k)+".");
  det+=step("Применяем правило умножения",
    "При умножении степеней с одинаковым основанием показатели складываются: "+
    item.base+"<sup>m</sup> · "+item.base+"<sup>k</sup> = "+item.base+"<sup>m+k</sup>. Здесь m = "+m+", k = "+item.k+".");
  det+=step("Считаем",
    m+" + "+item.k+" = <b>"+sum+"</b>, поэтому "+expr+" = <b>"+item.base+sup(sum)+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(item.base+sup(sum),"1")+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:item.base+"^"+sum,denAns:"1",
    sol:frac(item.base+sup(sum),"1"),
    hint:"Запишите второй множитель как степень с тем же основанием, затем сложите показатели",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — найти значение числового произведения по таблице
   Например: 2⁶·4 = 2⁶·2² = 2⁸ = 256. Образец: № 26, 27.
   ===================================================================== */
function genS4(rng){
  /* пулы: (base, factor, k, m), ответ base^(m+k) должен вычисляться */
  var pool=[
    {base:2, factor:4,  k:2},
    {base:2, factor:8,  k:3},
    {base:2, factor:16, k:4},
    {base:2, factor:32, k:5},
    {base:3, factor:9,  k:2},
    {base:3, factor:27, k:3},
    {base:3, factor:81, k:4},
    {base:5, factor:25, k:2},
    {base:5, factor:125,k:3},
    {base:7, factor:49, k:2},
    {base:10,factor:100,k:2},
    {base:10,factor:1000,k:3}
  ];
  var item=pick(rng,pool);
  /* выбираем m так, чтобы m+k было ≤ 12 (значение вычислимо) */
  var m=ri(rng,2,12-item.k);
  var sum=m+item.k;
  var value=Math.pow(item.base,sum);
  var expr=item.base+sup(m)+" · "+item.factor;
  var q="<p>Найдите значение выражения <span class='math'>"+expr+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+expr+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Идея",
    "Чтобы перемножить степени с разными записями, но одинаковым основанием, сначала запишем оба числа как степени одного и того же основания.");
  det+=step("Записываем "+item.factor+" как степень числа "+item.base,
    item.factor+" = "+item.base+sup(item.k)+" (по таблице степеней: "+item.base+"² = "+Math.pow(item.base,2)+(item.k>2?", "+item.base+"³ = "+Math.pow(item.base,3):"")+"…).");
  det+=step("Подставляем",
    expr+" = "+item.base+sup(m)+" · "+item.base+sup(item.k)+" = "+item.base+sup(sum)+".");
  det+=step("Вычисляем по таблице",
    item.base+sup(sum)+" = "+item.base+(sum===2?" · "+item.base:" · … · "+item.base)+" ("+sum+" раз) = <b>"+value+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(String(value),"1")+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:String(value),denAns:"1",
    sol:frac(String(value),"1"),
    hint:"Запишите второй множитель как степень того же основания, сложите показатели, вычислите по таблице",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 — частное двух степеней с одинаковым основанием
   a^m : a^n = a^(m−n) при m > n. Образец: x⁵:x³ (§6).
   ===================================================================== */
function genS5(rng){
  var v=pick(rng,["x","a","y","b","c","m","p"]);
  var m=ri(rng,3,12);
  var n=ri(rng,1,m-1); /* n < m, чтобы разность была положительной */
  while(n===m)n=ri(rng,1,m-1);
  var res=m-n;
  var expr=v+sup(m)+" : "+v+sup(n);
  var q="<p>Представьте в виде степени частное <span class='math'>"+expr+"</span>."+NOTE+"</p>";
  q+=divDiagram(v,m,n,res);
  var det="";
  det+=step("Что значит «разделить»",
    v+sup(m)+" : "+v+sup(n)+" — это "+v+sup(m)+" (произведение "+m+" множителей "+v+") разделить на "+v+sup(n)+" ("+n+" множителей "+v+"). После сокращения останется "+(m-n)+" множителей "+v+".");
  det+=step("Основное свойство",
    "При делении степеней с одинаковым основанием основание оставляют тем же, а из показателя делимого вычитают показатель делителя: "+
    "<b>"+v+"<sup>m</sup> : "+v+"<sup>n</sup> = "+v+"<sup>m−n</sup></b> (при m > n).");
  det+=step("Применяем",
    expr+" = "+v+supShow("m−n")+" = "+v+supShow(m+"−"+n)+" = <b>"+v+sup(res)+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(v+sup(res),"1")+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:v+"^"+res,denAns:"1",
    sol:frac(v+sup(res),"1"),
    hint:"При делении степеней с одинаковым основанием показатели вычитаются: m − n",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — найти значение числового частного
   Например: 5⁶:5⁴ = 5² = 25. Образец: № из §6.
   ===================================================================== */
function genS6(rng){
  var pool=[
    {base:2, maxExp:10},
    {base:3, maxExp:7},
    {base:5, maxExp:6},
    {base:7, maxExp:5},
    {base:10,maxExp:15}
  ];
  var item=pick(rng,pool);
  var m=ri(rng,3,item.maxExp);
  var n=ri(rng,1,m-1);
  while(n===m)n=ri(rng,1,m-1);
  var res=m-n;
  var value=Math.pow(item.base,res);
  var expr=item.base+sup(m)+" : "+item.base+sup(n);
  var q="<p>Найдите значение выражения <span class='math'>"+expr+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+expr+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило деления степеней",
    "При делении степеней с одинаковым основанием основание оставляют тем же, а из показателя делимого вычитают показатель делителя: "+
    item.base+"<sup>m</sup> : "+item.base+"<sup>n</sup> = "+item.base+"<sup>m−n</sup>.");
  det+=step("Применяем",
    expr+" = "+item.base+sup(res)+".");
  det+=step("Вычисляем по таблице",
    item.base+sup(res)+" = "+item.base+(res===2?" · "+item.base:" · … · "+item.base)+" ("+res+" раз) = <b>"+value+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(String(value),"1")+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:String(value),denAns:"1",
    sol:frac(String(value),"1"),
    hint:"Вычтите показатели, затем вычислите степень по таблице",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — найти значение дроби (дробь рисуется вертикально)
   Например: 8⁶/8⁴ = 8² = 64. Образец: «Найдите значение дроби».
   ===================================================================== */
function genS7(rng){
  var pool=[
    {base:2, maxExp:10},
    {base:3, maxExp:7},
    {base:5, maxExp:6},
    {base:8, maxExp:6},
    {base:10,maxExp:15}
  ];
  var item=pick(rng,pool);
  var m=ri(rng,3,item.maxExp);
  var n=ri(rng,1,m-1);
  while(n===m)n=ri(rng,1,m-1);
  var res=m-n;
  var value=Math.pow(item.base,res);
  /* вопрос: вертикальная дробь */
  var numStr=item.base+sup(m);
  var denStr=item.base+sup(n);
  var expr=frac(numStr,denStr);
  var q="<p>Найдите значение дроби <span class='math'>"+expr+"</span>."+NOTE+"</p>";
  /* SVG-диаграмма вычисления дроби */
  q+=fracValueDiagram(numStr,denStr,item.base+sup(res),String(value));
  var det="";
  det+=step("Дробь — это деление",
    "Запись "+frac(numStr,denStr)+" означает то же, что и "+item.base+sup(m)+" : "+item.base+sup(n)+". Поэтому применяем правило деления степеней.");
  det+=step("Правило деления",
    item.base+"<sup>m</sup> : "+item.base+"<sup>n</sup> = "+item.base+"<sup>m−n</sup> при m > n.");
  det+=step("Вычитаем показатели",
    m+" − "+n+" = <b>"+res+"</b>, поэтому "+frac(numStr,denStr)+" = "+item.base+sup(res)+".");
  det+=step("Вычисляем по таблице",
    item.base+sup(res)+" = <b>"+value+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(String(value),"1")+"</span> (знаменатель равен 1, так как значение — целое число).</p>";
  return mkFracInput({q:q,
    numAns:String(value),denAns:"1",
    sol:frac(String(value),"1"),
    hint:"Дробь означает деление: вычтите показатели и вычислите степень",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — степень степени: (a^m)^n = a^(m·n)
   Образец: (c⁴)², (c²)⁴ — §6, свойство 3.
   ===================================================================== */
function genS8(rng){
  var v=pick(rng,["c","a","x","y","b"]);
  var m=ri(rng,2,6);
  var n=ri(rng,2,6);
  while(n===m)n=ri(rng,2,6);
  var prod=m*n;
  var expr="("+v+sup(m)+")"+sup(n);
  var q="<p>Представьте выражение <span class='math'>"+expr+"</span> в виде степени с основанием "+v+"."+NOTE+"</p>";
  q+=powPowDiagram(v,m,n,prod);
  var det="";
  det+=step("Что такое "+expr,
    v+sup(m)+" — это произведение "+m+" множителей "+v+". Тогда ("+v+sup(m)+")"+sup(n)+" — это произведение "+n+" таких групп по "+m+" множителей. Всего множителей "+v+" будет "+m+" · "+n+" = "+prod+".");
  det+=step("Свойство степени степени",
    "При возведении степени в степень основание оставляют тем же, а показатели перемножают: "+
    "<b>("+v+"<sup>m</sup>)<sup>n</sup> = "+v+"<sup>m·n</sup></b>.");
  det+=step("Применяем",
    expr+" = "+v+supShow("m·n")+" = "+v+supShow(m+"·"+n)+" = <b>"+v+sup(prod)+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(v+sup(prod),"1")+"</span>.</p>";
  return mkFracInput({q:q,
    numAns:v+"^"+prod,denAns:"1",
    sol:frac(v+sup(prod),"1"),
    hint:"При возведении степени в степень показатели перемножаются: m · n",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — нулевая степень с дробными значениями
   Образец: 27a⁰c³ при a=2/3, c=−1/3 → 27·1·(−1/27) = −1.
   a и c — дроби, рисуются вертикально.
   ===================================================================== */
function genS9(rng){
  /* пулы: coef × c³ = целое число (coef кратно знаменателю³)
     c = ±p/q (q ∈ {2,3}), coef = q³ или кратное */
  var pool=[
    {coef:27, signC:-1, p:1, q:3, aNum:2, aDen:3, aSign:1},
    {coef:27, signC: 1, p:1, q:3, aNum:3, aDen:4, aSign:1},
    {coef:27, signC:-1, p:2, q:3, aNum:1, aDen:2, aSign:1},
    {coef:27, signC: 1, p:2, q:3, aNum:4, aDen:5, aSign:1},
    {coef:27, signC:-1, p:1, q:3, aNum:5, aDen:6, aSign:1},
    {coef:27, signC: 1, p:1, q:3, aNum:1, aDen:3, aSign:1},
    {coef:8,  signC:-1, p:1, q:2, aNum:3, aDen:4, aSign:1},
    {coef:8,  signC: 1, p:1, q:2, aNum:2, aDen:5, aSign:1},
    {coef:8,  signC:-1, p:3, q:2, aNum:1, aDen:4, aSign:1},
    {coef:8,  signC: 1, p:3, q:2, aNum:3, aDen:5, aSign:1},
    {coef:27, signC:-1, p:2, q:3, aNum:3, aDen:7, aSign:1},
    {coef:27, signC: 1, p:1, q:3, aNum:2, aDen:7, aSign:1}
  ];
  var item=pick(rng,pool);
  /* вычисляем ответ: coef × a⁰ × c³ = coef × 1 × (signC × p/q)³ = coef × signC × p³/q³ */
  var cCubedNum = Math.pow(item.p,3);
  var cCubedDen = Math.pow(item.q,3);
  var signTotal = item.signC; /* a⁰ = 1, не меняет знак */
  var resNum = item.coef * cCubedNum * signTotal;
  var resDen = cCubedDen;
  /* сокращаем */
  var g = gcd(Math.abs(resNum), resDen);
  resNum = resNum / g;
  resDen = resDen / g;
  /* итоговое значение — целое (по построению) */
  var value = resNum / resDen;
  /* строки для дробей в вопросе */
  var aStr = (item.aSign<0?"−":"")+frac(String(item.aNum),String(item.aDen));
  var cStr = (item.signC<0?"−":"")+frac(String(item.p),String(item.q));
  /* c³ — дробь (HTML для вопроса и разбора) */
  var cCubedStr = frac(String(cCubedNum),String(cCubedDen));
  if(item.signC<0)cCubedStr = "−"+cCubedStr;
  /* c³ — инлайн-строка для SVG (без HTML-тегов) */
  var cCubedInline = (item.signC<0?"−":"")+cCubedNum+"/"+cCubedDen;
  /* выражение в вопросе */
  var expr=item.coef+"·a<sup>0</sup>·c<sup>3</sup>";
  var q="<p>Найдите значение выражения <span class='math'>"+expr+"</span> при a = "+aStr+", c = "+cStr+"."+NOTE+"</p>";
  q+=zeroPowDiagram(expr, item.coef+"·1·"+cCubedInline, String(value));
  var det="";
  det+=step("Свойство нулевой степени",
    "Любое число в нулевой степени равно 1: <b>a<sup>0</sup> = 1</b> при a ≠ 0. Поэтому a<sup>0</sup> = 1 при a = "+aStr+" (a ≠ 0).");
  det+=step("Подставляем a<sup>0</sup> = 1",
    expr+" = "+item.coef+" · 1 · c<sup>3</sup> = "+item.coef+" · c<sup>3</sup>.");
  det+=step("Возводим c в куб",
    "c = "+cStr+", поэтому c<sup>3</sup> = ("+cStr+")<sup>3</sup> = "+cCubedStr+". "+
    "(Числитель: "+item.p+"³ = "+cCubedNum+"; знаменатель: "+item.q+"³ = "+cCubedDen+"; знак — "+(item.signC<0?"минус, так как отрицательное число в нечётной степени отрицательно":"плюс")+".)");
  det+=step("Умножаем",
    item.coef+" · "+cCubedStr+" = "+frac(String(item.coef*cCubedNum),String(cCubedDen))+
    (g>1?" = "+frac("("+item.coef*cCubedNum+")÷"+g,"("+cCubedDen+")÷"+g):"")+
    " = <b>"+value+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(String(value),"1")+"</span> (в знаменателе 1, так как значение — целое число).</p>";
  return mkFracInput({q:q,
    numAns:String(value),denAns:"1",
    sol:frac(String(value),"1"),
    hint:"a⁰ = 1; подставьте, возведите дробь в куб, умножьте на коэффициент",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — комбинированная дробь: (a^p · a^q) / a^r
   Образец: 7⁹·7⁵/7¹² = 7² = 49. Дробь рисуется вертикально.
   ===================================================================== */
function genS10(rng){
  /* выбираем base и p,q,r так, чтобы p+q−r было небольшим (1..3), ответ вычислим */
  var pool=[
    {base:2, maxR:10},
    {base:3, maxR:7},
    {base:5, maxR:6},
    {base:7, maxR:5},
    {base:10,maxR:15}
  ];
  var item=pick(rng,pool);
  var r=ri(rng,3,item.maxR);
  /* хотим p+q−r ∈ {1,2,3} */
  var targetRes=ri(rng,1,3);
  var pPlusQ=r+targetRes;
  /* p, qe ∈ [2..pPlusQ-2] */
  var p=ri(rng,2,Math.max(2,pPlusQ-2));
  var qe=pPlusQ-p;
  while(qe<2){p=ri(rng,2,pPlusQ-2);qe=pPlusQ-p;}
  var sum=p+qe;
  var res=sum-r;
  var value=Math.pow(item.base,res);
  /* числитель: base^p · base^qe ; знаменатель: base^r */
  var numStr=item.base+sup(p)+" · "+item.base+sup(qe);
  var denStr=item.base+sup(r);
  var expr=frac(numStr,denStr);
  var q="<p>Вычислите значение выражения <span class='math'>"+expr+"</span>."+NOTE+"</p>";
  /* SVG-диаграмма */
  q+=fracValueDiagram(numStr,denStr,item.base+sup(res),String(value));
  var det="";
  det+=step("Дробь — это деление",
    frac(numStr,denStr)+" = ("+item.base+sup(p)+" · "+item.base+sup(qe)+") : "+item.base+sup(r)+".");
  det+=step("Шаг 1: умножаем в числителе",
    "В числителе степени с одинаковым основанием "+item.base+": "+item.base+sup(p)+" · "+item.base+sup(qe)+" = "+item.base+sup(sum)+" (показатели складываются: "+p+" + "+qe+" = "+sum+").");
  det+=step("Шаг 2: делим на знаменатель",
    "Теперь "+frac(item.base+sup(sum),item.base+sup(r))+" = "+item.base+sup(sum)+" : "+item.base+sup(r)+" = "+item.base+sup(res)+" (показатели вычитаются: "+sum+" − "+r+" = "+res+").");
  det+=step("Шаг 3: вычисляем по таблице",
    item.base+sup(res)+" = <b>"+value+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(String(value),"1")+"</span> (в знаменателе 1, так как значение — целое число).</p>";
  return mkFracInput({q:q,
    numAns:String(value),denAns:"1",
    sol:frac(String(value),"1"),
    hint:"Сначала сложите показатели в числителе, потом вычтите показатель знаменателя, вычислите степень",
    detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий)
   ===================================================================== */
var SECTIONS=[
  {name:"Умножение и деление степеней",tasks:[genS1,genS2,genS3,genS4,genS5,genS6]},
  {name:"Дроби и степени",tasks:[genS7]},
  {name:"Степень степени и нулевая степень",tasks:[genS8,genS9]},
  {name:"Комбинированные задания",tasks:[genS10]}
];
var GENERATORS=[genS1,genS2,genS3,genS4,genS5,genS6,genS7,genS8,genS9,genS10];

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
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="stepen7")return;
  TZ.TOPICS.push({id:"stepen7",subject:"Математика",grade:"7 класс",
    title:"Степень и её свойства",variants:40,
    desc:"Тренажёр по алгебре (7 класс, §6): умножение и деление степеней с одинаковым основанием, степень степени, нулевая степень, вычисление значений дробей со степенями. 40 вариантов по 10 заданий с чертежами и подробными поэтапными решениями. Все дроби рисуются вертикально. Ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель равен 1, напишите в знаменателе 1. Степень записывайте как x^13 или x¹³.",
    blocks:[{name:"Степень и её свойства",
      count:10,
      gen:function(rng, variant){
        if(typeof rng==="function")return GENERATORS.map(function(g){return g(rng);});
        return genVariant(variant||1);
      }}]});
}
register();
global.S7={genVariant:genVariant,SECTIONS:SECTIONS,GENERATORS:GENERATORS,mulberry32:mulberry32};
if(typeof module!=="undefined"&&module.exports)module.exports=global.S7;
})(typeof window!=="undefined"?window:globalThis);
