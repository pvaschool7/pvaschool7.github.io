/* =====================================================================
   Тренажёр · 8 класс · Алгебра · Сложение, вычитание, умножение и деление
   алгебраических дробей
   40 вариантов × 10 заданий. Прототипы — из учебника 8 класса.
   Все дроби рисуются вертикально через CSS-класс .frac.
   Ответ — дробь: числитель и знаменатель в две ячейки (тип fracinput).
   Задания:
     1  — сложение дробей с одинаковым знаменателем
     2  — вычитание дробей с одинаковым знаменателем
     3  — сложение/вычитание с разными числовыми знаменателями
     4  — сложение/вычитание с разными знаменателями-одночленами
     5  — умножение дробей (одночлены)
     6  — умножение дробей с разложением (разность квадратов)
     7  — деление дробей (одночлены)
     8  — умножение и деление (совместные действия)
     9  — упростить выражение (смешанное)
     10 — найти значение выражения при заданных переменных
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
function lcm(a,b){return Math.abs(a*b)/gcd(a,b);}

/* ---------- отображение дробей (вертикальные) ---------- */
function sup(n){return n===0?"":n===1?"":"<sup>"+n+"</sup>";}
function monoToStr(m){
  var c=Math.abs(m.c);
  var hasVars=Object.keys(m.vars).some(function(k){return m.vars[k]>0;});
  var s="";
  if(c!==1 || !hasVars) s+=c;
  var keys=Object.keys(m.vars).sort();
  for(var i=0;i<keys.length;i++){var e=m.vars[keys[i]];if(e>0)s+=keys[i]+sup(e);}
  return s;
}
function monoToText(m){
  var c=Math.abs(m.c);
  var hasVars=Object.keys(m.vars).some(function(k){return m.vars[k]>0;});
  var s="";
  if(c!==1 || !hasVars) s+=c;
  var keys=Object.keys(m.vars).sort();
  for(var i=0;i<keys.length;i++){var e=m.vars[keys[i]];if(e>0)s+=keys[i]+(e===1?"":"^"+e);}
  return s;
}
function monoIsOne(m){return m.c===1 && Object.keys(m.vars).every(function(k){return m.vars[k]===0;});}
function monoIsZero(m){return m.c===0;}
function monoMul(a,b){
  var c=a.c*b.c;
  var vars={};
  for(var k in a.vars)vars[k]=a.vars[k]||0;
  for(var k2 in b.vars)vars[k2]=(vars[k2]||0)+(b.vars[k2]||0);
  return {c:c,vars:vars};
}
/* одночлен со знаком для многочлена */
function signedMono(m,first){
  var sign=m.c<0?"−":(first?"":"+");
  return sign+monoToStr(m);
}
function polyStr(mons){
  if(mons.length===0)return "0";
  var s=signedMono(mons[0],true);
  for(var i=1;i<mons.length;i++)s+=signedMono(mons[i],false);
  return s;
}
function frac(num,den){
  return "<span class='frac'><span class='num'>"+num+"</span><span class='den'>"+den+"</span></span>";
}
function monoFrac(num,den){
  var d=monoIsOne(den)?"1":monoToStr(den);
  return frac(monoToStr(num),d);
}
/* собрать одночлен из коэф и vars */
function mono(c,vars){return {c:c,vars:vars||{}};}
function monoC(c){return {c:c,vars:{}};}
function monoV(v,e){var o={};o[v]=e;return {c:1,vars:o};}

function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}
function mkFracInput(opts){
  return {type:"fracinput",q:opts.q,
    numAns:opts.numAns||"",denAns:opts.denAns||"",
    sol:opts.sol||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}
var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель полностью сокращается — напишите в знаменателе 1)</span>";

/* ============ SVG ХЕЛПЕРЫ ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='24' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}

/* =====================================================================
   ЗАДАНИЕ 1 — сложение дробей с одинаковым знаменателем
   a/M + b/M = (a+b)/M
   ===================================================================== */
