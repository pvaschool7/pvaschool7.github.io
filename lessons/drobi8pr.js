/* =====================================================================
   Тренажёр · 8 класс · Алгебра ·
   «Преобразование выражений, содержащих алгебраические дроби»
   40 вариантов × 10 заданий. УСЛОЖНЁННАЯ РЕДАКЦИЯ.
   От простого к сложному; прототипы — учебник 8 класса (§3–§4,
   упр. 68–128), продвинутые задачи — на уровне задач «звёздочки».
   Что усложнено:
   – знаменатели: произведения двух двучленов, полные квадраты,
     разность квадратов, числовые коэффициенты 12–96;
   – числители: двучлены и трёхчлены второй степени;
   – появились трёхэтажные дроби, сокращение на общий множитель
     после раскрытия скобок, задачи «не зависит от переменной»
     с трёхчленами, доказательства с перестановкой слагаемых;
   – подсказки наводящие, без готовых полурешений.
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
/* двучлен A·v+B в HTML/тексте */
function biHtml(A,B,v){return polyHtml([[A,1],[B,0]],v);}
function biText(A,B,v){return polyText([[A,1],[B,0]],v);}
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
   ЗАДАНИЕ 1 — общий знаменатель-произведение (усложн. упр. 68):
   (A·v+B)/(C·v·(v+D)) + (K·v−B)/(C·v·(v+D)) → (A+K)/g / ((C/g)(v+D))
   Свободные члены B и −B; сокращение на v и на g=НОД(A+K,C).
   ===================================================================== */
