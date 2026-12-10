/* =====================================================================
   Тренажёр · 9 класс · Алгебра · Арифметическая прогрессия
   40 вариантов × 10 заданий. Прототипы — из учебника 9 класса.
   Задания:
     1  — найти n-й член (aₙ = a₁ + (n−1)d)
     2  — найти разность d по a₁ и aₙ
     3  — найти a₁ по aₙ, n, d
     4  — является ли число членом прогрессии (найти номер)
     5  — число положительных членов (a₁>0, d<0)
     6  — число отрицательных членов (a₁<0, d>0)
     7  — сумма двух указанных членов aₘ + aₖ
     8  — доказать, что aₙ = Pn + Q — арифметическая прогрессия; найти a₁, d
     9  — прикладная задача (зарплата/турист/отложенные детали)
     10 — найти a₁ и d из системы aₘ = X, aₖ = Y
   В каждом задании: схема-чертёж + подробное поэтапное решение.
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
function fmtF(n){
  if(n===null||!isFinite(n))return "—";
  if(Math.abs(n-Math.round(n))<1e-9)return String(Math.round(n));
  // дробь a/b
  return frac(n);
}
function frac(n){
  // представление в виде смешанной дроби или a/b
  var sign=n<0?"-":""; n=Math.abs(n);
  var r=Math.round(n*12)/12; // к 12-м долям (1/3, 1/4)
  // попробуем /3 /4 /6
  var denoms=[2,3,4,6,12];
  for(var i=0;i<denoms.length;i++){
    var d=denoms[i];
    var k=Math.round(r*d);
    if(Math.abs(r-k/d)<1e-6){
      // упростим
      var g=gcd(k,d); k=k/g; d=d/g;
      if(d===1)return sign+k;
      var whole=Math.floor(k/d); var rem=k-whole*d;
      if(whole===0)return sign+k+"/"+d;
      return sign+whole+" "+rem+"/"+d;
    }
  }
  return sign+(Math.round(r*100)/100);
}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t;}return a||1;}
function sub(s){return s.replace(/(\d+)\/(\d+)/g,function(m,p,q){return "<sup>"+p+"</sup>&frasl;<sub>"+q+"</sub>";});}
function fmt(n){return sub(fmtF(n));}
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}
function mkDec(opts){return {type:"dec",q:opts.q,a:opts.a,sol:opts.sol,unit:opts.unit||"",hint:opts.hint||"",detailed:opts.detailed||""};}

/* ============ SVG ХЕЛПЕРЫ ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='24' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}
function box(x,y,w,h,fill,stroke){return "<rect x='"+x+"' y='"+y+"' width='"+w+"' height='"+h+"' rx='6' fill='"+(fill||"#fff")+"' stroke='"+(stroke||"#2c63c8")+"' stroke-width='1.8'/>";}
function textAt(x,y,str,size,color,anchor,weight){
  size=size||15; color=color||"#1c2633"; anchor=anchor||"middle"; weight=weight||"600";
  return "<text x='"+x+"' y='"+y+"' font-size='"+size+"' fill='"+color+"' font-weight='"+weight+"' text-anchor='"+anchor+"'>"+str+"</text>";
}

/* Лента первых членов прогрессии */
function termsStrip(a1,d,k,W){
  /* показывает a₁ … aₖ лентой ящиков */
  var h="";
  var pad=20,boxW=Math.min(74,(W-2*pad)/k-8),gap=8;
  var totalW=k*boxW+(k-1)*gap;
  var startX=(W-totalW)/2;
  var y=70, bh=58;
  for(var i=1;i<=k;i++){
    var v=a1+(i-1)*d;
    var x=startX+(i-1)*(boxW+gap);
    h+=box(x,y,boxW,bh,"rgba(44,99,200,0.06)","#2c63c8");
    h+=textAt(x+boxW/2,y+22,"a"+sub1(i),13,"#2c63c8","middle","600");
    h+=textAt(x+boxW/2,y+44,fmt(v),15,"#1c2633","middle","700");
    if(i<k){
      var ax=x+boxW+2, ay=y+bh/2;
      h+="<text x='"+ax+"' y='"+(ay+5)+"' font-size='14' fill='#5d6b7a' text-anchor='middle'>→</text>";
    }
  }
  return h;
}
function sub1(n){return "<tspan font-size='0.75em' baseline-shift='sub'>"+n+"</tspan>";}

