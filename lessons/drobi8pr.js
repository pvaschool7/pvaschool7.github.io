/* =====================================================================
   Тренажёр · 8 класс · Алгебра ·
   «Преобразование выражений, содержащих алгебраические дроби»
   40 вариантов × 10 заданий, от простого к сложному.
   Прототипы — учебник 8 класса (§3–§4, упр. 68–128).
   Дроби рисуются вертикально (CSS .frac); ответ — fracinput (числ/знам).
   Каждое задание несёт скрытое поле orig — исходное выражение в
   машинной грамматике (для автотестов: численная проверка «вопрос ≡ ответ»).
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

/* ---------- отображение ---------- */
function sup(n){return (n===0||n===1)?"":"<sup>"+n+"</sup>";}
function frac(num,den){
  return "<span class='frac'><span class='num'>"+num+"</span><span class='den'>"+den+"</span></span>";
}
/* многочлен по v: mons=[[c,pow],...] → «5x³ − x + 7» (HTML, минус −) */
function polyHtml(mons,v){
  var parts=[],i;
  for(i=0;i<mons.length;i++){
    var c=mons[i][0],p=mons[i][1];
    if(c===0)continue;
    var t=(p===0)?String(Math.abs(c))
                 :(Math.abs(c)===1?"":String(Math.abs(c)))+v+(p>1?sup(p):"");
    parts.push(parts.length?((c<0?" − ":" + ")+t):((c<0?"−":"")+t));
  }
  return parts.length?parts.join(""):"0";
}
/* текстовая версия для fracinput: «-» и «^N», без пробелов */
function polyText(mons,v){
  var parts=[],i;
  for(i=0;i<mons.length;i++){
    var c=mons[i][0],p=mons[i][1];
    if(c===0)continue;
    var t=(p===0)?String(Math.abs(c))
                 :(Math.abs(c)===1?"":String(Math.abs(c)))+v+(p>1?"^"+p:"");
    parts.push(parts.length?((c<0?"-":"+")+t):((c<0?"-":"")+t));
  }
  return parts.length?parts.join(""):"0";
}
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}
function mkFracInput(opts){
  return {type:"fracinput",q:opts.q,
    numAns:opts.numAns||"",denAns:opts.denAns||"",
    sol:opts.sol||"",hint:opts.hint||"",detailed:opts.detailed||"",
    orig:opts.orig||""};
}
var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель полностью сокращается — напишите в знаменателе 1)</span>";

/* ---------- SVG ---------- */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='24' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}
function svgLine(y,size,html){
  return "<text x='320' y='"+y+"' font-size='"+size+"' font-weight='700' fill='#1c2633' text-anchor='middle'>"+html+"</text>";
}

/* =====================================================================
   ЗАДАНИЕ 1 — сложение с одинаковым знаменателем (упр. 68.8):
   (8m−3)/(10m²) + (2m+3)/(10m²) = 1/m.
   n1=k1·v+p, n2=k2·v−p, знаменатель C·v² → сумма = (k1+k2)·v/(C·v²)
   = (k1+k2)/g / ((C/g)·v), g=НОД(k1+k2, C).
   ===================================================================== */
