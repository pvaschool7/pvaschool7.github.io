/* =====================================================================
   Тренажёр · 8 класс · Алгебра · Сокращение дробей
   40 вариантов × 10 заданий. Прототипы — из учебника 8 класса.
   Все дроби рисуются вертикально (числитель над знаменателем) через
   CSS-класс .frac, уже определённый в trenazher.html.
   Задания:
     1  — сократить числовую дробь с одночленами (6a²b / 9ab²)
     2  — сократить дробь со степенями (x⁵y³ / x³y⁵)
     3  — сократить дробь с общим числовым множителем
     4  — сократить дробь вида (x²−y²)/(x−y) — разложение разности квадратов
     5  — сократить дробь вида (a²−2ab+b²)/(a−b) — квадрат разности
     6  — выполнить умножение дробей (одночлены)
     7  — выполнить умножение дробей (многочлены с разложением)
     8  — упростить произведение трёх дробей
     9  — возвести дробь в степень
     10 — найти значение выражения при заданных a, b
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

/* ---------- отображение дробей (вертикальные) ---------- */
/* monom = {c:коэф, vars:{x:e, y:e, a:e, b:e, ...}} */
function sup(n){return n===0?"":n===1?"":"<sup>"+n+"</sup>";}
function monoToStr(m){
  /* строка одночлена без знака: 6x²y */
  var c=Math.abs(m.c);
  var hasVars=Object.keys(m.vars).some(function(k){return m.vars[k]>0;});
  var s="";
  if(c!==1 || !hasVars) s+=c;
  var keys=Object.keys(m.vars).sort();
  for(var i=0;i<keys.length;i++){var e=m.vars[keys[i]];if(e>0)s+=keys[i]+sup(e);}
  return s;
}
function monoToText(m){
  /* plain text для ответа: 6x^2y */
  var c=Math.abs(m.c);
  var hasVars=Object.keys(m.vars).some(function(k){return m.vars[k]>0;});
  var s="";
  if(c!==1 || !hasVars) s+=c;
  var keys=Object.keys(m.vars).sort();
  for(var i=0;i<keys.length;i++){var e=m.vars[keys[i]];if(e>0)s+=keys[i]+(e===1?"":"^"+e);}
  return s;
}
/* одночлен равен 1 (константа 1 без переменных) — для знаменателя */
function monoIsOne(m){
  return m.c===1 && Object.keys(m.vars).every(function(k){return m.vars[k]===0;});
}
function signedMono(m,first){
  /* одночлен со знаком, first — стоит ли в начале выражения */
  var sign=m.c<0?"−":(first?"":"+");
  return sign+monoToStr(m);
}
/* дробь: num,den — строки (HTML) */
function frac(num,den){
  return "<span class='frac'><span class='num'>"+num+"</span><span class='den'>"+den+"</span></span>";
}
function monoFrac(num,den){
  return frac(monoToStr(num),monoToStr(den));
}
/* дробь из двух одночленов: если знаменатель = 1, вернуть просто числитель */
function monoFracReduced(num,den){
  if(monoIsOne(den))return monoToStr(num);
  return frac(monoToStr(num),monoToStr(den));
}
/* всегда дробь: даже если знаменатель = 1, показать frac(…, 1) */
function monoFracWithOne(num,den){
  var d=monoIsOne(den)?"1":monoToStr(den);
  return frac(monoToStr(num),d);
}
/* многочлен из одночленов: HTML */
function polyStr(mons){
  if(mons.length===0)return "0";
  var s=signedMono(mons[0],true);
  for(var i=1;i<mons.length;i++)s+=signedMono(mons[i],false);
  return s;
}
/* произведение двух одночленов */
function monoMul(a,b){
  var c=a.c*b.c;
  var vars={};
  for(var k in a.vars)vars[k]=a.vars[k]||0;
  for(var k2 in b.vars)vars[k2]=(vars[k2]||0)+(b.vars[k2]||0);
  return {c:c,vars:vars};
}
/* сократить одночлен-дробь: вычитаем минимальные степени общих переменных */
function monoReduce(num,den){
  var n={c:num.c,vars:JSON.parse(JSON.stringify(num.vars))};
  var d={c:den.c,vars:JSON.parse(JSON.stringify(den.vars))};
  var g=gcd(Math.abs(n.c),Math.abs(d.c));
  n.c=n.c/g; d.c=d.c/g;
  for(var k in n.vars){
    if(d.vars[k]){
      var mn=Math.min(n.vars[k],d.vars[k]);
      n.vars[k]-=mn; d.vars[k]-=mn;
    }
  }
  /* знак: если знаменатель отрицателен, выносим минус в числитель */
  if(d.c<0){n.c=-n.c;d.c=-d.c;}
  return {num:n,den:d};
}
/* многочлен в виде строки со скобками для факторизации */
function factorStr(arr){
  /* arr: массив строк-множителей, соединяем · */
  return arr.join("·");
}

