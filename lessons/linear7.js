/* =====================================================================
   Тренажёр · 7 класс · Математика · Линейная функция y = kx + b
   40 вариантов × 10 заданий (от простого к сложному).
   Задание 9 — интерактивное построение графика (как в proporcii.js).
   В решениях — чертежи координатной плоскости с прямой.
   ===================================================================== */
(function(global){
"use strict";

function ri(rng,a,b){return a+Math.floor(rng()*(b-a+1));}
function pick(rng,arr){return arr[Math.floor(rng()*arr.length)];}
function fmt(n){
  if(n===null||!isFinite(n))return "—";
  var r=Math.round(n),s=(Math.abs(n-r)<1e-9)?String(r):n.toFixed(2).replace(/0$/,"").replace(".",",");
  return s.replace("-","−");
}
/* Коэффициент k перед x: 1 → "", −1 → "−" */
function kStr(k){
  if(k===1)return "";
  if(k===-1)return "−";
  return fmt(k);
}
function xp(x){return x<0?"("+fmt(x)+")":fmt(x);}
function kmul(k,xs){if(k===1)return xs;if(k===-1)return "−"+xs;return fmt(k)+"·"+xs;}
function addB(b){return b<0?" − "+fmt(-b):" + "+fmt(b);}
function rhs(k,b){var s=kStr(k)+"x";return b===0?s:s+addB(b);}
function fullStr(k,b){return "y = "+rhs(k,b);}
/* Детерминированный выбор набора параметров: вариант 1..40 → разные наборы */
function mt(seed){var t=seed>>>0;return function(){t+=0x6D2B79F5;var r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296;};}
function poolPick(task,list,variant,rng){
  var r=mt(7001+task*131),a=list.slice(),i,j,t;
  for(i=a.length-1;i>0;i--){j=Math.floor(r()*(i+1));t=a[i];a[i]=a[j];a[j]=t;}
  return a[variant>=1?(variant-1)%a.length:Math.floor(rng()*a.length)];
}
var KS=[1,2,3,-1,-2,-3,0.5,-0.5];
function range(a,b){var r=[];for(var i=a;i<=b;i++)r.push(i);return r;}

var NOTE=" <span style='color:var(--mute);font-size:14px'>(ответ — число, десятичная дробь через запятую)</span>";

function mkDec(opts){
  return {type:"dec",q:opts.q,a:opts.a,sol:opts.sol,unit:opts.unit||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}
function mkMC(opts){
  return {type:"mc",q:opts.q,c:opts.c,opts:opts.opts,sol:opts.sol,
    hint:opts.hint||"",detailed:opts.detailed||""};
}
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}

/* ============ SVG координатной плоскости (статичный чертёж) ============ */
/* Рисует прямую y = kx + b на координатной плоскости 400×400 */
function linearGraph(k,b,labelPoints){
  labelPoints=labelPoints||false;
  var S=400, O=200, sc=40;
  var h="<svg width='"+S+"' height='"+S+"' viewBox='0 0 "+S+" "+S+"' xmlns='http://www.w3.org/2000/svg' style='font-family:Golos Text,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<g stroke='var(--line)' stroke-width='1' opacity='0.5'>";
  for(var i=-5;i<=5;i++){
    if(i===0)continue;
    h+="<line x1='"+(O+i*sc)+"' y1='0' x2='"+(O+i*sc)+"' y2='"+S+"'/>";
    h+="<line x1='0' y1='"+(O+i*sc)+"' x2='"+S+"' y2='"+(O+i*sc)+"'/>";
  }
  h+="</g>";
  h+="<line x1='0' y1='"+O+"' x2='"+S+"' y2='"+O+"' stroke='var(--ink)' stroke-width='2'/>";
  h+="<line x1='"+O+"' y1='0' x2='"+O+"' y2='"+S+"' stroke='var(--ink)' stroke-width='2'/>";
  for(var j=-5;j<=5;j++){
    if(j===0)continue;
    h+="<text x='"+(O+j*sc)+"' y='"+(O+14)+"' font-size='11' fill='var(--mute)' text-anchor='middle'>"+j+"</text>";
    h+="<text x='"+(O-12)+"' y='"+(O-j*sc+4)+"' font-size='11' fill='var(--mute)' text-anchor='end'>"+j+"</text>";
  }
  h+="<text x='"+(O-8)+"' y='"+(O+14)+"' font-size='11' fill='var(--mute)'>O</text>";
  h+="<text x='"+(S-8)+"' y='"+(O-8)+"' font-size='13' fill='var(--ink)' font-weight='600'>x</text>";
  h+="<text x='"+(O+8)+"' y='14' font-size='13' fill='var(--ink)' font-weight='600'>y</text>";
  /* прямая y = kx + b. Берём x = -5 и x = 5 */
  var x1=-5, y1=k*x1+b, x2=5, y2=k*x2+b;
  /* Ограничиваем y в пределах [-5, 5] — обрезаем прямую по границам */
  var px1=O+x1*sc, py1=O-y1*sc, px2=O+x2*sc, py2=O-y2*sc;
  /* Если прямая выходит за границы — обрезаем */
  h+="<line x1='"+px1.toFixed(1)+"' y1='"+py1.toFixed(1)+"' x2='"+px2.toFixed(1)+"' y2='"+py2.toFixed(1)+"' stroke='var(--green)' stroke-width='3' opacity='0.85'/>";
  /* Точка пересечения с осью Oy: (0, b) */
  if(Math.abs(b)<=5){
    var py=O-b*sc;
    h+="<circle cx='"+O+"' cy='"+py.toFixed(1)+"' r='5' fill='var(--blue)'/>";
    if(labelPoints){
      h+="<text x='"+(O+10)+"' y='"+(py-6).toFixed(1)+"' font-size='12' fill='var(--blue)' font-weight='600'>(0; "+fmt(b)+")</text>";
    }
  }
  /* Точка пересечения с осью Ox: (-b/k, 0) если k != 0 */
  if(Math.abs(k)>0.01){
    var x0=-b/k;
    if(Math.abs(x0)<=5){
      var px0=O+x0*sc;
      h+="<circle cx='"+px0.toFixed(1)+"' cy='"+O+"' r='5' fill='var(--red)'/>";
      if(labelPoints){
        h+="<text x='"+(px0+8).toFixed(1)+"' y='"+(O+18)+"' font-size='12' fill='var(--red)' font-weight='600'>("+fmt(x0)+"; 0)</text>";
      }
    }
  }
  h+="</svg>";
  return h;
}

/* ============ ТИПЫ 1-10: задания от простого к сложному ============ */


function twoLines(k1,b1,k2,b2,x,y){
  var S=400, O=200, sc=40;
  var dsvg="<svg width='"+S+"' height='"+S+"' viewBox='0 0 "+S+" "+S+"' xmlns='http://www.w3.org/2000/svg' style='font-family:Golos Text,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  dsvg+="<g stroke='var(--line)' stroke-width='1' opacity='0.5'>";
  for(var i=-5;i<=5;i++){if(i===0)continue;
    dsvg+="<line x1='"+(O+i*sc)+"' y1='0' x2='"+(O+i*sc)+"' y2='"+S+"'/>";
    dsvg+="<line x1='0' y1='"+(O+i*sc)+"' x2='"+S+"' y2='"+(O+i*sc)+"'/>";
  }
  dsvg+="</g>";
  dsvg+="<line x1='0' y1='"+O+"' x2='"+S+"' y2='"+O+"' stroke='var(--ink)' stroke-width='2'/>";
  dsvg+="<line x1='"+O+"' y1='0' x2='"+O+"' y2='"+S+"' stroke='var(--ink)' stroke-width='2'/>";
  /* первая прямая */
  var x1=-5, y1=k1*x1+b1, x2=5, y2=k1*x2+b1;
  dsvg+="<line x1='"+(O+x1*sc)+"' y1='"+(O-y1*sc)+"' x2='"+(O+x2*sc)+"' y2='"+(O-y2*sc)+"' stroke='var(--blue)' stroke-width='3' opacity='0.85'/>";
  /* вторая прямая */
  var y3=k2*x1+b2, y4=k2*x2+b2;
  dsvg+="<line x1='"+(O+x1*sc)+"' y1='"+(O-y3*sc)+"' x2='"+(O+x2*sc)+"' y2='"+(O-y4*sc)+"' stroke='var(--green)' stroke-width='3' opacity='0.85'/>";
  /* точка пересечения */
  if(Math.abs(x)<=5&&Math.abs(y)<=5){
    dsvg+="<circle cx='"+(O+x*sc).toFixed(1)+"' cy='"+(O-y*sc).toFixed(1)+"' r='6' fill='var(--red)'/>";
    dsvg+="<text x='"+((O+x*sc)+10).toFixed(1)+"' y='"+((O-y*sc)-6).toFixed(1)+"' font-size='12' fill='var(--red)' font-weight='600'>("+fmt(x)+"; "+fmt(y)+")</text>";
  }
  dsvg+="</svg>";
  return dsvg;
}
function plainGraph(k,b){
  var S=400, O=200, sc=40;
  var qsvg="<svg width='"+S+"' height='"+S+"' viewBox='0 0 "+S+" "+S+"' xmlns='http://www.w3.org/2000/svg' style='font-family:Golos Text,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  qsvg+="<g stroke='var(--line)' stroke-width='1' opacity='0.5'>";
  for(var i=-5;i<=5;i++){if(i===0)continue;
    qsvg+="<line x1='"+(O+i*sc)+"' y1='0' x2='"+(O+i*sc)+"' y2='"+S+"'/>";
    qsvg+="<line x1='0' y1='"+(O+i*sc)+"' x2='"+S+"' y2='"+(O+i*sc)+"'/>";
  }
  qsvg+="</g>";
  qsvg+="<line x1='0' y1='"+O+"' x2='"+S+"' y2='"+O+"' stroke='var(--ink)' stroke-width='2'/>";
  qsvg+="<line x1='"+O+"' y1='0' x2='"+O+"' y2='"+S+"' stroke='var(--ink)' stroke-width='2'/>";
  for(var j=-5;j<=5;j++){if(j===0)continue;
    qsvg+="<text x='"+(O+j*sc)+"' y='"+(O+14)+"' font-size='11' fill='var(--mute)' text-anchor='middle'>"+j+"</text>";
    qsvg+="<text x='"+(O-12)+"' y='"+(O-j*sc+4)+"' font-size='11' fill='var(--mute)' text-anchor='end'>"+j+"</text>";
  }
  qsvg+="<text x='"+(O-8)+"' y='"+(O+14)+"' font-size='11' fill='var(--mute)'>O</text>";
  qsvg+="<text x='"+(S-8)+"' y='"+(O-8)+"' font-size='13' fill='var(--ink)' font-weight='600'>x</text>";
  qsvg+="<text x='"+(O+8)+"' y='14' font-size='13' fill='var(--ink)' font-weight='600'>y</text>";
  /* прямая */
  var x1=-5, y1=k*x1+b, x2=5, y2=k*x2+b;
  qsvg+="<line x1='"+(O+x1*sc)+"' y1='"+(O-y1*sc)+"' x2='"+(O+x2*sc)+"' y2='"+(O-y2*sc)+"' stroke='var(--blue)' stroke-width='3'/>";
  qsvg+="</svg>";
  return qsvg;
}
function side(){return "";}

/* Тип 1: значение y по x */
function genT1(rng,v){
  var L=[];KS.forEach(function(k){range(-5,5).forEach(function(b){[-4,-3,-2,-1,1,2,3,4].forEach(function(x){L.push([k,b,x]);});});});
  var p=poolPick(1,L,v,rng),k=p[0],b=p[1],x=p[2],y=k*x+b;
  var q="<p>Функция задана формулой <b class='math'>"+fullStr(k,b)+"</b>. Найдите значение y при x = "+fmt(x)+".</p>"+NOTE;
  var det=step("Подставляем x в формулу","y = "+kmul(k,xp(x))+addB(b)+" = "+fmt(k*x)+addB(b)+" = <b>"+fmt(y)+"</b>.");
  det+="<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,true)+"</div>";
  det+="<p>Точка ("+fmt(x)+"; "+fmt(y)+") лежит на прямой.</p><p><b>Ответ:</b> <span class='dz-code'>y = "+fmt(y)+"</span></p>";
  return mkDec({q:q,a:y,sol:fmt(y),hint:"Подставьте x в формулу y = kx + b",detailed:det});
}
/* Тип 2: x по значению y */
function genT2(rng,v){
  var L=[];KS.forEach(function(k){range(-5,5).forEach(function(b){[-4,-3,-2,-1,1,2,3,4].forEach(function(x){L.push([k,b,x]);});});});
  var p=poolPick(2,L,v,rng),k=p[0],b=p[1],x=p[2],y=k*x+b;
  var q="<p>Функция задана формулой <b class='math'>"+fullStr(k,b)+"</b>. При каком значении x значение функции равно "+fmt(y)+"?</p>"+NOTE;
  var det=step("Составляем уравнение",fmt(y)+" = "+rhs(k,b)+".");
  det+=step("Переносим слагаемое без x",kmul(k,"x")+" = "+fmt(y)+(b<0?" + "+fmt(-b):" − "+fmt(b))+" = "+fmt(y-b)+".");
  det+=step("Делим на коэффициент","x = "+fmt(y-b)+" / "+xp(k)+" = <b>"+fmt(x)+"</b>.");
  det+="<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,true)+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>x = "+fmt(x)+"</span></p>";
  return mkDec({q:q,a:x,sol:fmt(x),hint:"Решите уравнение kx + b = y относительно x",detailed:det});
}
/* Тип 3: принадлежность точки */
function genT3(rng,v){
  var L=[];KS.forEach(function(k){range(-4,4).forEach(function(b){[-3,-2,-1,1,2,3].forEach(function(x){[0,1,-1,2,-2].forEach(function(d){L.push([k,b,x,d]);});});});});
  var p=poolPick(3,L,v,rng),k=p[0],b=p[1],x=p[2],d=p[3],yE=k*x+b,y=yE+d,belongs=(d===0);
  var correct=belongs?"Да, проходит":"Нет, не проходит",other=belongs?"Нет, не проходит":"Да, проходит";
  var q="<p>Проходит ли график функции <b class='math'>"+fullStr(k,b)+"</b> через точку A("+fmt(x)+"; "+fmt(y)+")?</p>";
  var det=step("Подставляем x = "+fmt(x),"y = "+kmul(k,xp(x))+addB(b)+" = "+fmt(k*x)+addB(b)+" = "+fmt(yE)+".");
  det+=step("Сравниваем",belongs?"Получили y = "+fmt(yE)+" — совпадает с координатой точки A. <b>График проходит через A.</b>":"Получили y = "+fmt(yE)+", а у точки A координата y = "+fmt(y)+". Не совпадает → <b>график не проходит через A</b>.");
  det+="<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,false)+"</div><p><b>Ответ:</b> <span class='dz-code'>"+correct+"</span></p>";
  return mkMC({q:q,c:correct,opts:[correct,other],sol:correct,hint:"Подставьте x точки в формулу и сравните y",detailed:det});
}
/* Тип 4: найти k */
function genT4(rng,v){
  var K=KS.concat([1.5,-1.5]),L=[];K.forEach(function(k){range(-4,4).forEach(function(b){[-4,-3,-2,-1,1,2,3,4].forEach(function(x){L.push([k,b,x]);});});});
  var p=poolPick(4,L,v,rng),k=p[0],b=p[1],x=p[2],y=k*x+b,bs=(b===0?"":addB(b));
  var q="<p>График функции <span class='math'>y = kx"+bs+"</span> проходит через точку ("+fmt(x)+"; "+fmt(y)+"). Найдите коэффициент k.</p>"+NOTE;
  var det=step("Подставляем координаты точки",fmt(y)+" = k·"+xp(x)+bs+".");
  det+=step("Выражаем k·x","k·"+xp(x)+" = "+fmt(y)+(b===0?"":(b<0?" + "+fmt(-b):" − "+fmt(b)))+" = "+fmt(y-b)+".");
  det+=step("Делим","k = "+fmt(y-b)+" / "+xp(x)+" = <b>"+fmt(k)+"</b>.");
  det+="<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,true)+"</div><p><b>Ответ:</b> <span class='dz-code'>k = "+fmt(k)+"</span></p>";
  return mkDec({q:q,a:k,sol:fmt(k),hint:"Подставьте точку в y = kx + b и решите относительно k",detailed:det});
}
/* Тип 5: найти b */
function genT5(rng,v){
  var L=[];KS.forEach(function(k){range(-5,5).forEach(function(b){[-4,-3,-2,-1,1,2,3,4].forEach(function(x){L.push([k,b,x]);});});});
  var p=poolPick(5,L,v,rng),k=p[0],b=p[1],x=p[2],y=k*x+b;
  var q="<p>График функции <span class='math'>y = "+kStr(k)+"x + b</span> проходит через точку ("+fmt(x)+"; "+fmt(y)+"). Найдите b.</p>"+NOTE;
  var det=step("Подставляем координаты точки",fmt(y)+" = "+kmul(k,xp(x))+" + b.");
  det+=step("Находим b","b = "+fmt(y)+(k*x<0?" + "+fmt(-k*x):" − "+fmt(k*x))+" = <b>"+fmt(b)+"</b>.");
  det+="<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,true)+"</div><p>b — ордината точки пересечения графика с осью Oy.</p><p><b>Ответ:</b> <span class='dz-code'>b = "+fmt(b)+"</span></p>";
  return mkDec({q:q,a:b,sol:fmt(b),hint:"Подставьте точку в y = kx + b и найдите b",detailed:det});
}
/* Тип 6: пересечение с Ox → абсцисса */
function genT6(rng,v){
  var L=[];KS.forEach(function(k){[-4,-3,-2,-1,1,2,3,4].forEach(function(x0){if(Math.abs(k)===0.5&&x0%2!==0)return;L.push([k,x0]);});});
  var p=poolPick(6,L,v,rng),k=p[0],x0=p[1],b=-k*x0;
  var q="<p>График функции <b class='math'>"+fullStr(k,b)+"</b> пересекает ось Ox. Найдите абсциссу (координату x) точки пересечения.</p>"+NOTE;
  var det=step("На оси Ox y = 0","0 = "+rhs(k,b)+".");
  det+=step("Решаем",kmul(k,"x")+" = "+fmt(-b)+". x = "+fmt(-b)+" / "+xp(k)+" = <b>"+fmt(x0)+"</b>.");
  det+=step("Точка","Точка пересечения с осью Ox: ("+fmt(x0)+"; 0).");
  det+="<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,true)+"</div><p>Красная точка — пересечение с Ox, синяя — с Oy.</p><p><b>Ответ:</b> <span class='dz-code'>x = "+fmt(x0)+"</span></p>";
  return mkDec({q:q,a:x0,sol:fmt(x0),hint:"На оси Ox y = 0. Решите 0 = kx + b",detailed:det});
}
/* Тип 7: пересечение с Oy → ордината */
function genT7(rng,v){
  var L=[];KS.forEach(function(k){range(-6,6).forEach(function(b){if(b!==0)L.push([k,b]);});});
  var p=poolPick(7,L,v,rng),k=p[0],b=p[1];
  var q="<p>График функции <b class='math'>"+fullStr(k,b)+"</b> пересекает ось Oy. Найдите ординату (координату y) точки пересечения.</p>"+NOTE;
  var det=step("На оси Oy x = 0","y = "+kmul(k,"0").replace("−0","0")+addB(b)+" = <b>"+fmt(b)+"</b>.");
  det+=step("Точка","Точка пересечения с осью Oy: (0; "+fmt(b)+"). Коэффициент b — всегда ордината этой точки.");
  det+="<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,true)+"</div><p><b>Ответ:</b> <span class='dz-code'>y = "+fmt(b)+"</span></p>";
  return mkDec({q:q,a:b,sol:fmt(b),hint:"На оси Oy x = 0. Тогда y = b",detailed:det});
}
/* Тип 8: пересечение двух прямых → абсцисса */
function genT8(rng,v){
  var K=[1,2,3,-1,-2,-3,0.5,-0.5],L=[];
  K.forEach(function(k1){K.forEach(function(k2){if(k1>=k2)return;range(-4,4).forEach(function(x){range(-4,4).forEach(function(y){
    if((Math.abs(k1)===0.5||Math.abs(k2)===0.5)&&x%2!==0)return;
    var b1=y-k1*x,b2=y-k2*x;if(Math.abs(b1)>8||Math.abs(b2)>8||b1===b2)return;
    if(x===0&&y===0)return;L.push([k1,k2,x,y]);});});});});
  var p=poolPick(8,L,v,rng),k1=p[0],k2=p[1],x=p[2],y=p[3],b1=y-k1*x,b2=y-k2*x;
  if(rng()<0.5){var t=k1;k1=k2;k2=t;t=b1;b1=b2;b2=t;}
  var q="<p>Графики функций <b class='math'>"+fullStr(k1,b1)+"</b> и <b class='math'>"+fullStr(k2,b2)+"</b> пересекаются. Найдите абсциссу (координату x) точки пересечения.</p>"+NOTE;
  var det=step("Приравниваем правые части",rhs(k1,b1)+" = "+rhs(k2,b2)+".");
  det+=step("Переносим слагаемые","("+fmt(k1)+" − "+xp(k2)+")·x = "+fmt(b2)+" − "+xp(b1)+", то есть "+fmt(k1-k2)+"·x = "+fmt(b2-b1)+".");
  det+=step("Находим x","x = "+fmt(b2-b1)+" / "+xp(k1-k2)+" = <b>"+fmt(x)+"</b>.");
  det+=step("Находим y","y = "+kmul(k1,xp(x))+addB(b1)+" = <b>"+fmt(y)+"</b>. Точка пересечения: ("+fmt(x)+"; "+fmt(y)+").");
  det+="<div class='svg-center' style='max-width:420px'>"+twoLines(k1,b1,k2,b2,x,y)+"</div><p>Синяя прямая — "+fullStr(k1,b1)+", зелёная — "+fullStr(k2,b2)+".</p><p><b>Ответ:</b> <span class='dz-code'>x = "+fmt(x)+"</span></p>";
  return mkDec({q:q,a:x,sol:"x = "+fmt(x)+" (точка ("+fmt(x)+"; "+fmt(y)+"))",hint:"Приравняйте k1·x + b1 = k2·x + b2 и решите",detailed:det});
}
/* Тип 9: интерактивное построение графика */
function genT9(rng,v){
  var L=[];KS.forEach(function(k){range(-4,4).forEach(function(b){L.push([k,b]);});});
  var p=poolPick(9,L,v,rng),k=p[0],b=p[1],kS=kStr(k),fullS=fullStr(k,b),graphSvgFn=global.__graphSvgProporcii,q;
  if(graphSvgFn){
    q="<p>Постройте график линейной функции <b>"+fullS+"</b>.</p><p class='task-intro' style='font-size:15px;color:var(--mute)'>Подумайте, через какие две точки проходит график. Зажмите мышку (или палец) на координатной плоскости и проведите прямую.</p>"+graphSvgFn();
  }else q="<p>Постройте график линейной функции <b>"+fullS+"</b>. Какие две точки лежат на графике?</p>";
  var yB=k*2+b;
  var det="<p>Линейная функция <b>"+fullS+"</b> — прямая с угловым коэффициентом <b>k = "+fmt(k)+"</b> и <b>b = "+fmt(b)+"</b>.</p><p>Выберем две точки:</p>";
  det+="<p>• При x = 0: y = "+fmt(b)+" → точка (0; "+fmt(b)+").</p>";
  det+="<p>• При x = 2: y = "+kmul(k,"2")+addB(b)+" = "+fmt(k*2)+addB(b)+" = <b>"+fmt(yB)+"</b> → точка (2; "+fmt(yB)+").</p>";
  det+="<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,true)+"</div><p><b>Ответ:</b> <span class='dz-code'>"+fullS+"</span></p>";
  return {type:"graph",q:q,k:k,b:b,kStr:kS,tol:0.4,atext:fullS,sol:fullS,hint:"При x = 0: y = "+fmt(b)+". При x = 2: y = "+fmt(yB),detailed:det};
}
/* Тип 10: формула по графику */
function genT10(rng,v){
  var L=[];[1,-1,2,-2,0.5,-0.5].forEach(function(k){range(-3,3).forEach(function(b){L.push([k,b]);});});
  var p=poolPick(10,L,v,rng),k=p[0],b=p[1],correct=fullStr(k,b);
  var C=[[-k,b],[k,-b],[k,b+1],[k,b-1],[k+1,b],[k-1,b],[2*k,b],[k/2,b]],pool=[],seen={};seen[correct]=1;
  C.forEach(function(c){if(c[0]===0)return;var f=fullStr(c[0],c[1]);if(!seen[f]){seen[f]=1;pool.push(f);}});
  for(var i=pool.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),t=pool[i];pool[i]=pool[j];pool[j]=t;}
  var opts=[correct].concat(pool.slice(0,3));
  for(var i2=opts.length-1;i2>0;i2--){var j2=Math.floor(rng()*(i2+1)),t2=opts[i2];opts[i2]=opts[j2];opts[j2]=t2;}
  var q="<p>На рисунке изображён график линейной функции. Выберите формулу, которая задаёт эту функцию.</p><div class='svg-center' style='max-width:380px'>"+plainGraph(k,b)+"</div>";
  var yAt2=k*2+b;
  var det=step("Анализ графика","Прямая пересекает ось Oy в точке (0; "+fmt(b)+"). Значит, <b>b = "+fmt(b)+"</b>.");
  det+=step("Вторая точка","При x = 2 значение y = "+fmt(yAt2)+". Подставляем: "+fmt(yAt2)+" = k·2"+addB(b)+".");
  det+=step("Находим k","2k = "+fmt(yAt2-b)+", k = "+fmt(yAt2-b)+" / 2 = <b>"+fmt(k)+"</b>.");
  det+=step("Формула",correct+".")+"<div class='svg-center' style='max-width:420px'>"+linearGraph(k,b,true)+"</div><p><b>Ответ:</b> <span class='dz-code'>"+correct+"</span></p>";
  return mkMC({q:q,c:correct,opts:opts,sol:correct,hint:"b — точка пересечения с Oy; k = (y₂ − y₁)/(x₂ − x₁)",detailed:det});
}

/* ============ ГЕНЕРАЦИЯ ВАРИАНТА ============ */
var ALL_TYPES=[genT1,genT2,genT3,genT4,genT5,genT6,genT7,genT8,genT9,genT10];
function genVariant(rng,variant){return ALL_TYPES.map(function(gen){return gen(rng,variant);});}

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
  var TZ=getTZ();if(!TZ||!TZ.TOPICS)return;
  /* Берём graphSVG из proporcii.js если он уже зарегистрирован */
  if(TZ.graphSvgFn)global.__graphSvgProporcii=TZ.graphSvgFn;
  for(var i=0;i<TZ.TOPICS.length;i++){
    if(TZ.TOPICS[i].id==="linear7")return;
  }
  TZ.TOPICS.push({
    id:"linear7",
    subject:"Математика",
    grade:"7 класс",
    title:"Линейная функция",
    variants:40,
    desc:"Тренажёр по алгебре (7 класс): линейная функция y = kx + b. 10 заданий от простого к сложному: вычисление y по x и обратно, принадлежность точки, нахождение k и b, точки пересечения с осями и двух прямых, построение графика и определение функции по графику. В каждом решении — чертёж координатной плоскости.",
    blocks:[{name:"Линейная функция",gen:genVariant,count:10}]
  });
}
register();
if(typeof module!=="undefined"&&module.exports)module.exports={genVariant:genVariant};
})(typeof window!=="undefined"?window:globalThis);