function genP1(rng){
  var v=pick(rng,["m","a","x","c"]);
  var C=ri(rng,2,12);
  var k1=ri(rng,1,9), k2=ri(rng,1,9), p=ri(rng,1,9);
  var K=k1+k2, g=gcd(K,C);
  var denDisp=C+"·"+v+sup(2);
  var n1=polyHtml([[k1,1],[p,0]],v), n2=polyHtml([[k2,1],[-p,0]],v);
  var q="<p>Выполните сложение: <span class='math'>"+frac(n1,denDisp)+" + "+frac(n2,denDisp)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(640,90,"Дано")+svgLine(55,22,frac(n1,denDisp)+" + "+frac(n2,denDisp))+svgEnd();
  var det="";
  det+=step("Правило","При сложении дробей с одинаковым знаменателем складываются числители, знаменатель остаётся прежним: "+frac("a","M")+" + "+frac("b","M")+" = "+frac("a+b","M")+".");
  det+=step("Складываем числители","("+n1+") + ("+n2+") = "+polyHtml([[k1,1]],v)+" + "+polyHtml([[k2,1]],v)+" — свободные члены "+p+" и −"+p+" взаимно уничтожаются, остаётся "+polyHtml([[K,1]],v)+".");
  var interm=frac(polyHtml([[K,1]],v),denDisp);
  var denFinal=(C/g===1)?v:((C/g)+"·"+v);
  det+=step("Сокращаем",interm+" = "+frac(String(K/g),denFinal)+" — делим числитель и знаменатель на "+g+", затем сокращаем на "+v+".");
  var solText=frac(String(K/g),denFinal);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:String(K/g),denAns:(C/g===1)?v:String(C/g)+v,
    sol:solText,
    orig:"("+polyText([[k1,1],[p,0]],v)+")/("+C+"*"+v+"^2)+("+polyText([[k2,1],[-p,0]],v)+")/("+C+"*"+v+"^2)",
    hint:"Свободные члены противоположны — сократятся; затем сокращайте на общий делитель коэффициентов и на букву",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — противоположные знаменатели (упр. 72):
   (k·v+f)/(v−n) − (kk·v+f2)/(n−v) = ((k+kk)·v + (f+f2))/(v−n)
   ===================================================================== */
function genP2(rng){
  var v=pick(rng,["a","x","c","y"]);
  var n=ri(rng,2,12);
  var k=ri(rng,1,9), kk=ri(rng,1,9), f=ri(rng,1,9), f2=ri(rng,1,9);
  var d1=v+"−"+n, d2=n+"−"+v;
  var n1=polyHtml([[k,1],[f,0]],v), n2=polyHtml([[kk,1],[f2,0]],v);
  var q="<p>Выполните вычитание: <span class='math'>"+frac(n1,d1)+" − "+frac(n2,d2)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(640,90,"Дано")+svgLine(55,22,frac(n1,d1)+" − "+frac(n2,d2))+svgEnd();
  var det="";
  det+=step("Противоположные знаменатели",d2+" = −("+d1+"), поэтому "+frac(n2,d2)+" = −"+frac(n2,d1)+". Вычитание такой дроби превращается в сложение.");
  det+=step("Меняем знак",frac(n1,d1)+" − "+frac(n2,d2)+" = "+frac(n1,d1)+" + "+frac(n2,d1)+".");
  var numC=k+kk, fr=f+f2;
  var sumS=polyHtml([[numC,1],[fr,0]],v);
  det+=step("Складываем числители","("+n1+") + ("+n2+") = "+sumS+".");
  var solText=frac(sumS,d1);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:polyText([[numC,1],[fr,0]],v),denAns:v+"-"+n,
    sol:solText,
    orig:"("+polyText([[k,1],[f,0]],v)+")/("+v+"-"+n+")-("+polyText([[kk,1],[f2,0]],v)+")/("+n+"-"+v+")",
    hint:"n−v = −(v−n): поменяйте знак второй дроби — вычитание станет сложением с общим знаменателем",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — знаменатель-квадрат, сокращение на линейный множитель (упр. 70):
   (2k·v+2ka)/(v+a)² − (k·v+ka)/(v+a)² = k(v+a)/(v+a)² = k/(v+a)
   ===================================================================== */
function genP3(rng){
  var v=pick(rng,["t","a","x","m"]);
  var a=ri(rng,1,5);
  var k=ri(rng,2,9);
  var ka=k*a;
  var denDisp="("+v+"+"+a+")<sup>2</sup>";
  var d1=v+"+"+a;
  var n1=polyHtml([[2*k,1],[2*ka,0]],v), n2=polyHtml([[k,1],[ka,0]],v);
  var q="<p>Выполните вычитание: <span class='math'>"+frac(n1,denDisp)+" − "+frac(n2,denDisp)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(640,90,"Дано")+svgLine(55,22,frac(n1,denDisp)+" − "+frac(n2,denDisp))+svgEnd();
  var det="";
  det+=step("Правило","Знаменатели одинаковые — вычитаем числители при том же знаменателе.");
  var diffS=polyHtml([[k,1],[ka,0]],v);
  det+=step("Вычитаем числители","("+n1+") − ("+n2+") = "+diffS+".");
  det+=step("Сокращаем",frac(diffS,denDisp)+" = "+frac(String(k),d1)+" — числитель "+diffS+" = "+k+"·("+d1+"), сокращаем на ("+d1+").");
  var solText=frac(String(k),d1);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:String(k),denAns:d1,
    sol:solText,
    orig:"("+polyText([[2*k,1],[2*ka,0]],v)+")/(("+v+"+"+a+")^2)-("+polyText([[k,1],[ka,0]],v)+")/(("+v+"+"+a+")^2)",
    hint:"Вычтите числители: получится выражение, кратное (v+a); сократите на (v+a)",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — разные числовые знаменатели (упр. 98.1):
   x/4 + y/3 = 3x/12 + 4y/12 = (3x+4y)/12
   k1·v/A + k2·v2/B → (t1·v + t2·v2)/L, L=НОК(A,B)
   ===================================================================== */
function genP4(rng){
  var v=pick(rng,["x","a","m","p"]);
  var v2=pick(rng,["y","b","n","q"]);while(v2===v)v2=pick(rng,["y","b","n","q"]);
  var A=ri(rng,2,9), B=ri(rng,2,9);while(B===A)B=ri(rng,2,9);
  var k1=ri(rng,1,9), k2=ri(rng,1,9);
  var L=lcm(A,B), q1=L/A, q2=L/B;
  var t1=k1*q1, t2=k2*q2;
  var g=gcd(gcd(t1,t2),L);
  var rT1=t1/g, rT2=t2/g, rL=L/g;
  var n1=polyHtml([[k1,1]],v), n2=polyHtml([[k2,1]],v2);
  var q="<p>Выполните сложение: <span class='math'>"+frac(n1,String(A))+" + "+frac(n2,String(B))+"</span>."+NOTE+"</p>";
  q+=svgCanvas(640,90,"Дано")+svgLine(55,22,frac(n1,String(A))+" + "+frac(n2,String(B)))+svgEnd();
  var det="";
  det+=step("Общий знаменатель","Знаменатели "+A+" и "+B+": НОК("+A+", "+B+") = <b>"+L+"</b>.");
  det+=step("Дополнительные множители","Для первой дроби: "+L+" / "+A+" = "+q1+"; для второй: "+L+" / "+B+" = "+q2+".");
  var b1=polyHtml([[t1,1]],v), b2=polyHtml([[t2,1]],v2);
  det+=step("Приводим дроби",frac(n1,String(A))+" = "+frac(b1,String(L))+";  "+frac(n2,String(B))+" = "+frac(b2,String(L))+".");
  var sumS=b1+" + "+b2;
  var fin=polyHtml([[t1,1]],v)+"+"+polyHtml([[t2,1]],v2);
  det+=step("Складываем числители",sumS+" = "+fin+".");
  var solText;
  if(g>1){
    var finR=polyHtml([[rT1,1]],v)+"+"+polyHtml([[rT2,1]],v2);
    det+=step("Сокращаем",frac(fin,String(L))+" = "+frac(finR,String(rL))+" — все числа делятся на "+g+".");
    solText=frac(finR,String(rL));
  }else{
    solText=frac(fin,String(L));
  }
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:polyText([[t1,1]],v)+"+"+polyText([[t2,1]],v2),denAns:String(L),
    sol:solText,
    orig:"("+polyText([[k1,1]],v)+")/"+A+"+("+polyText([[k2,1]],v2)+")/"+B,
    hint:"Приведите дроби к общему знаменателю (НОК), сложите числители и сократите, если возможно",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 — противоположные знаменатели, полный ответ-число (упр. 72.2):
   5m/(m−n) + 5n/(n−m) = 5(m−n)/(m−n) = 5
   k·v/(v−v2) + k·v2/(v2−v) = k
   ===================================================================== */
function genP5(rng){
  var v=pick(rng,["m","a","x","p"]);
  var v2=pick(rng,["n","b","y","q"]);while(v2===v)v2=pick(rng,["n","b","y","q"]);
  var k=ri(rng,2,15);
  var d1=v+"−"+v2, d2=v2+"−"+v;
  var n1=k+""+v, n2=k+""+v2;
  var q="<p>Выполните сложение: <span class='math'>"+frac(n1,d1)+" + "+frac(n2,d2)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(640,90,"Дано")+svgLine(55,22,frac(n1,d1)+" + "+frac(n2,d2))+svgEnd();
  var det="";
  det+=step("Противоположные знаменатели",d2+" = −("+d1+"), поэтому "+frac(n2,d2)+" = −"+frac(n2,d1)+".");
  det+=step("Меняем знак",frac(n1,d1)+" + "+frac(n2,d2)+" = "+frac(n1,d1)+" − "+frac(n2,d1)+".");
  var numS=polyHtml([[k,1]],v)+"−"+polyHtml([[k,1]],v2);
  det+=step("Вычитаем числители",""+n1+" − "+n2+" = "+numS+" = "+k+"·("+d1+").");
  det+=step("Сокращаем",frac(numS,d1)+" = "+frac(String(k),"1")+" — числитель и знаменатель равны "+k+"·("+d1+").");
  var solText=frac(String(k),"1");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:String(k),denAns:"1",
    sol:solText,
    orig:"("+k+"*"+v+")/("+v+"-"+v2+")+("+k+"*"+v2+")/("+v2+"-"+v+")",
    hint:"n−m = −(m−n): смените знак второй дроби; числитель станет k·(m−n) и сократится со знаменателем",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — общий множитель в знаменателях + противоположность (упр. 106.5):
   t²/(3(t−2)) − 4/(3(2−t)) = (t²+4)/(3(t−2))
   v²/(C(v−n)) − K/(C(n−v)) = (v²+K)/(C(v−n))
   ===================================================================== */
function genP6(rng){
  var v=pick(rng,["t","x","a","m"]);
  var C=ri(rng,2,6);
  var n=ri(rng,2,9);
  var K=ri(rng,2,25);
  var d1=C+"("+v+"−"+n+")", d2=C+"("+n+"−"+v+")";
  var n1=v+sup(2);
  var q="<p>Выполните вычитание: <span class='math'>"+frac(n1,d1)+" − "+frac(String(K),d2)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(680,90,"Дано")+svgLine(55,22,frac(n1,d1)+" − "+frac(String(K),d2))+svgEnd();
  var det="";
  det+=step("Противоположные знаменатели",""+d2+" = −"+d1+", поэтому "+frac(String(K),d2)+" = −"+frac(String(K),d1)+", а вычитание даёт сложение.");
  var numS=v+sup(2)+" + "+K;
  det+=step("Записываем одной дробью",frac(n1,d1)+" + "+frac(String(K),d1)+" = "+frac(numS,d1)+".");
  var solText=frac(numS,d1);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:v+"^2+"+K,denAns:C+"("+v+"-"+n+")",
    sol:solText,
    orig:"("+v+"^2)/("+C+"*("+v+"-"+n+"))-"+K+"/("+C+"*("+n+"-"+v+"))",
    hint:"C(n−v) = −C(v−n): поменяйте знак второй дроби; общий знаменатель C(v−n)",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — разность квадратов в знаменателе (упр. 109.1):
   (k·v−c·v2)/(v²−v2²) − 1/(v−v2)
   = (k·v−c·v2 − (v+v2))/((v−v2)(v+v2)) = ((k−1)v − (c+1)v2)/(v²−v2²)
   ===================================================================== */
function genP7(rng){
  var v=pick(rng,["x","a","m","p"]);
  var v2=pick(rng,["y","b","n","q"]);while(v2===v)v2=pick(rng,["y","b","n","q"]);
  var k=ri(rng,3,9), c=ri(rng,2,9);
  var d1=v+sup(2)+"−"+v2+sup(2), d2=v+"−"+v2;
  var n1=polyHtml([[k,1]],v)+"−"+polyHtml([[c,1]],v2);
  var q="<p>Выполните вычитание: <span class='math'>"+frac(n1,d1)+" − "+frac("1",d2)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(700,90,"Дано")+svgLine(55,22,frac(n1,d1)+" − "+frac("1",d2))+svgEnd();
  var det="";
  det+=step("Раскладываем первый знаменатель",d1+" = ("+d2+")("+v+"+"+v2+") — формула разности квадратов.");
  det+=step("Общий знаменатель","Общий знаменатель — ("+d2+")("+v+"+"+v2+"); второй дроби не хватает множителя ("+v+"+"+v2+").");
  det+=step("Дополнительный множитель",frac("1",d2)+" = "+frac("("+v+"+"+v2+")","("+d2+")("+v+"+"+v2+")")+".");
  var numFinal=polyHtml([[k-1,1]],v)+"−"+polyHtml([[c+1,1]],v2);
  det+=step("Вычитаем числители","("+n1+") − ("+v+"+"+v2+") = "+n1+" − "+v+" − "+v2+" = "+numFinal+".");
  var solText=frac(numFinal,d1);
  det+=step("Итог",frac(numFinal,"("+d2+")("+v+"+"+v2+")")+" — сокращать нечего: числитель не делится на множители знаменателя.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:polyText([[k-1,1]],v)+"-"+polyText([[c+1,1]],v2),denAns:v+"^2-"+v2+"^2",
    sol:solText,
    orig:"("+polyText([[k,1]],v)+"-"+polyText([[c,1]],v2)+")/("+v+"^2-"+v2+"^2)-1/("+v+"-"+v2+")",
    hint:"Разложите x²−y² = (x−y)(x+y); домножьте вторую дробь на (x+y) и вычтите числители",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — квадраты суммы/разности в числителях (по мотивам упр. 112):
   (v²+2nv+n²)/(v−n)² − (v²−2nv+n²)/(v−n)² = 4nv/(v−n)²
   (проверено символьно: схема тождества верна)
   ===================================================================== */
function genP8(rng){
  var v=pick(rng,["a","x","m","c"]);
  var n=ri(rng,2,9);
  var d1="("+v+"−"+n+")<sup>2</sup>";
  var n1=v+sup(2)+" + 2·"+n+"·"+v+" + "+n+sup(2);
  var n2=v+sup(2)+" − 2·"+n+"·"+v+" + "+n+sup(2);
  var q="<p>Выполните вычитание: <span class='math'>"+frac(n1,d1)+" − "+frac(n2,d1)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(700,100,"Дано")+svgLine(60,20,frac(n1,d1)+" − "+frac(n2,d1))+svgEnd();
  var det="";
  det+=step("Свернём числители",""+n1+" = ("+v+"+"+n+")<sup>2</sup>;  "+n2+" = ("+v+"−"+n+")<sup>2</sup> — квадраты суммы и разности.");
  var coef=4*n;
  det+=step("Вычитаем числители","("+v+"+"+n+")<sup>2</sup> − ("+v+"−"+n+")<sup>2</sup> = "+v+sup(2)+" + 2·"+n+"·"+v+" + "+n+sup(2)+" − "+v+sup(2)+" + 2·"+n+"·"+v+" − "+n+sup(2)+" = "+coef+"·"+v+".");
  var numS=coef+"·"+v;
  var solText=frac(numS,d1);
  det+=step("Итог",solText+" — сокращать нечего: "+coef+v+" не делится на ("+v+"−"+n+").");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:coef+v,denAns:"("+v+"-"+n+")^2",
    sol:solText,
    orig:"("+v+"^2+2*"+n+"*"+v+"+"+n+"^2)/(("+v+"-"+n+")^2)-("+v+"^2-2*"+n+"*"+v+"+"+n+"^2)/(("+v+"-"+n+")^2)",
    hint:"Числители — квадраты суммы и разности; их разность равна 4nv",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — «не зависит от переменной» (упр. 114):
   (A·v+B)/(C·v) − B/(C·v) = A/C — константа, не зависит от v
   ===================================================================== */
function genP9(rng){
  var v=pick(rng,["x","a","m","t"]);
  var A=ri(rng,2,15), C=ri(rng,2,9), B=ri(rng,1,9);
  var g=gcd(A,C);
  var rA=A/g, rC=C/g;
  var d1=C+"·"+v;
  var n1=polyHtml([[A,1],[B,0]],v);
  var q="<p>Докажите, что при всех допустимых значениях переменной значение выражения не зависит от переменной, и найдите это значение: <span class='math'>"+frac(n1,d1)+" − "+frac(String(B),d1)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(680,90,"Дано")+svgLine(55,22,frac(n1,d1)+" − "+frac(String(B),d1))+svgEnd();
  var det="";
  det+=step("Общий знаменатель","Знаменатели одинаковы — вычитаем числители при знаменателе "+d1+".");
  var numS=polyHtml([[A,1]],v);
  det+=step("Вычитаем числители",""+n1+" − "+B+" = "+numS+" — свободные члены "+B+" и −"+B+" взаимно уничтожаются.");
  det+=step("Сокращаем на "+v,frac(numS,d1)+" = "+frac(String(A),String(C))+" — переменная "+v+" сократилась.");
  var solText=rC===1?frac(String(rA),"1"):frac(String(rA),String(rC));
  if(g>1)det+=step("Сокращаем на "+g,frac(String(A),String(C))+" = "+solText+".");
  if(rC===1)det+=step("Знаменатель сократился полностью",frac(String(rA),"1")+" — целое число.");
  det+=step("Вывод","В результате нет "+v+", поэтому при всех допустимых значениях ("+v+" ≠ 0) выражение равно одному и тому же числу. Что и требовалось доказать.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span> — не зависит от "+v+".</p>";
  return mkFracInput({q:q,
    numAns:String(rA),denAns:rC===1?"1":String(rC),
    sol:solText,
    orig:"("+polyText([[A,1],[B,0]],v)+")/("+C+"*"+v+")-"+B+"/("+C+"*"+v+")",
    hint:"Свободные члены взаимно уничтожатся; останется A·v, которое сокращается на v",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — доказательство тождества (упр. 80.1):
   (a+b)²/(4ab) − (a−b)²/(4ab) = 4ab/(4ab) = 1
   ===================================================================== */
function genP10(rng){
  var v=pick(rng,["a","x","m","p"]);
  var v2=pick(rng,["b","y","n","q"]);while(v2===v)v2=pick(rng,["b","y","n","q"]);
  var den="4"+v+v2;
  var q="<p>Докажите тождество: <span class='math'>"+frac("("+v+"+"+v2+")<sup>2</sup>",den)+" − "+frac("("+v+"−"+v2+")<sup>2</sup>",den)+" = 1</span>."+NOTE+"</p>";
  q+=svgCanvas(700,100,"Дано")+svgLine(60,22,frac("("+v+"+"+v2+")<sup>2</sup>",den)+" − "+frac("("+v+"−"+v2+")<sup>2</sup>",den)+" = 1")+svgEnd();
  var det="";
  det+=step("Левая часть","Знаменатели одинаковые ("+den+"), поэтому вычитаем числители: "+frac("("+v+"+"+v2+")<sup>2</sup> − ("+v+"−"+v2+")<sup>2</sup>",den)+".");
  det+=step("Раскрываем скобки","("+v+"+"+v2+")<sup>2</sup> = "+v+sup(2)+" + 2"+v+v2+" + "+v2+sup(2)+";  ("+v+"−"+v2+")<sup>2</sup> = "+v+sup(2)+" − 2"+v+v2+" + "+v2+sup(2)+".");
  det+=step("Вычитаем",""+v+sup(2)+" + 2"+v+v2+" + "+v2+sup(2)+" − "+v+sup(2)+" + 2"+v+v2+" − "+v2+sup(2)+" = 4"+v+v2+".");
  det+=step("Сокращаем",frac("4"+v+v2,"4"+v+v2)+" = 1 — при всех допустимых значениях ("+v+" ≠ 0, "+v2+" ≠ 0).");
  det+=step("Вывод","Левая часть тождественно равна правой (равна 1). Тождество доказано.");
  var solText=frac("1","1");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span> — тождество доказано.</p>";
  return mkFracInput({q:q,
    numAns:"1",denAns:"1",
    sol:solText,
    orig:"(("+v+"+"+v2+")^2)/(4*"+v+"*"+v2+")-(("+v+"-"+v2+")^2)/(4*"+v+"*"+v2+")",
    hint:"Раскройте квадраты: разность даст 4ab; дробь 4ab/(4ab) сократится до 1",
    detailed:det});
}
/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий, от простого к сложному)
   ===================================================================== */
var GENERATORS=[genP1,genP2,genP3,genP4,genP5,genP6,genP7,genP8,genP9,genP10];
var SECTIONS=[
  {name:"Сложение и вычитание с общим знаменателем",tasks:[genP1,genP2,genP3]},
  {name:"Разные знаменатели",tasks:[genP4,genP5,genP6,genP7]},
  {name:"Упрощение и доказательства",tasks:[genP8,genP9,genP10]}
];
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
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="drobi8pr")return;
  TZ.TOPICS.push({id:"drobi8pr",subject:"Математика",grade:"8 класс",
    title:"Преобразование выражений, содержащих алгебраические дроби",variants:40,
    desc:"Тренажёр по алгебре (8 класс): преобразование выражений, содержащих алгебраические дроби — от простого к сложному. 40 вариантов по 10 заданий с подробными поэтапными решениями и доказательствами. Ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель полностью сокращается, в знаменателе пишется 1.",
    blocks:[{name:"Преобразование выражений, содержащих алгебраические дроби",
      gen:function(rng, variant){
        if(typeof rng==="function")return GENERATORS.map(function(g){return g(rng);});
        return genVariant(variant||1);
      }}]});
}
register();
global.D8PR={genVariant:genVariant,SECTIONS:SECTIONS,GENERATORS:GENERATORS,mulberry32:mulberry32};
if(typeof module!=="undefined"&&module.exports)module.exports=global.D8PR;
})(typeof window!=="undefined"?window:globalThis);