function genO1(rng){
  var v=pick(rng,["x","a","m","n"]);
  var d=ri(rng,2,8);
  var a1=ri(rng,1,9), a2=ri(rng,1,9);
  var den=mono(d,{});
  var n1=mono(a1,{v:1}); n1.vars={}; n1.vars[v]=1;
  var n2=mono(a2,{v:1}); n2.vars={}; n2.vars[v]=1;
  var nSum=mono(a1+a2,{v:1}); nSum.vars={}; nSum.vars[v]=1;
  /* сократим если возможно */
  var g=gcd(a1+a2,d);
  var rN=mono((a1+a2)/g,{v:1}); rN.vars={}; rN.vars[v]=1;
  var rD=mono(d/g,{});
  var q="<p>Выполните сложение: <span class='math'>"+frac(monoToStr(n1),String(d))+" + "+frac(monoToStr(n2),String(d))+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(monoToStr(n1),String(d))+" + "+frac(monoToStr(n2),String(d))+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило","При сложении дробей с одинаковым знаменателем числители складываются, а знаменатель остаётся прежним: "+frac("a","M")+" + "+frac("b","M")+" = "+frac("a+b","M")+".");
  det+=step("Складываем числители",monoToStr(n1)+" + "+monoToStr(n2)+" = "+monoToStr(nSum)+".");
  var solInterm=frac(monoToStr(nSum),String(d));
  if(g>1){
    det+=step("Сокращаем",""+solInterm+" = "+frac(monoToStr(rN),monoToStr(rD))+" (сократили на "+g+").");
  }
  var solText=frac(monoToStr(rN),monoToStr(rD));
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:monoToText(rN),denAns:monoIsOne(rD)?"1":monoToText(rD),
    sol:solText,
    hint:"Числители складываются, знаменатель общий; затем сократите",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — вычитание дробей с одинаковым знаменателем
   a/M − b/M = (a−b)/M
   ===================================================================== */
function genO2(rng){
  var v=pick(rng,["y","b","p","k"]);
  var d=ri(rng,2,8);
  var a1=ri(rng,3,12), a2=ri(rng,1,a1-1);
  var n1=mono(a1,{}); n1.vars={}; n1.vars[v]=1;
  var n2=mono(a2,{}); n2.vars={}; n2.vars[v]=1;
  var diff=a1-a2;
  var nDiff=mono(diff,{}); nDiff.vars={}; nDiff.vars[v]=1;
  var g=gcd(diff,d);
  var rN=mono(diff/g,{}); rN.vars={}; rN.vars[v]=1;
  var rD=mono(d/g,{});
  var q="<p>Выполните вычитание: <span class='math'>"+frac(monoToStr(n1),String(d))+" − "+frac(monoToStr(n2),String(d))+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(monoToStr(n1),String(d))+" − "+frac(monoToStr(n2),String(d))+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило","При вычитании дробей с одинаковым знаменателем числители вычитаются, а знаменатель остаётся прежним: "+frac("a","M")+" − "+frac("b","M")+" = "+frac("a−b","M")+".");
  det+=step("Вычитаем числители",monoToStr(n1)+" − "+monoToStr(n2)+" = "+monoToStr(nDiff)+".");
  var solInterm=frac(monoToStr(nDiff),String(d));
  if(g>1)det+=step("Сокращаем",""+solInterm+" = "+frac(monoToStr(rN),monoToStr(rD))+" (сократили на "+g+").");
  var solText=frac(monoToStr(rN),monoToStr(rD));
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:monoToText(rN),denAns:monoIsOne(rD)?"1":monoToText(rD),
    sol:solText,
    hint:"Числители вычитаются, знаменатель общий; затем сократите",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — сложение/вычитание с разными числовыми знаменателями
   a/m + b/n = (a·n + b·m)/(m·n)  [или через НОК]
   ===================================================================== */
function genO3(rng){
  var v=pick(rng,["x","a","m"]);
  var m=ri(rng,2,7), n=ri(rng,2,7);
  while(n===m)n=ri(rng,2,7);
  var a=ri(rng,1,6), b=ri(rng,1,6);
  var op=pick(rng,["+", "−"]);
  var L=lcm(m,n);
  var k1=L/m, k2=L/n;
  var n1=mono(a,{}); n1.vars={}; n1.vars[v]=1;
  var n2=mono(b,{}); n2.vars={}; n2.vars[v]=1;
  /* a·k1 op b·k2 */
  var t1=a*k1, t2=b*k2;
  var resNumC=(op==="+")?t1+t2:t1-t2;
  var g=gcd(Math.abs(resNumC),L);
  var rC=resNumC/g, rD=L/g;
  var rN=mono(rC,{}); rN.vars={}; rN.vars[v]=1;
  var rDM=mono(rD,{});
  var q="<p>Выполните действие: <span class='math'>"+frac(monoToStr(n1),String(m))+" "+op+" "+frac(monoToStr(n2),String(n))+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='22' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(monoToStr(n1),String(m))+" "+op+" "+frac(monoToStr(n2),String(n))+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило","Чтобы сложить (вычесть) дроби с разными знаменателями, нужно привести их к общему знаменателю. Общий знаменатель — НОК("+m+", "+n+") = <b>"+L+"</b>.");
  det+=step("Дополнительные множители","Для первой дроби: "+L+" / "+m+" = "+k1+"; для второй: "+L+" / "+n+" = "+k2+".");
  det+=step("Приводим",frac(monoToStr(n1),String(m))+" = "+frac(monoToStr(monoMul(n1,monoC(k1))),String(L))+";  "+frac(monoToStr(n2),String(n))+" = "+frac(monoToStr(monoMul(n2,monoC(k2))),String(L))+".");
  var numStr=t1+v+(op==="+"?" + ":" − ")+t2+v;
  var sumStr=(op==="+")?(t1+t2)+v:(t1-t2)+v;
  det+=step("Действие с числителями",numStr+" = "+sumStr+".");
  var solInterm=frac(sumStr,String(L));
  if(g>1)det+=step("Сокращаем",""+solInterm+" = "+frac(monoToStr(rN),monoToStr(rDM))+" (сократили на "+g+").");
  var solText=frac(monoToStr(rN),monoToStr(rDM));
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:monoToText(rN),denAns:monoIsOne(rDM)?"1":monoToText(rDM),
    sol:solText,
    hint:"Приведите к общему знаменателю (НОК), затем сложите/вычтите числители",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — сложение/вычитание с разными знаменателями-одночленами
   a/(xy) + b/(x²y) — общий знаменатель x²y
   ===================================================================== */
function genO4(rng){
  var v1=pick(rng,["a","x","m"]), v2=pick(rng,["b","y","n"]);
  while(v2===v1)v2=pick(rng,["b","y","n"]);
  /* дробь1: a / (v1·v2), дробь2: b / (v1²·v2) → общий v1²·v2 */
  var a=ri(rng,1,6), b=ri(rng,1,6);
  var op=pick(rng,["+", "−"]);
  var den1=mono(1,{}); den1.vars={}; den1.vars[v1]=1; den1.vars[v2]=1;
  var den2=mono(1,{}); den2.vars={}; den2.vars[v1]=2; den2.vars[v2]=1;
  /* общий знаменатель: v1²·v2 ; доп. множитель для дроби1: v1, для дроби2: 1 */
  var n1=mono(a,{}); n1.vars={}; n1.vars[v1]=1; /* a·v1 после приведения */
  var n2=mono(b,{}); n2.vars={}; /* b */
  var resNumMons=(op==="+")?[n1,n2]:[n1,mono(-b,{})];
  /* resNum = a·v1 ± b */
  var t1=a, t2=b;
  var numStr=t1+v1+(op==="+"?" + ":" − ")+t2;
  var denCommon=v1+"<sup>2</sup>"+v2;
  var denCommonText=v1+"^2"+v2;
  var g=gcd(Math.abs(op==="+"?a+b:a-b),1); /* всегда 1 для алгебраической */
  var solText=frac(numStr,denCommon);
  var q="<p>Выполните действие: <span class='math'>"+frac(a,v1+v2)+" "+op+" "+frac(b,v1+"<sup>2</sup>"+v2)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(a,v1+v2)+" "+op+" "+frac(b,v1+"<sup>2</sup>"+v2)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Общий знаменатель","Знаменатели "+v1+v2+" и "+v1+"<sup>2</sup>"+v2+" — общий знаменатель <b>"+v1+"<sup>2</sup>"+v2+"</b> (берём каждую переменную в наибольшей степени).");
  det+=step("Доп. множители","Для первой дроби: ("+v1+"<sup>2</sup>"+v2+") / ("+v1+v2+") = "+v1+"; для второй: 1.");
  det+=step("Приводим",frac(a,v1+v2)+" = "+frac(a+"·"+v1,v1+"<sup>2</sup>"+v2)+" = "+frac(a+v1,v1+"<sup>2</sup>"+v2)+"; вторая дробь уже имеет нужный знаменатель: "+frac(b,v1+"<sup>2</sup>"+v2)+".");
  det+=step("Действие с числителями",numStr+".");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:numStr.replace(/<sup>|<\/sup>/g,""),denAns:denCommonText,
    sol:solText,
    hint:"Общий знаменатель — каждая переменная в наибольшей степени",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 — умножение дробей (одночлены)
   (a·x²)/(b·y) · (c·y)/(d·x) = (ac·x)/(bd)
   ===================================================================== */
function genO5(rng){
  var v1=pick(rng,["x","a","m"]), v2=pick(rng,["y","b","n"]);
  while(v2===v1)v2=pick(rng,["y","b","n"]);
  var a=ri(rng,2,7), b=ri(rng,2,7), c=ri(rng,2,7), d=ri(rng,2,7);
  /* n1 = a·v1², d1 = b·v2 ; n2 = c·v2, d2 = d·v1 */
  var n1=mono(a,{}); n1.vars={}; n1.vars[v1]=2;
  var d1=mono(b,{}); d1.vars={}; d1.vars[v2]=1;
  var n2=mono(c,{}); n2.vars={}; n2.vars[v2]=1;
  var d2=mono(d,{}); d2.vars={}; d2.vars[v1]=1;
  var pN=monoMul(n1,n2); var pD=monoMul(d1,d2);
  /* сократим */
  var g=gcd(Math.abs(pN.c),Math.abs(pD.c));
  pN.c=pN.c/g; pD.c=pD.c/g;
  for(var k in pN.vars){if(pD.vars[k]){var mn=Math.min(pN.vars[k],pD.vars[k]);pN.vars[k]-=mn;pD.vars[k]-=mn;}}
  if(pD.c<0){pN.c=-pN.c;pD.c=-pD.c;}
  var q="<p>Выполните умножение: <span class='math'>"+frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(n2),monoToStr(d2))+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(n2),monoToStr(d2))+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило","При умножении дробей числители перемножаются, знаменатели перемножаются: "+frac("a","b")+" · "+frac("c","d")+" = "+frac("a·c","b·d")+".");
  det+=step("Произведение числителей",monoToStr(n1)+" · "+monoToStr(n2)+" = "+monoToStr(monoMul(n1,n2))+".");
  det+=step("Произведение знаменателей",monoToStr(d1)+" · "+monoToStr(d2)+" = "+monoToStr(monoMul(d1,d2))+".");
  det+=step("Сокращаем",""+frac(monoToStr(monoMul(n1,n2)),monoToStr(monoMul(d1,d2)))+" = "+frac(monoToStr(pN),monoToStr(pD))+".");
  var solText=frac(monoToStr(pN),monoToStr(pD));
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:monoToText(pN),denAns:monoIsOne(pD)?"1":monoToText(pD),
    sol:solText,
    hint:"Перемножьте числители и знаменатели, затем сократите",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — умножение дробей с разложением (разность квадратов)
   (x²−y²)/(a) · (a)/(x+y) = (x−y)
   ===================================================================== */
function genO6(rng){
  var v1=pick(rng,["x","a","m"]), v2=pick(rng,["y","b","n"]);
  while(v2===v1)v2=pick(rng,["y","b","n"]);
  var va=pick(rng,["a","c","k"]);
  var k=ri(rng,2,6);
  /* (k(x²−y²))/a · a/(x+y) = k(x−y) */
  var num1Str=k+"("+v1+"<sup>2</sup>−"+v2+"<sup>2</sup>)";
  var den1Str=va;
  var num2Str=va;
  var den2Str=v1+"+"+v2;
  var q="<p>Выполните умножение: <span class='math'>"+frac(num1Str,den1Str)+" · "+frac(num2Str,den2Str)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,100,"Дано");
  qsvg+="<text x='320' y='60' font-size='18' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(num1Str,den1Str)+" · "+frac(num2Str,den2Str)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило",frac("a","b")+" · "+frac("c","d")+" = "+frac("a·c","b·d")+".");
  det+=step("Разложим разность квадратов",v1+"<sup>2</sup>−"+v2+"<sup>2</sup> = ("+v1+"−"+v2+")("+v1+"+"+v2+").");
  det+=step("Подставляем",frac(num1Str,den1Str)+" · "+frac(num2Str,den2Str)+" = "+frac(k+"("+v1+"−"+v2+")("+v1+"+"+v2+")·"+va,va+"·("+v1+"+"+v2+")")+".");
  det+=step("Сокращаем","Сократим на "+va+" и на ("+v1+"+"+v2+"): получаем "+frac(k+"("+v1+"−"+v2+")","1")+".");
  var solText=frac(k+"("+v1+" − "+v2+")","1");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:k+"("+v1+"-"+v2+")",denAns:"1",
    sol:solText,
    hint:"Разложите x²−y²=(x−y)(x+y), сократите общие множители",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — деление дробей (одночлены)
   (a·x²)/(b·y) ÷ (c·x)/(d·y) = (a·x²·d·y)/(b·y·c·x) = (a·d·x)/(b·c)
   ===================================================================== */
function genO7(rng){
  var v1=pick(rng,["x","a","m"]), v2=pick(rng,["y","b","n"]);
  while(v2===v1)v2=pick(rng,["y","b","n"]);
  var a=ri(rng,2,7), b=ri(rng,2,7), c=ri(rng,2,7), d=ri(rng,2,7);
  var n1=mono(a,{}); n1.vars={}; n1.vars[v1]=2;
  var d1=mono(b,{}); d1.vars={}; d1.vars[v2]=1;
  var n2=mono(c,{}); n2.vars={}; n2.vars[v1]=1;
  var d2=mono(d,{}); d2.vars={}; d2.vars[v2]=1;
  /* деление: n1/d1 ÷ n2/d2 = n1·d2 / (d1·n2) */
  var pN=monoMul(n1,d2); var pD=monoMul(d1,n2);
  var g=gcd(Math.abs(pN.c),Math.abs(pD.c));
  pN.c=pN.c/g; pD.c=pD.c/g;
  for(var k in pN.vars){if(pD.vars[k]){var mn=Math.min(pN.vars[k],pD.vars[k]);pN.vars[k]-=mn;pD.vars[k]-=mn;}}
  if(pD.c<0){pN.c=-pN.c;pD.c=-pD.c;}
  var q="<p>Выполните деление: <span class='math'>"+frac(monoToStr(n1),monoToStr(d1))+" ÷ "+frac(monoToStr(n2),monoToStr(d2))+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(monoToStr(n1),monoToStr(d1))+" ÷ "+frac(monoToStr(n2),monoToStr(d2))+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило","Деление на дробь = умножение на обратную: "+frac("a","b")+" ÷ "+frac("c","d")+" = "+frac("a","b")+" · "+frac("d","c")+" = "+frac("a·d","b·c")+".");
  det+=step("Заменяем деление умножением",frac(monoToStr(n1),monoToStr(d1))+" ÷ "+frac(monoToStr(n2),monoToStr(d2))+" = "+frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(d2),monoToStr(n2))+".");
  det+=step("Перемножаем","Числитель: "+monoToStr(n1)+"·"+monoToStr(d2)+" = "+monoToStr(monoMul(n1,d2))+". Знаменатель: "+monoToStr(d1)+"·"+monoToStr(n2)+" = "+monoToStr(monoMul(d1,n2))+".");
  det+=step("Сокращаем",""+frac(monoToStr(monoMul(n1,d2)),monoToStr(monoMul(d1,n2)))+" = "+frac(monoToStr(pN),monoToStr(pD))+".");
  var solText=frac(monoToStr(pN),monoToStr(pD));
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:monoToText(pN),denAns:monoIsOne(pD)?"1":monoToText(pD),
    sol:solText,
    hint:"Деление на дробь = умножение на обратную; затем сократите",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — умножение и деление (совместные действия)
   (a/b) · (c/d) ÷ (e/f) — три дроби
   ===================================================================== */
function genO8(rng){
  var v1=pick(rng,["a","x","m"]), v2=pick(rng,["b","y","n"]);
  while(v2===v1)v2=pick(rng,["b","y","n"]);
  var k1=ri(rng,2,6), k2=ri(rng,2,6), k3=ri(rng,2,6);
  /* (k1·v1²)/(v2) · (k2·v2)/(v1) ÷ (k3·v1)/(v2) 
     = (k1·v1²·k2·v2·v2) / (v2·v1·k3·v1) = (k1·k2·v2) / k3  после сокращения
     упростим: выберем так, чтобы красиво сокращалось */
  var n1=mono(k1,{}); n1.vars={}; n1.vars[v1]=2;
  var d1=mono(1,{}); d1.vars={}; d1.vars[v2]=1;
  var n2=mono(k2,{}); n2.vars={}; n2.vars[v2]=1;
  var d2=mono(1,{}); d2.vars={}; d2.vars[v1]=1;
  var n3=mono(k3,{}); n3.vars={}; n3.vars[v1]=1;
  var d3=mono(1,{}); d3.vars={}; d3.vars[v2]=1;
  /* (n1/d1)·(n2/d2)÷(n3/d3) = n1·d2·d3 / (d1·n2·n3)  — нет, деление: ÷n3/d3 = ·d3/n3
     = (n1·n2·d3)/(d1·d2·n3) */
  var pN=monoMul(monoMul(n1,n2),d3);
  var pD=monoMul(monoMul(d1,d2),n3);
  var g=gcd(Math.abs(pN.c),Math.abs(pD.c));
  pN.c=pN.c/g; pD.c=pD.c/g;
  for(var k in pN.vars){if(pD.vars[k]){var mn=Math.min(pN.vars[k],pD.vars[k]);pN.vars[k]-=mn;pD.vars[k]-=mn;}}
  if(pD.c<0){pN.c=-pN.c;pD.c=-pD.c;}
  var q="<p>Выполните действия: <span class='math'>"+frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(n2),monoToStr(d2))+" ÷ "+frac(monoToStr(n3),monoToStr(d3))+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,100,"Дано");
  qsvg+="<text x='320' y='60' font-size='17' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(n2),monoToStr(d2))+" ÷ "+frac(monoToStr(n3),monoToStr(d3))+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Правило","Умножение и деление выполняются слева направо. Деление на дробь заменяем умножением на обратную.");
  det+=step("Заменяем деление",frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(n2),monoToStr(d2))+" ÷ "+frac(monoToStr(n3),monoToStr(d3))+" = "+frac(monoToStr(n1),monoToStr(d1))+" · "+frac(monoToStr(n2),monoToStr(d2))+" · "+frac(monoToStr(d3),monoToStr(n3))+".");
  det+=step("Перемножаем числители",monoToStr(n1)+"·"+monoToStr(n2)+"·"+monoToStr(d3)+" = "+monoToStr(monoMul(monoMul(n1,n2),d3))+".");
  det+=step("Перемножаем знаменатели",monoToStr(d1)+"·"+monoToStr(d2)+"·"+monoToStr(n3)+" = "+monoToStr(monoMul(monoMul(d1,d2),n3))+".");
  det+=step("Сокращаем",""+frac(monoToStr(monoMul(monoMul(n1,n2),d3)),monoToStr(monoMul(monoMul(d1,d2),n3)))+" = "+frac(monoToStr(pN),monoToStr(pD))+".");
  var solText=frac(monoToStr(pN),monoToStr(pD));
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:monoToText(pN),denAns:monoIsOne(pD)?"1":monoToText(pD),
    sol:solText,
    hint:"Деление → умножение на обратную, затем перемножьте и сократите",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — упростить выражение (смешанное: сложение и умножение)
   (x/y + y/x) — привести к общему знаменателю xy
   = (x² + y²)/(xy)
   ===================================================================== */