function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}
function mkDec(opts){
  return {type:"dec",q:opts.q,a:opts.a,sol:opts.sol,unit:opts.unit||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}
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
   Если знаменатель полностью сокращается, в знаменателе пишем 1. */
var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель полностью сокращается — напишите в знаменателе 1)</span>";

/* ============ SVG ХЕЛПЕРЫ (для иллюстрации) ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='24' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}

/* Схема «дробь с засечками равенства» для иллюстрации сокращения */
function reduceDiagram(numStr, denStr, reducedNum, reducedDen, commonStr, W){
  W=W||640;
  var h=svgCanvas(W,170,"Сокращение");
  /* исходная дробь слева */
  h+="<text x='80' y='80' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+numStr+"</text>";
  h+="<line x1='40' y1='92' x2='120' y2='92' stroke='#1c2633' stroke-width='2'/>";
  h+="<text x='80' y='120' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+denStr+"</text>";
  /* знак = */
  h+="<text x='165' y='100' font-size='24' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  /* зачёркнутый общий множитель */
  h+="<text x='240' y='100' font-size='18' fill='#c43c34' font-weight='600' text-anchor='middle'>÷ "+commonStr+"</text>";
  h+="<line x1='200' y1='105' x2='280' y2='95' stroke='#c43c34' stroke-width='1.5'/>";
  /* знак = */
  h+="<text x='325' y='100' font-size='24' font-weight='700' fill='#5d6b7a' text-anchor='middle'>=</text>";
  /* результат справа */
  h+="<text x='430' y='80' font-size='22' font-weight='700' fill='#2a7857' text-anchor='middle'>"+reducedNum+"</text>";
  h+="<line x1='380' y1='92' x2='480' y2='92' stroke='#2a7857' stroke-width='2'/>";
  h+="<text x='430' y='120' font-size='22' font-weight='700' fill='#2a7857' text-anchor='middle'>"+reducedDen+"</text>";
  h+=svgEnd();
  return h;
}

/* =====================================================================
   ЗАДАНИЕ 1 — сократить дробь с одночленами (6a²b / 9ab²)
   ===================================================================== */