function genP1(rng){
  var v=pick(rng,["m","a","x","c"]);
  var C=ri(rng,12,96);
  var A=ri(rng,11,49), K=ri(rng,11,49), B=ri(rng,11,49), D=ri(rng,2,9);
  var S=A+K, g=gcd(S,C), Sg=S/g, Cg=C/g;
  var denDisp=C+"·"+v+"("+v+"+"+D+")";
  var n1=biHtml(A,B,v), n2=biHtml(K,-B,v);
  var q="<p>Выполните сложение и упростите результат: <span class='math'>"+frac(n1,denDisp)+" + "+frac(n2,denDisp)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(680,90,"Дано")+svgLine(55,20,frac(n1,denDisp)+" + "+frac(n2,denDisp))+svgEnd();
  var det="";
  det+=step("Правило","При сложении дробей с общим знаменателем складываются числители, знаменатель остаётся прежним.");
  var mid=biHtml(S,0,v);
  det+=step("Складываем числители","("+n1+") + ("+n2+") = "+mid+" — свободные члены "+B+" и −"+B+" взаимно уничтожаются.");
  det+=step("Сокращаем на "+v,frac(mid,denDisp)+" = "+frac(String(S),C+"("+v+"+"+D+")")+".");
  var denFinal=(Cg===1)?"("+v+"+"+D+")":(Cg+"("+v+"+"+D+")");
  var fin=frac(String(Sg),denFinal);
  if(g>1)det+=step("Сокращаем на "+g,frac(String(S),C+"("+v+"+"+D+")")+" = "+fin+".");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+fin+"</span></p>";
  return mkFracInput({q:q,
    numAns:String(Sg),
    denAns:(Cg===1)?"("+v+"+"+D+")":Cg+"("+v+"+"+D+")",
    sol:fin,
    orig:"("+biText(A,B,v)+")/("+C+"*"+v+"*("+v+"+"+D+"))+("+biText(K,-B,v)+")/("+C+"*"+v+"*("+v+"+"+D+"))",
    hint:"Одинаковые знаменатели: сложите числители; затем сокращайте — сначала на букву, потом на общий делитель коэффициентов",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — противоположные знаменатели, трёхчлены (усложн. упр. 72):
   (A·v²+Bv+C)/(v−n) − (K·v²+Mv+C)/(n−v) → ((A+K)v²+(B+M)v+2C)/(v−n)
   ===================================================================== */
function genP2(rng){
  var v=pick(rng,["a","x","c","y"]);
  var n=ri(rng,3,15);
  var A=ri(rng,3,12), K=ri(rng,3,12), B=ri(rng,4,19), M=ri(rng,4,19), C=ri(rng,5,29);
  var d1=v+"−"+n, d2=n+"−"+v;
  var n1=polyHtml([[A,2],[B,1],[C,0]],v), n2=polyHtml([[K,2],[M,1],[C,0]],v);
  var q="<p>Выполните вычитание и упростите: <span class='math'>"+frac(n1,d1)+" − "+frac(n2,d2)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(700,90,"Дано")+svgLine(55,18,frac(n1,d1)+" − "+frac(n2,d2))+svgEnd();
  var det="";
  det+=step("Противоположные знаменатели",d2+" = −("+d1+"), поэтому "+frac(n2,d2)+" = −"+frac(n2,d1)+", а вычитание превращается в сложение.");
  var S1=A+K, S2=B+M, S3=2*C;
  var sumS=polyHtml([[S1,2],[S2,1],[S3,0]],v);
  det+=step("Складываем числители","("+n1+") + ("+n2+") = "+sumS+". Подобные: "+A+"v² + "+K+"v² = "+S1+"v²; "+B+"v + "+M+"v = "+S2+"v; "+C+" + "+C+" = "+S3+".");
  var solText=frac(sumS,d1);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:polyText([[S1,2],[S2,1],[S3,0]],v),
    denAns:v+"-"+n,
    sol:solText,
    orig:"("+polyText([[A,2],[B,1],[C,0]],v)+")/("+v+"-"+n+")-("+polyText([[K,2],[M,1],[C,0]],v)+")/("+n+"-"+v+")",
    hint:"n−v = −(v−n): смените знак второй дроби — знаменатели станут одинаковыми, а вычитание сложением",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — квадрат знаменателя, разложение числителя (усложн. 70):
   (2K·v²+2Ka·v+2Ka·a)/(v+a)² − (K·v²+Ka·v+Ka·a)/(v+a)² = K·v/(v+a)
   ===================================================================== */
function genP3(rng){
  var v=pick(rng,["t","a","x","m"]);
  var a=ri(rng,3,12);
  var k=ri(rng,7,29);
  var ka=k*a;
  var denDisp="("+v+"+"+a+")<sup>2</sup>";
  var d1=v+"+"+a;
  var n1=polyHtml([[2*k,2],[2*ka,1]],v), n2=polyHtml([[k,2],[ka,1]],v);
  var q="<p>Выполните вычитание и упростите: <span class='math'>"+frac(n1,denDisp)+" − "+frac(n2,denDisp)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(700,100,"Дано")+svgLine(60,18,frac(n1,denDisp)+" − "+frac(n2,denDisp))+svgEnd();
  var det="";
  det+=step("Правило","Знаменатели одинаковые — вычитаем числители при том же знаменателе.");
  var diffS=polyHtml([[k,2],[ka,1]],v);
  det+=step("Вычитаем числители","("+n1+") − ("+n2+") = "+diffS+".");
  det+=step("Выносим общий множитель",diffS+" = "+k+"·"+v+"·("+v+"+"+a+").");
  det+=step("Сокращаем на ("+d1+")",frac(diffS,denDisp)+" = "+frac(k+"·"+v,d1)+".");
  var solText=frac(k+"·"+v,d1);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:k+"*"+v,
    denAns:d1,
    sol:solText,
    orig:"("+polyText([[2*k,2],[2*ka,1]],v)+")/(("+v+"+"+a+")^2)-("+polyText([[k,2],[ka,1]],v)+")/(("+v+"+"+a+")^2)",
    hint:"После вычитания числителей вынесите общий множитель за скобку и сократите на множитель знаменателя",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — разные знаменатели, НОК, двучлены (усложн. 98.1):
   (k1·v+f1)/A + (k2·v2+f2)/B → (t1·v+t1·f1+t2·v2+t2·f2)/L, сокращение
   ===================================================================== */
function genP4(rng){
  var v=pick(rng,["x","a","m","p"]);
  var v2=pick(rng,["y","b","n","q"]);while(v2===v)v2=pick(rng,["y","b","n","q"]);
  var A=ri(rng,6,24), B=ri(rng,6,24);while(B===A)B=ri(rng,6,24);
  var k1=ri(rng,4,14), k2=ri(rng,4,14), f1=ri(rng,3,19), f2=ri(rng,3,19);
  var L=lcm(A,B), q1=L/A, q2=L/B;
  var t1n=k1*q1, t1f=f1*q1, t2n=k2*q2, t2f=f2*q2;
  var g=gcd(gcd(t1n+t1f,t2n+t2f),L);
  var rT1=(t1n+t1f)/g, rT2=(t2n+t2f)/g, rL=L/g;
  var n1=biHtml(k1,f1,v), n2=biHtml(k2,f2,v2);
  var q="<p>Выполните сложение и упростите: <span class='math'>"+frac(n1,String(A))+" + "+frac(n2,String(B))+"</span>."+NOTE+"</p>";
  q+=svgCanvas(700,90,"Дано")+svgLine(55,18,frac(n1,String(A))+" + "+frac(n2,String(B)))+svgEnd();
  var det="";
  det+=step("Общий знаменатель","Знаменатели "+A+" и "+B+": НОК("+A+", "+B+") = <b>"+L+"</b>.");
  det+=step("Дополнительные множители","Для первой дроби: "+L+" / "+A+" = "+q1+"; для второй: "+L+" / "+B+" = "+q2+".");
  var b1=biHtml(t1n,t1f,v), b2=biHtml(t2n,t2f,v2);
  det+=step("Приводим дроби",frac(n1,String(A))+" = "+frac(b1,String(L))+";  "+frac(n2,String(B))+" = "+frac(b2,String(L))+".");
  var fin=b1+" + "+b2;
  det+=step("Складываем числители",fin+".");
  var solText;
  if(g>1){
    var finR=biHtml(rT1,0,v)+"+"+biHtml(rT2,0,v2);
    solText=frac(finR,String(rL));
    det+=step("Сокращаем на "+g,frac(fin,String(L))+" = "+solText+" — все слагаемые числителя и знаменатель делятся на "+g+".");
  }else{
    solText=frac(fin,String(L));
  }
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:biText(t1n,t1f,v)+"+"+biText(t2n,t2f,v2),
    denAns:String(L),
    sol:solText,
    orig:"("+biText(k1,f1,v)+")/"+A+"+("+biText(k2,f2,v2)+")/"+B,
    hint:"Найдите НОК знаменателей, домножьте каждую дробь на дополнительный множитель, сложите числители и проверьте сокращение",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 — разность квадратов в знаменателе, двучлены (усложн. 109.1):
   (A·v−C·v2)/(v²−v2²) − P/(v+v2) = (A·v − (C+P)·v2)/(v²−v2²)
   ===================================================================== */
function genP5(rng){
  var v=pick(rng,["x","a","m","p"]);
  var v2=pick(rng,["y","b","n","q"]);while(v2===v)v2=pick(rng,["y","b","n","q"]);
  var A=ri(rng,4,14), C=ri(rng,3,12), P=ri(rng,2,9);
  var d1=v+sup(2)+"−"+v2+sup(2);
  var d1t=v+"^2-"+v2+"^2";
  var n1=biHtml(A,-C,v);
  var d3=v+"+"+v2;
  var q="<p>Выполните вычитание и упростите: <span class='math'>"+frac(n1,d1)+" − "+frac(String(P),d3)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(700,90,"Дано")+svgLine(55,18,frac(n1,d1)+" − "+frac(String(P),d3))+svgEnd();
  var det="";
  det+=step("Разность квадратов",d1+" = ("+v+"−"+v2+")("+v+"+"+v2+") — раскладываем первый знаменатель.");
  det+=step("Общий знаменатель","Общий знаменатель ("+v+"−"+v2+")("+v+"+"+v2+"); второй дроби не хватает множителя ("+v+"−"+v2+").");
  det+=step("Дополнительный множитель",frac(String(P),d3)+" = "+frac(P+"("+v+"−"+v2+")","("+d3+")("+v+"−"+v2+")")+".");
  /* итог: (A−P)·v + P·v2 − C (в в1: m+6q−5); A>P; ДВЕ переменные: v и v2 */
  if(P>=A)P=A-1;
  var partV=polyHtml([[A-P,1]],v);            /* (A−P)·v, может быть пусто */
  var partV2=polyHtml([[P,1]],v2);            /* P·v2, всегда непусто (P≥2) */
  var partC=polyHtml([[-C,0]],v);             /* −C */
  var numFinal=(partV&&partV!=="0"?partV+" + ":"")+partV2+(partC!=="0"?" "+partC:"");
  if(partV==="0"||partV==="")numFinal=partV2+(partC!=="0"?" "+partC:"");
  det+=step("Вычитаем числители","("+n1+") − "+P+"("+v+"−"+v2+") = "+A+v+" − "+C+v2+" − "+P+v+" + "+P+v2+" = "+numFinal+".");
  var solText=frac(numFinal,d1);
  det+=step("Итог",solText+" — сокращать нельзя: числитель не содержит множителей ("+v+"−"+v2+") или ("+v+"+"+v2+").");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:(A-P>0?((A-P===1?"":(A-P))+v+"+"):"")+partV2+(partC!=="0"?"-"+C:""),
    denAns:d1t,
    sol:solText,
    orig:"("+biText(A,-C,v)+")/("+d1t+")-"+P+"/("+d3+")",
    hint:"Разложите знаменатель по формуле разности квадратов, приведите дроби к общему знаменателю и вычтите числители",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — общий множитель C, противоположность (усложн. 106.5):
   v²/(C(v−n)) − K/(C(n−v)) = (v²+K)/(C(v−n)), K до 45 — числа крупнее
   ===================================================================== */
function genP6(rng){
  var v=pick(rng,["t","x","a","m"]);
  var C=ri(rng,2,9);
  var n=ri(rng,3,15);
  var K=ri(rng,5,45);
  var d1=C+"("+v+"−"+n+")", d2=C+"("+n+"−"+v+")";
  var n1=v+sup(2);
  var q="<p>Выполните вычитание и упростите: <span class='math'>"+frac(n1,d1)+" − "+frac(String(K),d2)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(680,90,"Дано")+svgLine(55,18,frac(n1,d1)+" − "+frac(String(K),d2))+svgEnd();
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
   ЗАДАНИЕ 7 — трёхэтажная дробь (звёздочка):
   ((v+A)/B) / ((v²−A²)/B²) = B/(v−A)
   ===================================================================== */
function genP7(rng){
  var v=pick(rng,["x","a","m","t"]);
  var A=ri(rng,2,9);
  var B=ri(rng,6,24);
  var q="<p>Упростите «трёхэтажную» дробь: <span class='math'>"+frac(frac(v+"+"+A,String(B)),frac(v+sup(2)+"−"+A+sup(2),B+sup(2)))+"</span>."+NOTE+"</p>";
  q+=svgCanvas(720,120,"Дано")+svgLine(66,18,frac(frac(v+"+"+A,String(B)),frac(v+sup(2)+"−"+A+sup(2),B+sup(2))))+svgEnd();
  var det="";
  det+=step("Правило деления дробей","Деление на дробь = умножение на перевёрнутую: "+frac("a","b")+" : "+frac("c","d")+" = "+frac("a","b")+" · "+frac("d","c")+".");
  det+=step("Переворачиваем",frac(frac(v+"+"+A,String(B)),frac(v+sup(2)+"−"+A+sup(2),B+sup(2)))+" = "+frac(v+"+"+A,String(B))+" · "+frac(B+sup(2),v+sup(2)+"−"+A+sup(2))+".");
  det+=step("Разность квадратов",v+sup(2)+"−"+A+sup(2)+" = ("+v+"−"+A+")("+v+"+"+A+").");
  det+=step("Записываем",frac(v+"+"+A,String(B))+" · "+frac(B+sup(2),"("+v+"−"+A+")("+v+"+"+A+")")+".");
  det+=step("Сокращаем","("+v+"+"+A+") сокращается; "+B+sup(2)+" = "+B+"·"+B+", одно "+B+" сокращается с делителем "+B+". Остаётся "+frac(String(B),v+"−"+A)+".");
  var solText=frac(String(B),v+"−"+A);
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:String(B),
    denAns:v+"-"+A,
    sol:solText,
    orig:"(("+v+"+"+A+")/"+B+")/(("+v+"^2-"+A+"^2)/"+(B*B)+")",
    hint:"Замените деление умножением на перевёрнутую дробь; разложите разность квадратов и сокращайте",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — произведение двучленов в знаменателе (усложн. 106.5):
   (A·v²+K)/(C(v−n)(v+n)) + (P·v²−K)/(C(n−v)(v+n))
   n−v = −(v−n): вторая дробь равна −(P·v²−K)/(C(v−n)(v+n)), «+» даёт «−»:
   = ((A−P)·v² + 2K)/(C(v−n)(v+n)); A>P всегда.
   ===================================================================== */
function genP8(rng){
  var v=pick(rng,["t","x","a","m"]);
  var C=ri(rng,2,9);
  var n=ri(rng,3,12);
  var A=ri(rng,6,15), P=ri(rng,3,A-1), K=ri(rng,5,45);
  var d1=C+"("+v+"−"+n+")("+v+"+"+n+")", d2=C+"("+n+"−"+v+")("+v+"+"+n+")";
  var n1=polyHtml([[A,2],[K,0]],v), n2=polyHtml([[P,2],[-K,0]],v);
  var q="<p>Выполните сложение и упростите: <span class='math'>"+frac(n1,d1)+" + "+frac(n2,d2)+"</span>."+NOTE+"</p>";
  q+=svgCanvas(720,100,"Дано")+svgLine(60,17,frac(n1,d1)+" + "+frac(n2,d2))+svgEnd();
  var det="";
  det+=step("Противоположные множители",""+d2+" = −"+C+"("+v+"−"+n+")("+v+"+"+n+"): множитель ("+n+"−"+v+") = −("+v+"−"+n+"), поэтому вторая дробь равна "+frac(polyHtml([[P,2],[-K,0]],v),d1)+" с обратным знаком.");
  var S1=A-P, S2=2*K;
  var numS=polyHtml([[S1,2],[S2,0]],v);
  det+=step("Вычитаем числители","("+n1+") − ("+polyHtml([[P,2],[-K,0]],v)+") = "+numS+": "+A+"v² − "+P+"v² = "+S1+"v²; "+K+" − (−"+K+") = "+S2+".");
  var inter=frac(numS,d1);
  det+=step("Одна дробь",inter+".");
  var g=gcd(gcd(S1,S2),C);
  var finS=(g>1)?polyHtml([[S1/g,2],[S2/g,0]],v):numS;
  var finD=(g>1)?(C/g)+"("+v+"−"+n+")("+v+"+"+n+")":d1;
  var solText=frac(finS,finD);
  if(g>1)det+=step("Сокращаем на "+g,inter+" = "+solText+".");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:polyText([[((g>1)?S1/g:S1),2],[((g>1)?S2/g:S2),0]],v),
    denAns:(g>1)?(C/g)+"*("+v+"-"+n+")*("+v+"+"+n+")":C+"*("+v+"-"+n+")*("+v+"+"+n+")",
    sol:solText,
    orig:"("+polyText([[A,2],[K,0]],v)+")/("+C+"*("+v+"-"+n+")*("+v+"+"+n+"))+("+polyText([[P,2],[-K,0]],v)+")/("+C+"*("+n+"-"+v+")*("+v+"+"+n+"))",
    hint:"Замените (n−v) на −(v−n): знак второй дроби уйдёт, а «+» превратится в «−»; затем вычитайте числители",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — «не зависит от переменной», квадраты (усложн. 114):
   (A·v+B)²/C − ((A·v+B)² − C)/C = 1
   ===================================================================== */
function genP9(rng){
  var v=pick(rng,["x","a","m","t"]);
  var A=ri(rng,2,6), B=ri(rng,3,17);
  var C=ri(rng,6,60);
  var sqd=biHtml(A,B,v);
  var expanded=polyHtml([[A*A,2],[2*A*B,1],[B*B,0]],v);
  var q="<p>Докажите, что значение выражения не зависит от переменной, и найдите это значение: <span class='math'>"+frac("("+sqd+")<sup>2</sup>",String(C))+" − "+frac("("+expanded+" − "+C+")",String(C))+"</span>."+NOTE+"</p>";
  q+=svgCanvas(720,110,"Дано")+svgLine(64,17,frac("("+sqd+")<sup>2</sup>",String(C))+" − "+frac("("+expanded+"−"+C+")",String(C)))+svgEnd();
  var det="";
  det+=step("Раскрываем квадрат","("+sqd+")<sup>2</sup> = "+expanded+".");
  det+=step("Вычитаем числители","("+expanded+") − ("+expanded+" − "+C+") = "+C+".");
  det+=step("Сокращаем",frac(String(C),String(C))+" = 1 при всех значениях "+v+" — знаменатель постоянен и отличен от нуля.");
  var solText=frac("1","1");
  det+=step("Вывод","Выражение тождественно равно 1 при любом "+v+" — не зависит от переменной. Что и требовалось доказать.");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span></p>";
  return mkFracInput({q:q,
    numAns:"1",denAns:"1",
    sol:solText,
    orig:"(("+biText(A,B,v)+")^2)/"+C+"-(("+polyText([[A*A,2],[2*A*B,1],[B*B,0]],v)+")-"+C+")/"+C,
    hint:"Раскройте квадрат суммы в числителе первой дроби — точно такие же слагаемые стоят во втором числителе и сократятся",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — доказательство тождества с коэффициентами (усложн. 80.1):
   (K·v+K·v2)²/(4K²·v·v2) − (K·v−K·v2)²/(4K²·v·v2) = 1
   ===================================================================== */
function genP10(rng){
  var v=pick(rng,["a","x","m","p"]);
  var v2=pick(rng,["b","y","n","q"]);while(v2===v)v2=pick(rng,["b","y","n","q"]);
  var K=ri(rng,2,9);
  var den="4·"+K+sup(2)+"·"+v+"·"+v2;
  var n1="("+K+v+"+"+K+v2+")<sup>2</sup>";
  var n2="("+K+v+"−"+K+v2+")<sup>2</sup>";
  var q="<p>Докажите тождество: <span class='math'>"+frac(n1,den)+" − "+frac(n2,den)+" = 1</span>."+NOTE+"</p>";
  q+=svgCanvas(720,110,"Дано")+svgLine(64,18,frac(n1,den)+" − "+frac(n2,den)+" = 1")+svgEnd();
  var det="";
  det+=step("Раскрываем квадраты","("+K+v+"+"+K+v2+")<sup>2</sup> = "+(K*K)+v+sup(2)+" + "+(2*K*K)+v+v2+" + "+(K*K)+v2+sup(2)+";  ("+K+v+"−"+K+v2+")<sup>2</sup> = "+(K*K)+v+sup(2)+" − "+(2*K*K)+v+v2+" + "+(K*K)+v2+sup(2)+".");
  det+=step("Вычитаем","Разность числителей: "+(2*K*K)+v+v2+" + "+(2*K*K)+v+v2+" = "+(4*K*K)+v+v2+".");
  det+=step("Сокращаем",frac((4*K*K)+v+v2,den)+" = "+frac((4*K*K)+"·"+v+v2,(4*K*K)+"·"+v+v2)+" = 1 — числитель тождественно равен знаменателю.");
  det+=step("Вывод","Левая часть тождественно равна 1 при "+v+" ≠ 0, "+v2+" ≠ 0. Тождество доказано.");
  var solText=frac("1","1");
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+solText+"</span> — тождество доказано.</p>";
  return mkFracInput({q:q,
    numAns:"1",denAns:"1",
    sol:solText,
    orig:"(("+K+"*"+v+"+"+K+"*"+v2+")^2)/(4*"+K+"^2*"+v+"*"+v2+")-(("+K+"*"+v+"-"+K+"*"+v2+")^2)/(4*"+K+"^2*"+v+"*"+v2+")",
    hint:"Раскройте оба квадрата; при вычитании останется 4K²xy — числитель сравняется со знаменателем дроби",
    detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий, от простого к сложному)
   ===================================================================== */
var GENERATORS=[genP1,genP2,genP3,genP4,genP5,genP6,genP7,genP8,genP9,genP10];
var SECTIONS=[
  {name:"Сложение и вычитание с общим знаменателем",tasks:[genP1,genP2,genP3]},
  {name:"Разные знаменатели и разложение",tasks:[genP4,genP5,genP6,genP7]},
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
    desc:"Тренажёр по алгебре (8 класс): преобразование выражений, содержащих алгебраические дроби — усложнённая редакция. 40 вариантов по 10 заданий: трёхчлены, произведения двучленов в знаменателях, трёхэтажные дроби, задачи «не зависит от переменной» и доказательства тождеств. Ответ — дробь: числитель и знаменатель в отдельные ячейки; если знаменатель полностью сокращается, в знаменателе пишется 1.",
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