function genO9(rng){
  var v1=pick(rng,["a","x","m"]), v2=pick(rng,["b","y","n"]);
  while(v2===v1)v2=pick(rng,["b","y","n"]);
  /* v1/v2 + v2/v1 = (v1² + v2²)/(v1·v2) */
  var q="<p>Упростите выражение: <span class='math'>"+frac(v1,v2)+" + "+frac(v2,v1)+"</span>."+NOTE+"</p>";
  var qsvg=svgCanvas(640,90,"Дано");
  qsvg+="<text x='320' y='55' font-size='20' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(v1,v2)+" + "+frac(v2,v1)+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Общий знаменатель","Знаменатели "+v2+" и "+v1+" взаимно простые, общий знаменатель — <b>"+v1+v2+"</b>.");
  det+=step("Доп. множители","Для первой дроби: ("+v1+v2+")/"+v2+" = "+v1+"; для второй: ("+v1+v2+")/"+v1+" = "+v2+".");
  det+=step("Приводим",frac(v1,v2)+" = "+frac(v1+"·"+v1,v1+v2)+" = "+frac(v1+"<sup>2</sup>",v1+v2)+";  "+frac(v2,v1)+" = "+frac(v2+"·"+v2,v1+v2)+" = "+frac(v2+"<sup>2</sup>",v1+v2)+".");
  det+=step("Складываем",frac(v1+"<sup>2</sup>",v1+v2)+" + "+frac(v2+"<sup>2</sup>",v1+v2)+" = "+frac(v1+"<sup>2</sup> + "+v2+"<sup>2</sup>",v1+v2)+".");
  var solText=frac(v1+"<sup>2</sup> + "+v2+"<sup>2</sup>",v1+v2);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:v1+"^2+"+v2+"^2",denAns:v1+v2,
    sol:solText,
    hint:"Приведите к общему знаменателю "+v1+v2+", сложите числители",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — найти значение выражения при заданных переменных
   (x²−y²)/(x+y) при x=a, y=b → x−y = a−b
   ===================================================================== */