function genD1(rng){
  var c1=ri(rng,2,12), c2=ri(rng,2,12);
  /* обеспечить, что НОД(c1,c2)>1 */
  while(gcd(c1,c2)===1){c2=ri(rng,2,12);}
  var ex=pick(rng,["a","x","m"]);
  var ey=pick(rng,["b","y","n"]);
  while(ey===ex){ey=pick(rng,["b","y","n"]);}
  var e1x=ri(rng,1,5), e1y=ri(rng,1,5);
  var e2x=ri(rng,1,5), e2y=ri(rng,1,5);
  var num={c:c1,vars:{}}; num.vars[ex]=e1x; num.vars[ey]=e1y;
  var den={c:c2,vars:{}}; den.vars[ex]=e2x; den.vars[ey]=e2y;
  var r=monoReduce(num,den);
  var numStr=monoToStr(num), denStr=monoToStr(den);
  var q="<p>Сократите дробь <span class='math'>"+frac(numStr,denStr)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(numStr,denStr)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  var g=gcd(c1,c2);
  var minX=Math.min(e1x,e2x), minY=Math.min(e1y,e2y);
  var commonStr=g+"·"+ex+(minX===1?"":"<sup>"+minX+"</sup>")+"·"+ey+(minY===1?"":"<sup>"+minY+"</sup>");
  det+=step("Что значит «сократить»","Разделить числитель и знаменатель на их общий множитель. У одночленов "+numStr+" и "+denStr+" общий множитель — это НОД коэффициентов и общие переменные в минимальных степенях.");
  det+=step("Общий множитель","НОД("+c1+", "+c2+") = <b>"+g+"</b>; min("+ex+"<sup>"+e1x+"</sup>, "+ex+"<sup>"+e2x+"</sup>) = "+ex+"<sup>"+minX+"</sup>; min("+ey+"<sup>"+e1y+"</sup>, "+ey+"<sup>"+e2y+"</sup>) = "+ey+"<sup>"+minY+"</sup>. Итак, общий множитель = "+commonStr+".");
  det+=step("Делим",""+frac(numStr,denStr)+" = "+frac("("+numStr+")÷"+commonStr,"("+denStr+")÷"+commonStr)+" = <b>"+monoFracReduced(r.num,r.den)+"</b>.");
  det+=reduceDiagram(numStr,denStr,monoToStr(r.num),monoToStr(r.den),commonStr);
  var solText=monoFracReduced(r.num,r.den);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoFracWithOne(r.num,r.den)+"</span></p>";
  var denAnsText=monoIsOne(r.den)?"1":monoToText(r.den);
  return mkFracInput({q:q,
    numAns:monoToText(r.num),denAns:denAnsText,
    sol:monoFracWithOne(r.num,r.den),
    hint:"НОД коэффициентов и общие переменные в минимальных степенях",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — сократить дробь со степенями (x⁵y³ / x³y⁵)
   ===================================================================== */
function genD2(rng){
  var v1=pick(rng,["a","x","m","p"]), v2=pick(rng,["b","y","n","q"]);
  while(v2===v1)v2=pick(rng,["b","y","n","q"]);
  var e1a=ri(rng,2,7), e1b=ri(rng,2,7);
  var e2a=ri(rng,1,e1a-1), e2b=ri(rng,1,e1b-1);
  var num={c:1,vars:{}}; num.vars[v1]=e1a; num.vars[v2]=e1b;
  var den={c:1,vars:{}}; den.vars[v1]=e2a; den.vars[v2]=e2b;
  var r=monoReduce(num,den);
  var numStr=monoToStr(num), denStr=monoToStr(den);
  var q="<p>Сократите дробь <span class='math'>"+frac(numStr,denStr)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(numStr,denStr)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Свойство степеней","При делении степеней с одинаковым основанием показатели вычитаются: a<sup>m</sup>/a<sup>n</sup> = a<sup>m−n</sup> (при m &gt; n).");
  det+=step("Числитель",v1+"<sup>"+e1a+"</sup> / "+v1+"<sup>"+e2a+"</sup> = "+v1+"<sup>"+(e1a-e2a)+"</sup>; "+v2+"<sup>"+e1b+"</sup> / "+v2+"<sup>"+e2b+"</sup> = "+v2+"<sup>"+(e1b-e2b)+"</sup>.");
  var solText=monoFracReduced(r.num,r.den);
  det+=step("Результат",frac(numStr,denStr)+" = <b>"+solText+"</b>.");
  det+=reduceDiagram(numStr,denStr,monoToStr(r.num),monoToStr(r.den),v1+"<sup>"+e2a+"</sup>·"+v2+"<sup>"+e2b+"</sup>");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoFracWithOne(r.num,r.den)+"</span></p>";
  var denAnsText=monoIsOne(r.den)?"1":monoToText(r.den);
  return mkFracInput({q:q,
    numAns:monoToText(r.num),denAns:denAnsText,
    sol:monoFracWithOne(r.num,r.den),
    hint:"a^m / a^n = a^(m−n) при делении степеней с одинаковым основанием",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — сократить дробь с общим числовым множителем
   (35a³b² / 14a²b³ · 5 / 2 и т.п. — упростить)
   ===================================================================== */
function genD3(rng){
  var c1=ri(rng,6,30), c2=ri(rng,6,30);
  while(gcd(c1,c2)===1){c2=ri(rng,6,30);}
  var v=pick(rng,["a","x","n"]);
  var e1=ri(rng,2,6), e2=ri(rng,1,e1);
  /* добавим вторую переменную */
  var v2=pick(rng,["b","y","m"]); while(v2===v)v2=pick(rng,["b","y","m"]);
  var f1=ri(rng,2,6), f2=ri(rng,1,f1);
  var num={c:c1,vars:{}}; num.vars[v]=e1; num.vars[v2]=f1;
  var den={c:c2,vars:{}}; den.vars[v]=e2; den.vars[v2]=f2;
  var r=monoReduce(num,den);
  var numStr=monoToStr(num), denStr=monoToStr(den);
  var q="<p>Сократите дробь <span class='math'>"+frac(numStr,denStr)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(numStr,denStr)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  var g=gcd(c1,c2);
  var commonStr=g+"·"+v+(Math.min(e1,e2)===1?"":"<sup>"+Math.min(e1,e2)+"</sup>")+"·"+v2+(Math.min(f1,f2)===1?"":"<sup>"+Math.min(f1,f2)+"</sup>");
  det+=step("Общий множитель","НОД("+c1+", "+c2+") = "+g+"; общие переменные в минимальных степенях: "+v+"<sup>"+Math.min(e1,e2)+"</sup> и "+v2+"<sup>"+Math.min(f1,f2)+"</sup>.");
  det+=step("Делим числитель и знаменатель",""+frac(numStr,denStr)+" = "+frac("("+numStr+")÷"+commonStr,"("+denStr+")÷"+commonStr)+" = <b>"+monoFracReduced(r.num,r.den)+"</b>.");
  det+=reduceDiagram(numStr,denStr,monoToStr(r.num),monoToStr(r.den),commonStr);
  var solText=monoFracReduced(r.num,r.den);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoFracWithOne(r.num,r.den)+"</span></p>";
  var denAnsText=monoIsOne(r.den)?"1":monoToText(r.den);
  return mkFracInput({q:q,
    numAns:monoToText(r.num),denAns:denAnsText,
    sol:monoFracWithOne(r.num,r.den),
    hint:"Разделите числитель и знаменатель на НОД и общие переменные",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — сократить дробь вида (x²−y²)/(x−y)
   ===================================================================== */
function genD4(rng){
  var v1=pick(rng,["a","x","m"]), v2=pick(rng,["b","y","n"]);
  while(v2===v1)v2=pick(rng,["b","y","n"]);
  var k=ri(rng,2,6);
  /* (k·x² − k·y²) / (x − y) = k(x+y); используем разность квадратов */
  var numStr=k+v1+"<sup>2</sup> − "+k+v2+"<sup>2</sup>";
  var denStr=v1+" − "+v2;
  var q="<p>Сократите дробь <span class='math'>"+frac(numStr,denStr)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(numStr,denStr)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Формула","Разность квадратов: <b>a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b)</b>.");
  det+=step("Раскладываем числитель",k+v1+"<sup>2</sup> − "+k+v2+"<sup>2</sup> = "+k+"("+v1+"<sup>2</sup> − "+v2+"<sup>2</sup>) = "+k+"("+v1+" − "+v2+")("+v1+" + "+v2+").");
  var solText=frac(k+"("+v1+" + "+v2+")","1");
  det+=step("Сокращаем",frac(numStr,denStr)+" = "+frac(k+"("+v1+" − "+v2+")("+v1+" + "+v2+")",v1+" − "+v2)+" = <b>"+frac(k+"("+v1+" + "+v2+")","1")+"</b> (сократили на "+v1+" − "+v2+"; знаменатель = 1).");
  det+=reduceDiagram(numStr,denStr,k+"("+v1+" + "+v2+")","1",v1+" − "+v2);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:k+"("+v1+"+"+v2+")",denAns:"1",
    sol:solText,
    hint:"Разложите числитель по формуле разности квадратов: a²−b²=(a−b)(a+b)",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 — сократить дробь вида (a²−2ab+b²)/(a−b) — квадрат разности
   ===================================================================== */
function genD5(rng){
  var v1=pick(rng,["a","x","m"]), v2=pick(rng,["b","y","n"]);
  while(v2===v1)v2=pick(rng,["b","y","n"]);
  var k=ri(rng,2,6);
  var kk=2*k;
  /* (a² − 2ab + b²) / (a − b) = (a − b)² / (a − b) = a − b */
  var numStr=v1+"<sup>2</sup> − "+kk+v1+v2+" + "+v2+"<sup>2</sup>";
  var denStr=v1+" − "+v2;
  var q="<p>Сократите дробь <span class='math'>"+frac(numStr,denStr)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(numStr,denStr)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Формула","Квадрат разности: <b>a<sup>2</sup> − 2ab + b<sup>2</sup> = (a − b)<sup>2</sup></b>.");
  det+=step("Раскладываем числитель",v1+"<sup>2</sup> − "+kk+v1+v2+" + "+v2+"<sup>2</sup> = ("+v1+" − "+v2+")<sup>2</sup> = ("+v1+" − "+v2+")("+v1+" − "+v2+").");
  var solText=frac(v1+" − "+v2,"1");
  det+=step("Сокращаем",frac(numStr,denStr)+" = "+frac("("+v1+" − "+v2+")<sup>2</sup>",v1+" − "+v2)+" = <b>"+frac(v1+" − "+v2,"1")+"</b> (сократили на "+v1+" − "+v2+"; знаменатель = 1).");
  det+=reduceDiagram(numStr,denStr,v1+" − "+v2,"1",v1+" − "+v2);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:v1+"-"+v2,denAns:"1",
    sol:solText,
    hint:"Числитель — квадрат разности: a²−2ab+b²=(a−b)²",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — умножение дробей (одночлены)
   (−10x²y² / 9a²) · (27a³ / 5xy)
   ===================================================================== */
function genD6(rng){
  var c1=ri(rng,2,12), c2=ri(rng,2,12);
  var sign1=pick(rng,[1,-1]);
  var v1=pick(rng,["x","a","m"]), v2=pick(rng,["y","b","n"]);
  while(v2===v1)v2=pick(rng,["y","b","n"]);
  /* первая дробь: c1·v1^e1·v2^e1b / c2·v1^f1 (упрощённо) */
  var e1a=ri(rng,1,4), e1b=ri(rng,1,4), f1a=ri(rng,1,4);
  var e2a=ri(rng,1,4), e2b=ri(rng,1,4), f2a=ri(rng,1,4);
  /* дробь1: num1=c1 v1^e1a v2^e1b, den1=c2 v1^f1a (или v2) */
  var num1={c:sign1*c1,vars:{}}; num1.vars[v1]=e1a; num1.vars[v2]=e1b;
  var den1={c:c2,vars:{}}; den1.vars[v1]=f1a;
  var num2={c:1,vars:{}}; num2.vars[v1]=e2a; num2.vars[v2]=e2b;
  num2.c=ri(rng,2,12);
  var den2={c:1,vars:{}}; den2.vars[v2]=f2a;
  den2.c=ri(rng,2,12);
  /* произведение числителей и знаменателей */
  var pNum=monoMul(num1,num2);
  var pDen=monoMul(den1,den2);
  var r=monoReduce(pNum,pDen);
  var q="<p>Выполните умножение <span class='math'>"+frac(monoToStr(num1),monoToStr(den1))+" · "+frac(monoToStr(num2),monoToStr(den2))+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,110,"Дано");
  qsvg+="<text x='320' y='65' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(monoToStr(num1),monoToStr(den1))+" · "+frac(monoToStr(num2),monoToStr(den2))+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило","При умножении дробей числители перемножаются, знаменатели перемножаются: "+frac("a","b")+" · "+frac("c","d")+" = "+frac("a·c","b·d")+".");
  det+=step("Произведение числителей",monoToStr(num1)+" · "+monoToStr(num2)+" = "+monoToStr(pNum)+".");
  det+=step("Произведение знаменателей",monoToStr(den1)+" · "+monoToStr(den2)+" = "+monoToStr(pDen)+".");
  det+=step("Сокращаем",""+frac(monoToStr(pNum),monoToStr(pDen))+" = <b>"+monoFracReduced(r.num,r.den)+"</b>.");
  var solText=monoFracReduced(r.num,r.den);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoFracWithOne(r.num,r.den)+"</span></p>";
  var denAnsText=monoIsOne(r.den)?"1":monoToText(r.den);
  return mkFracInput({q:q,
    numAns:monoToText(r.num),denAns:denAnsText,
    sol:monoFracWithOne(r.num,r.den),
    hint:"Перемножьте числители и знаменатели, затем сократите",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — умножение дробей (многочлены с разложением)
   ((x²−y²)/10xy) · (5y/(x+y)) = (x−y)/2x  и т.п.
   ===================================================================== */
function genD7(rng){
  var v1=pick(rng,["a","x","m"]), v2=pick(rng,["b","y","n"]);
  while(v2===v1)v2=pick(rng,["b","y","n"]);
  var k=ri(rng,2,8);
  /* (k(x²−y²)/(2xy)) · (2y/(x+y)) = k(x−y)/x */
  var num1Str=k+"("+v1+"<sup>2</sup>−"+v2+"<sup>2</sup>)";
  var den1Str=ri(rng,2,6)+v1+v2;
  var den1c=parseInt(den1Str,10);
  var num2Str=ri(rng,2,6)+v2;
  var num2c=parseInt(num2Str,10);
  var den2Str=v1+" + "+v2;
  var q="<p>Выполните умножение <span class='math'>"+frac(num1Str,den1Str)+" · "+frac(num2Str,den2Str)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,110,"Дано");
  qsvg+="<text x='320' y='65' font-size='18' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(num1Str,den1Str)+" · "+frac(num2Str,den2Str)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило",frac("a","b")+" · "+frac("c","d")+" = "+frac("a·c","b·d")+".");
  det+=step("Разложим разность квадратов",v1+"<sup>2</sup>−"+v2+"<sup>2</sup> = ("+v1+"−"+v2+")("+v1+"+"+v2+").");
  det+=step("Подставляем",frac(num1Str,den1Str)+" · "+frac(num2Str,den2Str)+" = "+frac(k+"("+v1+"−"+v2+")("+v1+"+"+v2+")·"+num2Str,den1Str+"·("+v1+"+"+v2+")")+".");
  /* сокращаем (x+y) и числовые множители */
  var g=gcd(k*num2c, den1c);
  var numC=k*num2c/g, denC=den1c/g;
  var numAnsText = numC+"("+v1+"-"+v2+")";
  var denAnsText = (denC===1)?v1:(denC+v1);
  /* sol — всегда вертикальная дробь */
  var solText = frac(numC+"("+v1+"−"+v2+")",denAnsText);
  det+=step("Сокращаем","Сократим на ("+v1+"+"+v2+") и на "+g+": получаем <b>"+solText+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:numAnsText,denAns:denAnsText,
    sol:solText,
    hint:"Разложите x²−y²=(x−y)(x+y), затем сократите общие множители",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — упростить произведение трёх дробей (одночлены)
   (2a²b/3xy) · (3x²y/4ab²) · (6ax/15b²) и т.п.
   ===================================================================== */
function genD8(rng){
  var vars=["a","x","b","y"];
  /* три дроби, произведение которых красиво сокращается */
  var n1={c:2,vars:{a:2,b:1}}, d1={c:3,vars:{x:1,y:1}};
  var n2={c:3,vars:{x:2,y:1}}, d2={c:4,vars:{a:1,b:2}};
  var n3={c:6,vars:{a:1,x:1}}, d3={c:15,vars:{b:2}};
  /* перемножаем */
  var pN=monoMul(monoMul(n1,n2),n3);
  var pD=monoMul(monoMul(d1,d2),d3);
  var r=monoReduce(pN,pD);
  /* случайно варьируем коэффициенты, сохраняя структуру */
  var f=ri(rng,1,4);
  n1.c*=f; n2.c*=f; /* чтобы сократилось */
  pN=monoMul(monoMul(n1,n2),n3);
  pD=monoMul(monoMul(d1,d2),d3);
  r=monoReduce(pN,pD);
  var q="<p>Упростите выражение <span class='math'>"+frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(n2),monoToStr(d2))+" · "+frac(monoToStr(n3),monoToStr(d3))+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,110,"Дано");
  qsvg+="<text x='320' y='65' font-size='16' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(n2),monoToStr(d2))+" · "+frac(monoToStr(n3),monoToStr(d3))+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило","При умножении нескольких дробей все числители перемножаются, все знаменатели перемножаются.");
  det+=step("Числитель",monoToStr(n1)+" · "+monoToStr(n2)+" · "+monoToStr(n3)+" = "+monoToStr(pN)+".");
  det+=step("Знаменатель",monoToStr(d1)+" · "+monoToStr(d2)+" · "+monoToStr(d3)+" = "+monoToStr(pD)+".");
  det+=step("Сокращаем",""+frac(monoToStr(pN),monoToStr(pD))+" = <b>"+monoFracReduced(r.num,r.den)+"</b>.");
  var solText=monoFracReduced(r.num,r.den);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoFracWithOne(r.num,r.den)+"</span></p>";
  var denAnsText=monoIsOne(r.den)?"1":monoToText(r.den);
  return mkFracInput({q:q,
    numAns:monoToText(r.num),denAns:denAnsText,
    sol:monoFracWithOne(r.num,r.den),
    hint:"Перемножьте все числители и все знаменатели, затем сократите",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — возвести дробь в степень
   (x/2y)³ = x³/8y³ ; (3a/c)⁴ = 81a⁴/c⁴
   ===================================================================== */
function genD9(rng){
  var numC=ri(rng,1,6), denC=ri(rng,2,6);
  var v1=pick(rng,["a","x","m","p"]), v2=pick(rng,["b","y","n","q"]);
  while(v2===v1)v2=pick(rng,["b","y","n","q"]);
  var p=ri(rng,2,5);
  var numStr=numC+v1, denStr=denC+v2;
  var resNumC=Math.pow(numC,p), resDenC=Math.pow(denC,p);
  var q="<p>Возведите в степень <span class='math'>"+frac(numStr,denStr)+"<sup>"+p+"</sup>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,100,"Дано");
  qsvg+="<text x='320' y='60' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(numStr,denStr)+"<tspan font-size='14' baseline-shift='super'>"+p+"</tspan></text>";
  qsvg+=svgEnd();
  q+=qsvg;
  /* убираем коэффициент 1 перед переменной */
  var numStr2=(resNumC===1?"":resNumC)+v1+"<sup>"+p+"</sup>";
  var denStr2=(resDenC===1?"":resDenC)+v2+"<sup>"+p+"</sup>";
  var det="";
  det+=step("Правило","Чтобы возвести дробь в степень, нужно возвести в эту степень числитель и знаменатель: "+frac("a","b")+"<sup>n</sup> = "+frac("a<sup>n</sup>","b<sup>n</sup>")+".");
  det+=step("Числитель","("+numStr+")<sup>"+p+"</sup> = "+numC+"<sup>"+p+"</sup>"+v1+"<sup>"+p+"</sup> = "+numStr2+".");
  det+=step("Знаменатель","("+denStr+")<sup>"+p+"</sup> = "+denC+"<sup>"+p+"</sup>"+v2+"<sup>"+p+"</sup> = "+denStr2+".");
  var solText=frac(numStr2,denStr2);
  det+=step("Результат",frac(numStr,denStr)+"<sup>"+p+"</sup> = <b>"+solText+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  /* plain text для ответа в ячейках */
  var numAnsText=(resNumC===1?"":resNumC)+v1+(p===1?"":"^"+p);
  var denAnsText=(resDenC===1?"":resDenC)+v2+(p===1?"":"^"+p);
  return mkFracInput({q:q,
    numAns:numAnsText,denAns:denAnsText,
    sol:solText,
    hint:"(a/b)^n = a^n / b^n — возведите числитель и знаменатель в степень",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — найти значение выражения при заданных a, b
   ((a²−b²)/(a+b)) · (1/(a−b)) = 1 — упростить и подставить
   ===================================================================== */
function genD10(rng){
  var v1=pick(rng,["a","x"]), v2=pick(rng,["b","y"]);
  while(v2===v1)v2=pick(rng,["b","y"]);
  var av=ri(rng,2,9), bv=ri(rng,1,8);
  /* (a²−b²)/(a+b) = a−b. Подставим a=av, b=bv → av−bv */
  var q="<p>Упростите выражение <span class='math'>"+frac(v1+"<sup>2</sup>−"+v2+"<sup>2</sup>",v1+"+"+v2)+"</span> и найдите его значение при "+v1+" = "+av+", "+v2+" = "+bv+"."+NOTE+"</p>";
  var qsvg=svgCanvas(640,110,"Дано");
  qsvg+="<text x='320' y='55' font-size='18' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(v1+"<sup>2</sup>−"+v2+"<sup>2</sup>",v1+"+"+v2)+"</text>";
  qsvg+="<text x='320' y='92' font-size='15' fill='#5d6b7a' text-anchor='middle'>при "+v1+" = "+av+", "+v2+" = "+bv+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Формула","Разность квадратов: "+v1+"<sup>2</sup>−"+v2+"<sup>2</sup> = ("+v1+"−"+v2+")("+v1+"+"+v2+").");
  det+=step("Сокращаем",frac(v1+"<sup>2</sup>−"+v2+"<sup>2</sup>",v1+"+"+v2)+" = "+frac("("+v1+"−"+v2+")("+v1+"+"+v2+")",v1+"+"+v2)+" = <b>"+v1+" − "+v2+"</b>.");
  var res=av-bv;
  det+=step("Подставляем",v1+" = "+av+", "+v2+" = "+bv+": "+v1+" − "+v2+" = "+av+" − "+bv+" = <b>"+res+"</b>.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+frac(res,"1")+"</span> (знаменатель равен 1, так как значение — целое число).</p>";
  return mkFracInput({q:q,
    numAns:String(res),denAns:"1",
    sol:frac(String(res),"1"),
    hint:"Разложите a²−b²=(a−b)(a+b), сократите на (a+b), подставьте значения; в знаменателе — 1",
    detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий)
   ===================================================================== */
var SECTIONS=[
  {name:"Сокращение дробей",tasks:[genD1,genD2,genD3,genD4,genD5]},
  {name:"Умножение и возведение в степень",tasks:[genD6,genD7,genD8,genD9]},
  {name:"Применение",tasks:[genD10]}
];
var GENERATORS=[genD1,genD2,genD3,genD4,genD5,genD6,genD7,genD8,genD9,genD10];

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
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="drobi8")return;
  TZ.TOPICS.push({id:"drobi8",subject:"Математика",grade:"8 класс",
    title:"Сокращение дробей",variants:40,
    desc:"Тренажёр по алгебре (8 класс): сокращение алгебраических дробей, умножение дробей, возведение дроби в степень. 40 вариантов по 10 заданий с чертежами и подробными поэтапными решениями. Ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель полностью сокращается, в знаменателе пишется 1.",
    blocks:[{name:"Сокращение дробей",
      gen:function(rng, variant){
        if(typeof rng==="function")return GENERATORS.map(function(g){return g(rng);});
        return genVariant(variant||1);
      }}]});
}
register();
global.D8={genVariant:genVariant,SECTIONS:SECTIONS,GENERATORS:GENERATORS,mulberry32:mulberry32};
if(typeof module!=="undefined"&&module.exports)module.exports=global.D8;
})(typeof window!=="undefined"?window:globalThis);