/* Числовая прямая с отмеченными членами */
function numberLine(vals,W,y){
  /* vals: [{n:1, v:10, mark:true}, ...] */
  var h="";
  var x0=40,x1=W-40,L=x1-x0;
  var minV=Math.min.apply(null,vals.map(function(v){return v.v;}));
  var maxV=Math.max.apply(null,vals.map(function(v){return v.v;}));
  var pad=(maxV-minV)*0.15||1;
  minV=Math.min(minV-pad,-1); maxV=Math.max(maxV+pad,1);
  var span=maxV-minV;
  function px(v){return x0+(v-minV)/span*L;}
  h+="<line x1='"+x0+"' y1='"+y+"' x2='"+x1+"' y2='"+y+"' stroke='#888' stroke-width='1.5'/>";
  /* стрелка */
  h+="<polygon points='"+(x1-8)+","+(y-4)+" "+(x1-8)+","+(y+4)+" "+x1+","+y+"' fill='#888'/>";
  h+="<polygon points='"+(x0+8)+","+(y-4)+" "+(x0+8)+","+(y+4)+" "+x0+","+y+"' fill='#888'/>";
  /* 0 */
  var zx=px(0);
  if(zx>x0 && zx<x1){h+="<line x1='"+zx+"' y1='"+(y-6)+"' x2='"+zx+"' y2='"+(y+6)+"' stroke='#666' stroke-width='1.5'/>";h+=textAt(zx,y+22,"0",12,"#666","middle","500");}
  vals.forEach(function(it){
    var x=px(it.v);
    h+="<circle cx='"+x+"' cy='"+y+"' r='4.5' fill='"+(it.mark?"#c43c34":"#2c63c8")+"'/>";
    h+=textAt(x,y-14,"a"+sub1(it.n),12,it.mark?"#c43c34":"#2c63c8","middle","700");
    h+=textAt(x,y+38,fmt(it.v),13,"#1c2633","middle","600");
  });
  return h;
}

/* =====================================================================
   ЗАДАНИЕ 1 — найти n-й член: aₙ = a₁ + (n−1)d
   ===================================================================== */