function genO10(rng){
  var v1=pick(rng,["a","x","m"]), v2=pick(rng,["b","y","n"]);
  while(v2===v1)v2=pick(rng,["b","y","n"]);
  var av=ri(rng,3,12), bv=ri(rng,1,av-1);
  var res=av-bv;
  var q="<p>Упростите выражение <span class='math'>"+frac(v1+"<sup>2</sup>−"+v2+"<sup>2</sup>",v1+"+"+v2)+"</span> и найдите его значение при "+v1+" = "+av+", "+v2+" = "+bv+"."+NOTE+"</p>";
  var qsvg=svgCanvas(640,110,"Дано");
  qsvg+="<text x='320' y='55' font-size='18' font-weight='700' fill='#1c2633' text-anchor='middle'>"+frac(v1+"<sup>2</sup>−"+v2+"<sup>2</sup>",v1+"+"+v2)+"</text>";
  qsvg+="<text x='320' y='92' font-size='15' fill='#5d6b7a' text-anchor='middle'>при "+v1+" = "+av+", "+v2+" = "+bv+"</text>";
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Формула","Разность квадратов: "+v1+"<sup>2</sup>−"+v2+"<sup>2</sup> = ("+v1+"−"+v2+")("+v1+"+"+v2+").");
  det+=step("Сокращаем",frac(v1+"<sup>2</sup>−"+v2+"<sup>2</sup>",v1+"+"+v2)+" = "+frac("("+v1+"−"+v2+")("+v1+"+"+v2+")",v1+"+"+v2)+" = "+frac(v1+" − "+v2,"1")+".");
  det+=step("Подставляем",v1+" = "+av+", "+v2+" = "+bv+": "+v1+" − "+v2+" = "+av+" − "+bv+" = <b>"+res+"</b>.");
  var solText=frac(String(res),"1");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span> (знаменатель = 1).</p>";
  return mkFracInput({q:q,
    numAns:String(res),denAns:"1",
    sol:solText,
    hint:"Разложите a²−b²=(a−b)(a+b), сократите на (a+b), подставьте значения",
    detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий)
   ===================================================================== */
var SECTIONS=[
  {name:"Сложение и вычитание",tasks:[genO1,genO2,genO3,genO4]},
  {name:"Умножение и деление",tasks:[genO5,genO6,genO7,genO8]},
  {name:"Применение",tasks:[genO9,genO10]}
];
var GENERATORS=[genO1,genO2,genO3,genO4,genO5,genO6,genO7,genO8,genO9,genO10];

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
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="drobi8ops")return;
  TZ.TOPICS.push({id:"drobi8ops",subject:"Математика",grade:"8 класс",
    title:"Сложение, вычитание, умножение и деление алгебраических дробей",variants:40,
    desc:"Тренажёр по алгебре (8 класс): сложение, вычитание, умножение и деление алгебраических дробей. 40 вариантов по 10 заданий с чертежами и подробными поэтапными решениями. Ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель полностью сокращается, в знаменателе пишется 1.",
    blocks:[{name:"Действия с алгебраическими дробями",
      gen:function(rng, variant){
        if(typeof rng==="function")return GENERATORS.map(function(g){return g(rng);});
        return genVariant(variant||1);
      }}]});
}
register();
global.D8O={genVariant:genVariant,SECTIONS:SECTIONS,GENERATORS:GENERATORS,mulberry32:mulberry32};
if(typeof module!=="undefined"&&module.exports)module.exports=global.D8O;
})(typeof window!=="undefined"?window:globalThis);