function genA1(rng){
  var a1=ri(rng,-12,15);
  var d=ri(rng,-7,7); if(d===0)d=2;
  var n=ri(rng,8,30);
  var an=a1+(n-1)*d;
  var q="<p>Арифметическая прогрессия задана первым членом <span class='math'>a₁ = "+fmt(a1)+"</span> и разностью <span class='math'>d = "+fmt(d)+"</span>. Найдите a"+sub1(n)+".</p>";
  var qsvg=svgCanvas(640,180,"Дано: a₁ = "+fmt(a1)+", d = "+fmt(d));
  qsvg+=termsStrip(a1,d,5,640);
  qsvg+=textAt(320,150,"…  найти a"+sub1(n),14,"#c43c34","middle","600");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Формула n-го члена","Любой член арифметической прогрессии находится по формуле <b>a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d</b>.");
  det+=step("Подставляем","a"+sub1(n)+" = "+fmt(a1)+" + ("+(n-1)+")·("+fmt(d)+") = "+fmt(a1)+" + "+fmt((n-1)*d)+" = <b>"+fmt(an)+"</b>.");
  var dsvg=svgCanvas(640,180,"Решение");
  dsvg+=termsStrip(a1,d,5,640);
  dsvg+=textAt(320,150,"a"+sub1(n)+" = a₁ + (n−1)·d = "+fmt(an),14,"#2a7857","middle","700");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>a"+sub1(n)+" = "+sub(fmtF(an))+"</span></p>";
  return mkDec({q:q,a:an,sol:"a"+n+" = "+fmtF(an),unit:"",hint:"aₙ = a₁ + (n−1)·d",detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — найти разность d по a₁ и aₙ
   ===================================================================== */
function genA2(rng){
  var a1=ri(rng,-10,10);
  var d=ri(rng,-6,6); if(d===0)d=3;
  var n=ri(rng,5,15);
  var an=a1+(n-1)*d;
  /* чтобы было одно d — переупростим */
  var q="<p>В арифметической прогрессии <span class='math'>a₁ = "+fmt(a1)+"</span>, <span class='math'>a"+sub1(n)+" = "+fmt(an)+"</span>. Найдите разность d.</p>";
  var qsvg=svgCanvas(640,180,"Дано: a₁ = "+fmt(a1)+", a"+sub1(n)+" = "+fmt(an));
  qsvg+=termsStrip(a1,d,4,640);
  qsvg+=textAt(320,150,"…  найти d",14,"#c43c34","middle","600");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Формула","Из <b>a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d</b> выразим d: <b>d = (a<sub>n</sub> − a<sub>1</sub>) / (n − 1)</b>.");
  det+=step("Подставляем","d = ("+fmt(an)+" − "+fmt(a1)+") / ("+(n-1)+") = "+fmt(an-a1)+" / "+(n-1)+" = <b>"+fmt(d)+"</b>.");
  var dsvg=svgCanvas(640,180,"Решение: d = (aₙ − a₁)/(n−1)");
  dsvg+=termsStrip(a1,d,5,640);
  dsvg+=textAt(320,150,"d = "+fmt(d),14,"#2a7857","middle","700");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>d = "+sub(fmtF(d))+"</span></p>";
  return mkDec({q:q,a:d,sol:"d = "+fmtF(d),unit:"",hint:"d = (aₙ − a₁)/(n − 1)",detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — найти a₁ по aₙ, n, d
   ===================================================================== */
function genA3(rng){
  var a1=ri(rng,-10,10);
  var d=ri(rng,-5,5); if(d===0)d=2;
  var n=ri(rng,6,16);
  var an=a1+(n-1)*d;
  var q="<p>В арифметической прогрессии разность <span class='math'>d = "+fmt(d)+"</span>, <span class='math'>a"+sub1(n)+" = "+fmt(an)+"</span>. Найдите первый член a₁.</p>";
  var qsvg=svgCanvas(640,180,"Дано: d = "+fmt(d)+", a"+sub1(n)+" = "+fmt(an));
  qsvg+=termsStrip(a1,d,4,640);
  qsvg+=textAt(320,150,"…  найти a₁",14,"#c43c34","middle","600");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Формула","Из <b>a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d</b> выразим a₁: <b>a<sub>1</sub> = a<sub>n</sub> − (n − 1)·d</b>.");
  det+=step("Подставляем","a₁ = "+fmt(an)+" − ("+(n-1)+")·("+fmt(d)+") = "+fmt(an)+" − "+fmt((n-1)*d)+" = <b>"+fmt(a1)+"</b>.");
  var dsvg=svgCanvas(640,180,"Решение: a₁ = aₙ − (n−1)·d");
  dsvg+=termsStrip(a1,d,5,640);
  dsvg+=textAt(320,150,"a₁ = "+fmt(a1),14,"#2a7857","middle","700");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>a₁ = "+sub(fmtF(a1))+"</span></p>";
  return mkDec({q:q,a:a1,sol:"a₁ = "+fmtF(a1),unit:"",hint:"a₁ = aₙ − (n−1)·d",detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — является ли число членом прогрессии; найти номер
   ===================================================================== */
function genA4(rng){
  var a1=ri(rng,-8,8);
  var d=ri(rng,2,6);
  /* выберем k так, чтобы aₖ было целым (оно всегда целое) и в диапазоне */
  var k=ri(rng,5,14);
  var X=a1+(k-1)*d;
  /* с вероятностью 1/2 X действительно член; иначе чуть сдвинем */
  if(rng()<0.3){
    /* X+1 не член (если d>1) */
    X=X+1; k=-1;
  }
  var q="<p>Является ли число "+fmt(X)+" членом арифметической прогрессии <span class='math'>a₁ = "+fmt(a1)+"</span>, <span class='math'>d = "+fmt(d)+"</span>? Если да, укажите его номер.</p>";
  var qsvg=svgCanvas(640,180,"Дано: a₁ = "+fmt(a1)+", d = "+fmt(d)+", X = "+fmt(X));
  qsvg+=termsStrip(a1,d,5,640);
  qsvg+=textAt(320,150,"X = "+fmt(X)+" — член?",14,"#c43c34","middle","600");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Допущение","Пусть X = "+fmt(X)+" — n-й член прогрессии. Тогда по формуле a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d получаем уравнение относительно n.");
  det+=step("Уравнение",fmt(X)+" = "+fmt(a1)+" + (n − 1)·"+fmt(d)+".");
  det+=step("Решаем","(n − 1)·"+fmt(d)+" = "+fmt(X)+" − "+fmt(a1)+" = "+fmt(X-a1)+".");
  if((X-a1)%d===0 && (X-a1)/d>=0){
    var nres=(X-a1)/d+1;
    det+=step("Деление","n − 1 = "+fmt(X-a1)+" / "+fmt(d)+" = "+fmt((X-a1)/d)+", откуда n = <b>"+nres+"</b>.");
    det+=step("Вывод","Так как n = "+nres+" — натуральное число, число "+fmt(X)+" <b>является</b> "+nres+"-м членом прогрессии.");
    var dsvg=svgCanvas(640,180,"Решение: X = a"+sub1(nres));
    dsvg+=termsStrip(a1,d,Math.min(nres,7),640);
    dsvg+=textAt(320,150,"a"+sub1(nres)+" = "+fmt(X)+"  ✓",14,"#2a7857","middle","700");
    dsvg+=svgEnd();
    det+="<div class='svg-center'>"+dsvg+"</div>";
    det+="<p><b>Ответ:</b> <span class='dz-code'>является, n = "+nres+"</span></p>";
    return mkDec({q:q,a:nres,sol:"n = "+nres,unit:"",hint:"Решите a₁ + (n−1)d = X относительно n; n должно быть натуральным",detailed:det});
  } else {
    var qres=(X-a1)/d;
    det+=step("Деление","n − 1 = "+fmt(X-a1)+" / "+fmt(d)+" = "+fmtF(qres)+", то есть n = "+fmtF(qres+1)+".");
    det+=step("Вывод","n = "+fmtF(qres+1)+" — <b>не натуральное</b> число, поэтому число "+fmt(X)+" <b>не является</b> членом данной прогрессии.");
    var dsvg2=svgCanvas(640,180,"Решение: X не является членом");
    dsvg2+=termsStrip(a1,d,5,640);
    dsvg2+=textAt(320,150,"n = "+fmtF(qres+1)+" ∉ ℕ  ✗",14,"#c43c34","middle","700");
    dsvg2+=svgEnd();
    det+="<div class='svg-center'>"+dsvg2+"</div>";
    det+="<p><b>Ответ:</b> <span class='dz-code'>не является</span></p>";
    return mkDec({q:q,a:0,sol:"не является",unit:"",hint:"Решите a₁ + (n−1)d = X; если n не натуральное — не член",detailed:det});
  }
}

/* =====================================================================
   ЗАДАНИЕ 5 — число положительных членов (a₁>0, d<0)
   ===================================================================== */
function genA5(rng){
  var a1=ri(rng,8,30);
  var d=-ri(rng,2,7);
  /* число положительных членов = ceil(a1/|d|) */
  var num=Math.ceil(a1/(-d));
  var q="<p>Арифметическая прогрессия задана условиями: <span class='math'>a₁ = "+fmt(a1)+"</span>, <span class='math'>d = "+fmt(d)+"</span>. Сколько у неё положительных членов?</p>";
  var qsvg=svgCanvas(640,200,"Дано: a₁ = "+fmt(a1)+", d = "+fmt(d));
  /* первые несколько членов на числовой прямой */
  var vals=[];
  for(var i=1;i<=Math.min(num+2,7);i++)vals.push({n:i,v:a1+(i-1)*d,mark:false});
  qsvg+=numberLine(vals,640,110);
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Условие","Положительные члены — те, для которых a<sub>n</sub> &gt; 0, то есть a<sub>1</sub> + (n − 1)·d &gt; 0.");
  det+=step("Подставляем и решаем неравенство",fmt(a1)+" + (n − 1)·("+fmt(d)+") &gt; 0  ⟺  (n − 1)·("+fmt(d)+") &gt; "+fmt(-a1)+". Так как d &lt; 0, при делении знак меняется: n − 1 &lt; "+fmt(a1)+"/"+fmt(-d)+" = "+fmt(a1/(-d))+".");
  det+=step("Окончание","n &lt; 1 + "+fmt(a1/(-d))+" = "+fmt(1+a1/(-d))+". Берём наибольшее натуральное n, удовлетворяющее неравенству.");
  det+=step("Ответ","Положительных членов: <b>"+num+"</b>. (При d &lt; 0 их количество равно ⌈a<sub>1</sub> / |d|⌉ = ⌈"+fmt(a1)+"/"+fmt(-d)+"⌉ = "+num+".)");
  var dsvg=svgCanvas(640,200,"Решение: положительных членов — "+num);
  var vals2=[];
  for(var j=1;j<=Math.min(num+2,7);j++)vals2.push({n:j,v:a1+(j-1)*d,mark:j<=num});
  dsvg+=numberLine(vals2,640,110);
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+num+"</span></p>";
  return mkDec({q:q,a:num,sol:String(num),unit:"членов",hint:"Решите неравенство a₁ + (n−1)d > 0 при d<0",detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — число отрицательных членов (a₁<0, d>0)
   ===================================================================== */
function genA6(rng){
  var a1=-ri(rng,8,30);
  var d=ri(rng,2,7);
  var num=Math.ceil(-a1/d);
  var q="<p>Арифметическая прогрессия задана условиями: <span class='math'>a₁ = "+fmt(a1)+"</span>, <span class='math'>d = "+fmt(d)+"</span>. Сколько у неё отрицательных членов?</p>";
  var qsvg=svgCanvas(640,200,"Дано: a₁ = "+fmt(a1)+", d = "+fmt(d));
  var vals=[];
  for(var i=1;i<=Math.min(num+2,7);i++)vals.push({n:i,v:a1+(i-1)*d,mark:false});
  qsvg+=numberLine(vals,640,110);
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Условие","Отрицательные члены — те, для которых a<sub>n</sub> &lt; 0, то есть a<sub>1</sub> + (n − 1)·d &lt; 0.");
  det+=step("Неравенство",fmt(a1)+" + (n − 1)·"+fmt(d)+" &lt; 0  ⟺  (n − 1)·"+fmt(d)+" &lt; "+fmt(-a1)+". Так как d &gt; 0, делим на d без смены знака: n − 1 &lt; "+fmt(-a1)+"/"+fmt(d)+" = "+fmt(-a1/d)+".");
  det+=step("Окончание","n &lt; 1 + "+fmt(-a1/d)+" = "+fmt(1-a1/d)+". Берём наибольшее натуральное n, удовлетворяющее неравенству.");
  det+=step("Ответ","Отрицательных членов: <b>"+num+"</b>. (При d &gt; 0 их количество равно ⌈|a<sub>1</sub>| / d⌉ = ⌈"+fmt(-a1)+"/"+fmt(d)+"⌉ = "+num+".)");
  var dsvg=svgCanvas(640,200,"Решение: отрицательных членов — "+num);
  var vals2=[];
  for(var j=1;j<=Math.min(num+2,7);j++)vals2.push({n:j,v:a1+(j-1)*d,mark:j<=num});
  dsvg+=numberLine(vals2,640,110);
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+num+"</span></p>";
  return mkDec({q:q,a:num,sol:String(num),unit:"членов",hint:"Решите неравенство a₁ + (n−1)d < 0 при d>0",detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — сумма двух указанных членов aₘ + aₖ
   ===================================================================== */
function genA7(rng){
  var a1=ri(rng,-8,8);
  var d=ri(rng,-5,5); if(d===0)d=2;
  var m=ri(rng,3,10), k=ri(rng,11,20);
  var am=a1+(m-1)*d, ak=a1+(k-1)*d;
  var sum=am+ak;
  var q="<p>В арифметической прогрессии с первым членом <span class='math'>a₁ = "+fmt(a1)+"</span> и разностью <span class='math'>d = "+fmt(d)+"</span> найдите сумму <span class='math'>a"+sub1(m)+" + a"+sub1(k)+"</span>.</p>";
  var qsvg=svgCanvas(640,180,"Дано: a₁ = "+fmt(a1)+", d = "+fmt(d));
  qsvg+=termsStrip(a1,d,5,640);
  qsvg+=textAt(320,150,"найти a"+sub1(m)+" + a"+sub1(k),14,"#c43c34","middle","600");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Формула","Каждый член: a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d. Найдём оба слагаемых отдельно.");
  det+=step("a"+sub1(m),fmt(a1)+" + ("+(m-1)+")·"+fmt(d)+" = "+fmt(a1)+" + "+fmt((m-1)*d)+" = <b>"+fmt(am)+"</b>.");
  det+=step("a"+sub1(k),fmt(a1)+" + ("+(k-1)+")·"+fmt(d)+" = "+fmt(a1)+" + "+fmt((k-1)*d)+" = <b>"+fmt(ak)+"</b>.");
  det+=step("Сумма","a"+sub1(m)+" + a"+sub1(k)+" = "+fmt(am)+" + "+fmt(ak)+" = <b>"+fmt(sum)+"</b>.");
  /* альтернативный короткий путь */
  det+=step("Альтернатива","Можно использовать свойство: a<sub>m</sub> + a<sub>k</sub> = 2a<sub>1</sub> + (m + k − 2)·d = 2·"+fmt(a1)+" + ("+(m+k-2)+")·"+fmt(d)+" = "+fmt(2*a1)+" + "+fmt((m+k-2)*d)+" = <b>"+fmt(sum)+"</b>.");
  var dsvg=svgCanvas(640,180,"Решение");
  dsvg+=termsStrip(a1,d,5,640);
  dsvg+=textAt(320,150,"a"+sub1(m)+" + a"+sub1(k)+" = "+fmt(sum),14,"#2a7857","middle","700");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+sub(fmtF(sum))+"</span></p>";
  return mkDec({q:q,a:sum,sol:fmtF(sum),unit:"",hint:"aₘ + aₖ = 2a₁ + (m+k−2)·d",detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — доказать, что aₙ = Pn + Q — арифметическая прогрессия;
                найти a₁ и d
   ===================================================================== */
function genA8(rng){
  var P=ri(rng,-5,5); if(P===0)P=2;
  var Q=ri(rng,-9,9);
  /* aₙ = P·n + Q → a₁ = P+Q, d = P */
  var a1=P+Q, d=P;
  var q="<p>Докажите, что последовательность, заданная формулой <span class='math'>a<sub>n</sub> = "+fmt(P)+"n "+(Q>=0?"+ "+fmt(Q):"− "+fmt(-Q))+"</span>, является арифметической прогрессией. Найдите её первый член и разность.</p>";
  var qsvg=svgCanvas(640,180,"Дано: aₙ = "+fmt(P)+"n "+(Q>=0?"+ "+fmt(Q):"− "+fmt(-Q)));
  qsvg+=termsStrip(a1,d,5,640);
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что значит «арифметическая прогрессия»","Последовательность арифметическая, если разность любых двух соседних членов постоянна: a<sub>n+1</sub> − a<sub>n</sub> = d для всех n.");
  det+=step("Вычислим a<sub>n+1</sub>","a<sub>n+1</sub> = "+fmt(P)+"(n + 1) "+(Q>=0?"+ "+fmt(Q):"− "+fmt(-Q))+" = "+fmt(P)+"n + "+fmt(P)+(Q>=0?" + "+fmt(Q):" − "+fmt(-Q))+".");
  det+=step("Разность","a<sub>n+1</sub> − a<sub>n</sub> = ("+fmt(P)+"n + "+fmt(P)+(Q>=0?" + "+fmt(Q):" − "+fmt(-Q))+") − ("+fmt(P)+"n "+(Q>=0?"+ "+fmt(Q):"− "+fmt(-Q))+") = <b>"+fmt(P)+"</b>. Разность не зависит от n, значит, прогрессия — арифметическая. ∎");
  det+=step("Первый член","a<sub>1</sub> = "+fmt(P)+"·1 "+(Q>=0?"+ "+fmt(Q):"− "+fmt(-Q))+" = <b>"+fmt(a1)+"</b>.");
  det+=step("Разность","d = a<sub>n+1</sub> − a<sub>n</sub> = <b>"+fmt(d)+"</b> (это коэффициент при n).");
  var dsvg=svgCanvas(640,180,"Решение: a₁ = "+fmt(a1)+", d = "+fmt(d));
  dsvg+=termsStrip(a1,d,6,640);
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>a₁ = "+sub(fmtF(a1))+", d = "+sub(fmtF(d))+"</span></p>";
  return mkDec({q:q,a:d,sol:"a₁ = "+fmtF(a1)+", d = "+fmtF(d),unit:"",hint:"aₙ₊₁ − aₙ = const = коэффициент при n; a₁ = P+Q",detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — прикладная задача
   ===================================================================== */
function genA9(rng){
  var scenario=pick(rng,[
    {tpl:"В первый день турист прошёл {a1} км, а в каждый следующий день — на {d} км больше. Сколько километров он прошёл в {n}-й день?",unit:"км"},
    {tpl:"Зарплата сотрудника в январе составила {a1} руб., каждый следующий месяц она увеличивалась на {d} руб. Какой будет зарплата в месяце №{n}?",unit:"руб."},
    {tpl:"В первый час рабочий изготовил {a1} деталей, а в каждый следующий час — на {d} деталей больше. Сколько деталей он изготовил за {n}-й час?",unit:"деталей"},
    {tpl:"На счёт в начале первого месяца положили {a1} руб., и каждый месяц сумма на счёте увеличивалась на {d} руб. (пополнение). Какая сумма будет на счёте в конце {n}-го месяца?",unit:"руб."}
  ]);
  var a1=ri(rng,8,30);
  var d=ri(rng,1,6);
  var n=ri(rng,6,15);
  var an=a1+(n-1)*d;
  var qtext=scenario.tpl.replace("{a1}",fmt(a1)).replace("{d}",fmt(d)).replace("{n}",n);
  var q="<p>"+qtext+"</p>";
  var qsvg=svgCanvas(640,180,"Дано: a₁ = "+fmt(a1)+", d = "+fmt(d)+", n = "+n);
  qsvg+=termsStrip(a1,d,5,640);
  qsvg+=textAt(320,150,"найти a"+sub1(n),14,"#c43c34","middle","600");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Модель","Ситуация описывается арифметической прогрессией: a<sub>1</sub> = "+fmt(a1)+" (первое значение), d = "+fmt(d)+" (ежедневное/ежемесячное приращение).");
  det+=step("Формула","Искомое значение — n-й член: a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d.");
  det+=step("Подставляем","a"+sub1(n)+" = "+fmt(a1)+" + ("+(n-1)+")·"+fmt(d)+" = "+fmt(a1)+" + "+fmt((n-1)*d)+" = <b>"+fmt(an)+"</b>.");
  var dsvg=svgCanvas(640,180,"Решение: a"+sub1(n)+" = "+fmt(an)+" "+scenario.unit);
  dsvg+=termsStrip(a1,d,5,640);
  dsvg+=textAt(320,150,"a"+sub1(n)+" = "+fmt(an),14,"#2a7857","middle","700");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+sub(fmtF(an))+" "+scenario.unit+"</span></p>";
  return mkDec({q:q,a:an,sol:fmtF(an)+" "+scenario.unit,unit:scenario.unit,hint:"Это арифметическая прогрессия: aₙ = a₁ + (n−1)d",detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — найти a₁ и d из системы aₘ = X, aₖ = Y
   ===================================================================== */
function genA10(rng){
  var a1=ri(rng,-6,6);
  var d=ri(rng,-5,5); if(d===0)d=2;
  var m=ri(rng,2,5), k=ri(rng,7,14);
  var am=a1+(m-1)*d, ak=a1+(k-1)*d;
  var q="<p>В арифметической прогрессии известно, что <span class='math'>a"+sub1(m)+" = "+fmt(am)+"</span> и <span class='math'>a"+sub1(k)+" = "+fmt(ak)+"</span>. Найдите первый член a₁ и разность d.</p>";
  var qsvg=svgCanvas(640,180,"Дано: a"+sub1(m)+" = "+fmt(am)+", a"+sub1(k)+" = "+fmt(ak));
  qsvg+=textAt(320,90,"a"+sub1(m)+" = "+fmt(am)+"   a"+sub1(k)+" = "+fmt(ak),16,"#c43c34","middle","700");
  qsvg+=textAt(320,130,"найти a₁ и d",14,"#5d6b7a","middle","600");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Система","По формуле a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d составим два уравнения:<br>a<sub>1</sub> + "+(m-1)+"·d = "+fmt(am)+",<br>a<sub>1</sub> + "+(k-1)+"·d = "+fmt(ak)+".");
  det+=step("Вычитаем","Вычтем первое уравнение из второго: ("+(k-1)+" − "+(m-1)+")·d = "+fmt(ak)+" − "+fmt(am)+", то есть "+(k-m)+"·d = "+fmt(ak-am)+".");
  det+=step("Разность","d = "+fmt(ak-am)+" / "+(k-m)+" = <b>"+fmt(d)+"</b>.");
  det+=step("Первый член","Из первого уравнения: a<sub>1</sub> = "+fmt(am)+" − "+(m-1)+"·"+fmt(d)+" = "+fmt(am)+" − "+fmt((m-1)*d)+" = <b>"+fmt(a1)+"</b>.");
  var dsvg=svgCanvas(640,180,"Решение: a₁ = "+fmt(a1)+", d = "+fmt(d));
  dsvg+=termsStrip(a1,d,Math.min(k,7),640);
  dsvg+=textAt(320,150,"a₁ = "+fmt(a1)+", d = "+fmt(d),14,"#2a7857","middle","700");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>a₁ = "+sub(fmtF(a1))+", d = "+sub(fmtF(d))+"</span></p>";
  return mkDec({q:q,a:d,sol:"a₁ = "+fmtF(a1)+", d = "+fmtF(d),unit:"",hint:"Составьте систему a₁+(m−1)d=X, a₁+(k−1)d=Y и вычтите",detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий)
   ===================================================================== */
var SECTIONS=[
  {name:"Формула n-го члена",tasks:[genA1,genA2,genA3]},
  {name:"Свойства прогрессии",tasks:[genA4,genA5,genA6]},
  {name:"Применение",tasks:[genA7,genA8,genA9,genA10]}
];
var GENERATORS=[genA1,genA2,genA3,genA4,genA5,genA6,genA7,genA8,genA9,genA10];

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
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="arifprog9")return;
  TZ.TOPICS.push({id:"arifprog9",subject:"Математика",grade:"9 класс",
    title:"Арифметическая прогрессия",variants:40,
    desc:"Тренажёр по алгебре (9 класс): арифметическая прогрессия — формула n-го члена, разность, первый член, принадлежность числа прогрессии, число положительных и отрицательных членов, прикладные задачи. 40 вариантов по 10 заданий с чертежами и подробными поэтапными решениями.",
    blocks:[{name:"Арифметическая прогрессия",
      gen:function(rng, variant){
        if(typeof rng==="function")return GENERATORS.map(function(g){return g(rng);});
        return genVariant(variant||1);
      }}]});
}
register();
global.AP9={genVariant:genVariant,SECTIONS:SECTIONS,GENERATORS:GENERATORS,mulberry32:mulberry32};
if(typeof module!=="undefined"&&module.exports)module.exports=global.AP9;
})(typeof window!=="undefined"?window:globalThis);
