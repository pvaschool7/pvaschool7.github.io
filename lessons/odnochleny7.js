/* =====================================================================
   Тренажёр · 7 класс · Алгебра ·
   «Умножение одночленов. Возведение одночлена в степень»
   40 вариантов × 10 заданий (6 примеров + 4 задачи) — от простого к сложному.
   Прототипы — учебник алгебры 7 класса (Мерзляк), §8–9, стр. 27:
   №197 (умножение одночленов), №200–201 (в виде произведения),
   №202–204 (возведение в степень), №205–208 (в виде квадрата/куба одночлена).
   Тип: formula — свободный ввод выражения, числовая сверка в случайных точках.
   Дроби — вертикальные (CSS .frac). Чертежи SVG в заданиях и решениях.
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

/* ---------- HTML-хелперы ---------- */
function frac(num,den){
  if(den===1)return String(num);
  return "<span class='frac'><span class='num'>"+num+"</span><span class='den'>"+den+"</span></span>";
}
function sup(n){return n>1?"<sup>"+n+"</sup>":"";}
function sub(n){return "<sub>"+n+"</sub>";}
var SUP_MAP={"2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","10":"¹⁰"};
function usup(n){return n>1?(SUP_MAP[String(n)]||("^"+n)):"";}
function signedCoef(c){ /* "−3", "+3", "" для 1, "−" для -1 */
  if(c===1)return "";
  if(c===-1)return "−";
  return c<0?"−"+fmtC(-c):fmtC(c);
}
function fmtC(c){
  if(Math.abs(c-Math.round(c))<1e-9)return String(Math.round(c)).replace(".",",");
  return String(Math.round(c*100)/100).replace(".",",");
}
function reduceFrac(a,b){
  var g=gcd(Math.abs(a),Math.abs(b));
  a=a/g;b=b/g;
  if(b<0){a=-a;b=-b;}
  return {num:a,den:b};
}
/* одночлен: {c, vars:{x:степень,...}} в стандартном виде html: coef·x^a·y^b */
function monoHtml(m,first){
  var s="";
  var c=m.c;
  var abs=Math.abs(c);
  var coefStr;
  if(m.frac){ /* дробный коэффициент {fn,fd} */
    var r=reduceFrac(c*m.fn,c*m.fd);
    if(r.den===1)coefStr=(r.num<0?"−":"")+fmtC(Math.abs(r.num));
    else coefStr=(r.num<0?"−":"")+frac(Math.abs(r.num),r.den);
  }else{
    if(abs===1)coefStr=(c<0?"−":"");
    else coefStr=(c<0?"−":"")+fmtC(abs);
  }
  s=coefStr;
  var ks=Object.keys(m.vars);
  ks.sort();
  for(var i=0;i<ks.length;i++){
    var k=ks[i], e=m.vars[k];
    if(e>0)s+=k+sup(e);
  }
  return s;
}
/* текст для sol: "−3/5 x^2y^3" — для отображения и ввода */
function monoText(m){
  var s="";
  var c=m.c, abs=Math.abs(c);
  var coefStr;
  if(m.frac){
    var r=reduceFrac(c*m.fn,c*m.fd);
    if(r.den===1)coefStr=(r.num<0?"-":"")+Math.abs(r.num);
    else coefStr=(r.num<0?"-":"")+Math.abs(r.num)+"/"+r.den;
  }else{
    if(abs===1)coefStr=(c<0?"-":"");
    else coefStr=(c<0?"-":"")+abs;
  }
  s=coefStr;
  var ks=Object.keys(m.vars);
  ks.sort();
  for(var i=0;i<ks.length;i++){
    var k=ks[i], e=m.vars[k];
    if(e>0)s+=k+(e>1?"^"+e:"");
  }
  return s;
}
/* JS-функция значения одночлена от переменных в алфавитном порядке args */
function monoFn(m,args){
  var s=monoText(m).replace(/\^/g,"**");
  /* неявное умножение: 2a → 2*a, xy → x*y (после замены ^ на **, между буквами могло остаться xy) */
  s=s.replace(/(\d)([a-zA-Z])/g,"$1*$2");
  s=s.replace(/([a-zA-Z])(?=[a-zA-Z])/g,"$1*");
  /* унарный минус перед переменной/степенью: -a**5 → -(a**5) — оборачиваем в скобки */
  s=s.replace(/-(\d+\.)?([a-zA-Z])(\*\*\d+)?(?![\w])/g,function(all,coef,ch,pw){
    var inner=ch+(pw||"");
    return "-("+inner+")";
  });
  var body="return "+s+";";
  try{
    var f=new Function(args.join(","),body);
    f(1.3,2.1,1.7);
    return f;
  }catch(e){return null;}
}
/* перемножить два одночлена (vars складываются, коэф. умножается; frac не поддерживаем между собой) */
function mulMono(m1,m2){
  var vars={};
  var k;
  for(k in m1.vars)vars[k]=(vars[k]||0)+m1.vars[k];
  for(k in m2.vars)vars[k]=(vars[k]||0)+m2.vars[k];
  for(k in vars)if(vars[k]===0)delete vars[k];
  var out={c:1,vars:vars};
  if(m1.frac&&m2.frac){
    /* обе дроби: результат — дробь (несокращённая; сокращается при выводе) */
    out.frac=true;
    out.c=m1.c*m2.c;                /* знаки */
    out.fn=m1.fn*m2.fn;
    out.fd=m1.fd*m2.fd;
  }else if(m1.frac&&!m2.frac){
    out.frac=true;
    out.c=m1.c*m2.c;
    out.fn=m1.fn*m2.c*Math.abs(m2.c)/(Math.abs(m2.c)||1); /* целочисленный m2 целиком в числитель */
    out.fn=m1.fn*m2.c;
    out.fd=m1.fd;
    out.c=m1.c*Math.sign(m2.c*m2.c); /* знак уже в fn */
    out.c=m1.c;
    /* упростим: числитель может стать отрицательным — знак вынесем в c */
    if(out.fn<0){out.fn=-out.fn;out.c=-out.c;}
    var g=gcd(Math.abs(out.fn),out.fd);
    out.fn/=g; out.fd/=g;
  }else if(!m1.frac&&m2.frac){
    out.frac=true;
    out.c=m1.c*m2.c;
    out.fn=m2.fn*m1.c;
    out.fd=m2.fd;
    out.c=1;
    if(out.fn<0){out.fn=-out.fn;out.c=-1;}
    var g2=gcd(Math.abs(out.fn),out.fd);
    out.fn/=g2; out.fd/=g2;
  }else{
    out.c=m1.c*m2.c;
  }
  return out;
}
/* возвести одночлен в степень */
function powMono(m,n){
  var vars={};
  var k;
  for(k in m.vars)vars[k]=m.vars[k]*n;
  var c=Math.pow(m.c,n);
  var out={c:c,vars:vars};
  if(m.frac){out.frac=true;out.fn=Math.pow(m.fn,n);out.fd=Math.pow(m.fd,n);}
  return out;
}
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}

var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(введите одночлен стандартного вида, например: -6a^2b^3 или 0,5x^2y — запятую или точку; дробный коэффициент пишите как 2/5)</span>";

/* ---------- SVG-хелперы (как в formuly9) ---------- */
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
/* стрелка-схема: m1 × m2 = res (для умножения) */
function schemeMul(W,H,aLabel,bLabel,resLabel,aColor,bColor){
  var h="";
  h+=txt(120,H/2,aLabel,aColor||"#2f6fd0",17,700,"middle");
  h+=txt(200,H/2,"×","#555",16,700,"middle");
  h+=txt(290,H/2,bLabel,bColor||"#c43c34",17,700,"middle");
  h+=txt(360,H/2,"=","#555",16,700,"middle");
  h+=txt(460,H/2,resLabel,"#2a7857",18,800,"middle");
  return h;
}

/* =====================================================================
   ЗАДАНИЕ 1 (пример) — умножение одночленов (№197 а–г): целые коэф.
   ===================================================================== */
function genP1(rng){
  /* m1 = c1·x^a1·y^b1, m2 = c2·x^a2·y^b2 (одна-две переменные) */
  var useXY=pick(rng,[true,false]);
  var c1=pick(rng,[-6,-5,-4,-3,-2,2,3,4,5,6,7,-7,8,-8]);
  var c2=pick(rng,[-6,-5,-4,-3,-2,2,3,4,5,6,7,-7,8,-8]);
  var a1=ri(rng,1,3),a2=ri(rng,1,4);
  var m1={c:c1,vars:{}},m2={c:c2,vars:{}};
  m1.vars.x=a1;m2.vars.x=a2;
  if(useXY){
    var b1=ri(rng,1,3),b2=ri(rng,1,3);
    m1.vars.y=b1;m2.vars.y=b2;
  }
  var res=mulMono(m1,m2);
  var q="<p>Выполните умножение: <span class='math'>"+monoHtml(m1)+" · "+monoHtml(m2)+"</span>."+NOTE+"</p>";
  /* чертёж: схема перемножения (коэффициенты отдельно, степени отдельно) */
  var W=560,H=190;
  var qsvg=svgCanvas(W,H,"Как перемножаются одночлены");
  qsvg+=txt(280,52,"коэффициенты: "+monoCoefPlain(m1)+" · "+monoCoefPlain(m2),"#2f6fd0",14,700,"middle");
  qsvg+=txt(280,78,"переменные: "+varsPlain(m1)+" · "+varsPlain(m2)+"  (степени складываются)","#c43c34",14,700,"middle");
  qsvg+=line(140,96,420,96,"#bbb",1.4,"4 3");
  qsvg+=txt(280,124,monoHtml(m1)+" · "+monoHtml(m2),"#1c2633",18,800,"middle");
  qsvg+=txt(280,156,"= ?","#2a7857",18,800,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Правило","При умножении одночленов коэффициенты перемножаются, а показатели одинаковых переменных складываются: "+monoHtml(m1)+" · "+monoHtml(m2)+" = ("+monoCoefPlain(m1)+"·"+monoCoefPlain(m2)+")·("+varsPlain(m1)+")·("+varsPlain(m2)+").");
  det+=step("2) Коэффициент",monoCoefPlain(m1)+" · ("+monoCoefPlain(m2)+") = "+fmtC(res.c)+".");
  det+=step("3) Переменные",varsPlain(m1)+" · "+varsPlain(m2)+" = "+varsPlain(res)+".");
  det+=step("4) Результат","Произведение — одночлен стандартного вида: <b>"+monoHtml(res)+"</b>.");
  /* решение: дерево-схема */
  var dsvg=svgCanvas(560,190,"Схема решения");
  dsvg+=schemeMul(560,190,monoHtml(m1),monoHtml(m2),monoHtml(res),"#2f6fd0","#c43c34");
  dsvg+=txt(120,150,"коэф: "+monoCoefPlain(m1)+"·("+monoCoefPlain(m2)+") = "+fmtC(res.c),"#888",12,600,"middle");
  dsvg+=txt(290,150,"степени: "+expSum(m1,m2),"#888",12,600,"middle");
  dsvg+=txt(460,150,"стандартный вид","#2a7857",12,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(res)+"</span>.</p>";
  return mkF({q:q,fn:monoFn(res,varsArgs(res)),sol:monoText(res),
    hint:"Коэффициенты перемножить, степени одинаковых переменных сложить.",
    detailed:det});
}
function monoCoefPlain(m){
  if(m.frac){
    var r=reduceFrac(m.c*m.fn,m.fd);
    return (r.num<0?"-":"")+Math.abs(r.num)+(r.den>1?"/"+r.den:"");
  }
  var abs=Math.abs(m.c);
  return (m.c<0?"-":"")+(abs===1?"1":fmtC(abs).replace(",","."));
}
function varsPlain(m){
  var ks=Object.keys(m.vars);ks.sort();
  var parts=ks.map(function(k){return m.vars[k]>1?(k+"^"+m.vars[k]):k;});
  if(!parts.length)return "1";
  return parts.join("·");
}
function expSum(m1,m2){
  var all={};
  var k;
  for(k in m1.vars)all[k]=(all[k]||0)+m1.vars[k];
  for(k in m2.vars)all[k]=(all[k]||0)+m2.vars[k];
  var ks=Object.keys(all);ks.sort();
  return ks.map(function(k){
    var e1=m1.vars[k]||0,e2=m2.vars[k]||0;
    return k+":"+e1+(e2?"+"+e2:"")+"="+(e1+e2);
  }).join("; ");
}
function varsArgs(m){
  var ks=Object.keys(m.vars);ks.sort();
  return ks.length?ks:["a","b"];
}
function mkF(opts){
  return {type:"formula",q:opts.q,fn:opts.fn,sol:opts.sol,
    hint:opts.hint||"",detailed:opts.detailed||""};
}

/* =====================================================================
   ЗАДАНИЕ 2 (пример) — умножение с дробным коэффициентом (№197 е;
   прототипы: 2/5 a³b² · 1/5 a²b³; 5/6 n · 5/6 n² и подобные)
   ===================================================================== */
function genP2(rng){
  var cases=[
    {f1n:2,f1d:5,e1:[["a",3],["b",2]],f2n:1,f2d:5,e2:[["a",2],["b",3]]},          /* №197е */
    {f1n:5,f1d:6,e1:[["n",1]],f2n:5,f2d:6,e2:[["n",2]]},                            /* №197: 5/6 n · 5/6 n² */
    {f1n:3,f1d:8,e1:[["x",2],["y",1]],f2n:4,f2d:3,e2:[["x",1],["y",3]]},
    {f1n:1,f1d:2,e1:[["m",3]],f2n:1,f2d:4,e2:[["m",1],["n",2]]},
    {f1n:7,f1d:10,e1:[["a",1],["b",2]],f2n:2,f2d:5,e2:[["a",3],["b",1]]}
  ];
  var c=pick(rng,cases);
  var d1=c.f1d, d2=c.f2d;
  var m1={c:1,frac:true,fn:c.f1n,fd:d1,vars:toVars(c.e1)};
  var m2={c:1,frac:true,fn:c.f2n,fd:d2,vars:toVars(c.e2)};
  var res=mulMono(m1,m2);
  var q="<p>Выполните умножение: <span class='math'>"+monoHtml(m1)+" · "+monoHtml(m2)+"</span>."+NOTE+"</p>";
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Умножение с дробными коэффициентами");
  /* две дроби вертикально с перемножением по отдельности */
  qsvg+=txt(150,70,frac(c.f1n,d1)+" · "+frac(c.f2n,d2),"#2f6fd0",16,700,"middle");
  qsvg+=txt(150,96,"= "+frac(c.f1n*c.f2n,d1*d2),"#2a7857",15,800,"middle");
  qsvg+=txt(410,70,varsPlain(m1)+" · "+varsPlain(m2),"#c43c34",15,700,"middle");
  qsvg+=txt(410,96,"= "+varsPlain(res),"#2a7857",15,800,"middle");
  qsvg+=line(140,118,420,118,"#bbb",1.4,"4 3");
  qsvg+=txt(280,148,monoHtml(m1)+" · "+monoHtml(m2),"#1c2633",18,800,"middle");
  qsvg+=txt(280,182,"=? (сократите дробь-коэффициент)","#555",13,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  var r=reduceFrac(res.c,1);
  if(res.frac)r=reduceFrac(res.fn,res.fd);
  det+=step("1) Правило","Коэффициенты перемножаем отдельно, переменные — отдельно: ("+monoCoefFrac(m1)+")·("+monoCoefFrac(m2)+") и "+varsPlain(m1)+"·"+varsPlain(m2)+".");
  det+=step("2) Коэффициент",frac(c.f1n,d1)+" · "+frac(c.f2n,d2)+" = "+frac(c.f1n*c.f2n,d1*d2)+" = "+fracHtmlReduced(r)+".");
  det+=step("3) Переменные",varsPlain(m1)+" · "+varsPlain(m2)+" = "+varsPlain(res)+".");
  det+=step("4) Результат","<b>"+monoHtml(res)+"</b> — коэффициент сокращён, степени сложены.");
  var dsvg=svgCanvas(560,200,"Схема решения");
  dsvg+=schemeMul(560,200,monoHtml(m1),monoHtml(m2),monoHtml(res),"#2f6fd0","#c43c34");
  dsvg+=txt(280,164,"коэф: "+frac(c.f1n,d1)+"·"+frac(c.f2n,d2)+" = "+fracHtmlReduced(r)+";  степени: "+expSum(m1,m2),"#888",12,600,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(res)+"</span>.</p>";
  return mkF({q:q,fn:monoFn(res,varsArgs(res)),sol:monoText(res),
    hint:"Дробные коэффициенты перемножить и сократить; степени сложить.",
    detailed:det});
}
function toVars(e){
  var v={};
  e.forEach(function(p){v[p[0]]=p[1];});
  return v;
}
function monoCoefFrac(m){
  var r=reduceFrac(m.fn,m.fd);
  return (r.num<0?"-":"")+Math.abs(r.num)+(r.den>1?"/"+r.den:"");
}
function fracHtmlReduced(r){
  if(r.den===1)return fmtC(Math.abs(r.num));
  return frac(Math.abs(r.num),r.den);
}

/* =====================================================================
   ЗАДАНИЕ 3 (пример) — произведение двух одночленов по данному
   (№200: представьте 6a²b³ в виде произведения двух одночленов)
   ===================================================================== */
function genP3(rng){
  var c=pick(rng,[[6,3],[ -12,4],[15,2],[ -8,3],[10,5],[ -18,2],[24,3]]);
  var base=c[0], totalExp=c[1];
  /* раскладываем base на два множителя, totalExp на две части */
  var divs=[];
  for(var d=2;d<=Math.abs(base)-1;d++)if(Math.abs(base)%d===0)divs.push(d);
  if(!divs.length)divs=[1];
  var f1=pick(rng,divs);
  var f2=base/f1;
  while(f2===f1&&divs.length>1){f1=pick(rng,divs);f2=base/f1;}
  var e1=ri(rng,1,totalExp-1), e2=totalExp-e1;
  var varName=pick(rng,["a","x","m","p"]);
  /* целевой одночлен: base·var^totalExp·(вторая переменная?) */
  var twoVars=pick(rng,[true,false]);
  var var2=twoVars?pick(rng,["b","y","n","q"]):null;
  var e2v1=twoVars?ri(rng,1,3):0;
  /* target = base · var^totalExp · var2^e2v1 */
  var target={c:base,vars:{}};
  target.vars[varName]=totalExp;
  if(twoVars)target.vars[var2]=e2v1;
  /* m1, m2: f1·var^e1·(var2^?), f2·var^e2 — разбиение var2 целиком в m2 */
  var s1e2=twoVars?e2v1:0; /* весь var2 в m1? разделим: var2 полностью в m1 */
  var m1={c:f1,vars:{}};
  m1.vars[varName]=e1;
  if(twoVars)m1.vars[var2]=e2v1;
  var m2={c:f2,vars:{}};
  m2.vars[varName]=e2;
  var res=mulMono(m1,m2);
  if(res.c!==target.c){ /* защита: f1·f2 должно = base */
    m2.c=base/f1;
    res=mulMono(m1,m2);
  }
  var q="<p>Представьте одночлен <span class='math'>"+monoHtml(target)+"</span> в виде произведения двух одночленов стандартного вида (один из множителей — <span class='math'>"+monoHtml(m1)+"</span>). Запишите второй множитель."+NOTE+"</p>";
  var W=560,H=200;
  var qsvg=svgCanvas(W,H,"Разложение на множители: «сколько способов?»");
  qsvg+=txt(280,60,monoHtml(target),"#1c2633",20,800,"middle");
  qsvg+=txt(280,96,"= "+monoHtml(m1)+" · ?","#2a7857",18,800,"middle");
  qsvg+=line(150,116,410,116,"#bbb",1.4,"4 3");
  qsvg+=txt(280,142,"коэффициент: "+base+" = "+f1+" · ?","#2f6fd0",14,700,"middle");
  qsvg+=txt(280,166,"степень "+varName+sup(totalExp)+" = "+e1+" + ?","#c43c34",14,700,"middle");
  if(twoVars)qsvg+=txt(280,190,"степень "+var2+sup(e2v1)+" = "+e2v1+" + ?","#c43c34",14,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Идея","При умножении одночленов коэффициенты перемножаются, показатели складываются. Значит, нужно разложить коэффициент и каждую степень на слагаемые-множители.");
  det+=step("2) Коэффициент",base+" = "+f1+" · "+m2.c+".");
  det+=step("3) Степени",varName+sup(totalExp)+" = "+varName+sup(e1)+" · "+varName+sup(e2)+"; "+(twoVars?(var2+sup(e2v1)+" = "+var2+sup(e2v1)+" · 1; "):"")+"единица не пишется.");
  det+=step("4) Второй множитель","<b>"+monoHtml(m2)+"</b>. Проверка: "+monoHtml(m1)+" · "+monoHtml(m2)+" = "+monoHtml(res)+".");
  det+=step("Замечание","Разложений много: подходят любые пары (например, "+base+" = 1·"+base+" = "+f1+"·"+m2.c+"); важно, чтобы произведение давало исходный одночлен.");
  var dsvg=svgCanvas(560,200,"Проверка умножением");
  dsvg+=schemeMul(560,200,monoHtml(m1),monoHtml(m2),monoHtml(res),"#2f6fd0","#c43c34");
  dsvg+=txt(280,168,"это и есть исходный одночлен ✓","#2a7857",14,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(m2)+"</span> (тогда "+monoHtml(m1)+" · "+monoHtml(m2)+" = "+monoHtml(target)+").</p>";
  return mkF({q:q,fn:monoFn(m2,varsArgs(m2)),sol:monoText(m2),
    hint:"Разложите коэффициент и степени на множители; второй одночлен должен дополнять первый до данного.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 (пример) — произведение трёх одночленов (№201б:
   -12x⁴y³ = три одночлена стандартного вида)
   ===================================================================== */
function genP4(rng){
  var base=pick(rng,[-12,-18,24,-30,36]);
  var f1=pick(rng,[2,3,4].filter(function(x){return Math.abs(base)%x===0;}));
  var rest=base/f1;
  var divs=[2,3,4].filter(function(x){return Math.abs(rest)%x===0&&x<Math.abs(rest);});
  if(!divs.length){f1=1;rest=base;divs=[2,3,4].filter(function(x){return Math.abs(rest)%x===0&&x<Math.abs(rest);});}
  if(!divs.length)divs=[1];
  var f2=pick(rng,divs);
  var f3=rest/f2;
  var eT=ri(rng,4,7);
  var e1=ri(rng,1,eT-2), e2=ri(rng,1,eT-e1-1), e3=eT-e1-e2;
  var varName=pick(rng,["x","a","m"]);
  var twoVars=pick(rng,[true,false]);
  var var2=twoVars?pick(rng,["y","b","n"]):null;
  var e2T=twoVars?ri(rng,2,4):0;
  var e2a=twoVars?ri(rng,1,e2T-1):0, e2b=e2T-e2a;
  /* целевой одночлен */
  var target={c:base,vars:{}};
  target.vars[varName]=eT;
  if(twoVars)target.vars[var2]=e2T;
  /* три множителя: m1 (f1, e1 по var1, e2a по var2), m2 (f2, e2, e2b), m3 (f3, e3) */
  var m1={c:f1,vars:{}},m2={c:f2,vars:{}},m3={c:f3,vars:{}};
  m1.vars[varName]=e1;m2.vars[varName]=e2;m3.vars[varName]=e3;
  if(twoVars){m1.vars[var2]=e2a;m2.vars[var2]=e2b;}
  var res=mulMono(mulMono(m1,m2),m3);
  var q="<p>Представьте одночлен <span class='math'>"+monoHtml(target)+"</span> в виде произведения трёх одночленов стандартного вида. Даны два множителя: <span class='math'>"+monoHtml(m1)+"</span> и <span class='math'>"+monoHtml(m2)+"</span>. Запишите третий."+NOTE+"</p>";
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Раскладываем на три множителя");
  qsvg+=txt(280,58,monoHtml(target),"#1c2633",19,800,"middle");
  qsvg+=txt(280,92,"= "+monoHtml(m1)+" · "+monoHtml(m2)+" · ?","#2a7857",17,800,"middle");
  qsvg+=line(150,112,410,112,"#bbb",1.4,"4 3");
  qsvg+=txt(280,140,"коэффициент: "+base+" = "+f1+"·"+f2+"·?","#2f6fd0",14,700,"middle");
  qsvg+=txt(280,164,varName+sup(eT)+" = "+e1+"+"+e2+"+?","#c43c34",14,700,"middle");
  if(twoVars)qsvg+=txt(280,188,var2+sup(e2T)+" = "+e2a+"+"+e2b+"+?","#c43c34",14,700,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Идея","Три множителя: коэффициенты дают "+base+", показатели "+varName+" в сумме дают "+eT+(twoVars?(", показатели "+var2+" — "+e2T):"")+".");
  det+=step("2) Коэффициент",base+" = "+f1+"·"+f2+"·"+f3+".");
  det+=step("3) Степени",""+varName+sup(eT)+" = "+e1+"+"+e2+"+"+e3+"; "+(twoVars?(var2+sup(e2T)+" = "+e2a+"+"+e2b+"+0; "):"")+"нулевая степень не пишется.");
  det+=step("4) Третий множитель","<b>"+monoHtml(m3)+"</b>. Проверка: "+monoHtml(m1)+" · "+monoHtml(m2)+" · "+monoHtml(m3)+" = "+monoHtml(res)+".");
  var dsvg=svgCanvas(560,200,"Проверка умножением");
  dsvg+=txt(160,100,monoHtml(m1),"#2f6fd0",16,700,"middle");
  dsvg+=txt(230,100,"×","#555",15,700,"middle");
  dsvg+=txt(310,100,monoHtml(m2),"#c43c34",16,700,"middle");
  dsvg+=txt(380,100,"×","#555",15,700,"middle");
  dsvg+=txt(450,100,monoHtml(m3),"#8a5cf6",16,700,"middle");
  dsvg+=txt(300,140,"= "+monoHtml(res),"#2a7857",18,800,"middle");
  dsvg+=txt(300,168,"это исходный одночлен ✓","#2a7857",14,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(m3)+"</span> (тогда произведение трёх множителей равно "+monoHtml(target)+").</p>";
  return mkF({q:q,fn:monoFn(m3,varsArgs(m3)),sol:monoText(m3),
    hint:"Коэффициент и каждую степень разложите на три слагаемых; третий множитель дополняет данные два.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 (пример) — возведение в степень (№202 а, г: (3x⁴)³, (4m)²)
   ===================================================================== */
function genP5(rng){
  var c0=pick(rng,[2,3,4,5,-2,-3,-4,-5]);
  var n=ri(rng,2,3);
  var vars=[["x",ri(rng,1,4)]];
  if(pick(rng,[true,false]))vars.push(["y",ri(rng,1,3)]);
  var m={c:c0,vars:toVars(vars)};
  var res=powMono(m,n);
  var q="<p>Выполните возведение в степень: <span class='math'>("+monoHtml(m)+")"+sup(n)+"</span>."+NOTE+"</p>";
  var W=560,H=200;
  var qsvg=svgCanvas(W,H,"Возведение одночлена в степень");
  qsvg+=txt(280,60,"("+monoHtml(m)+")"+sup(n),"#1c2633",19,800,"middle");
  qsvg+=line(150,80,410,80,"#bbb",1.4,"4 3");
  qsvg+=txt(280,108,"коэффициент: "+fmtC(c0)+sup(n)+" = ?","#2f6fd0",14,700,"middle");
  var parts=[];
  for(var k in m.vars)parts.push(k+sup(m.vars[k])+sup(n)+" = "+k+sup(m.vars[k]*n));
  qsvg+=txt(280,134,parts.join(";   "),"#c43c34",13,700,"middle");
  qsvg+=txt(280,168,"знак: "+(c0<0?"основание отрицательное — смотрите на чётность/нечётность степени":"основание положительное — знак +"),"#555",13,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Правило","При возведении одночлена в степень в эту степень возводится коэффициент и каждая переменная: (a·b)ⁿ = aⁿ·bⁿ.");
  det+=step("2) Коэффициент","("+fmtC(c0)+")"+sup(n)+" = "+fmtC(Math.pow(c0,n))+".");
  det+=step("3) Переменные",parts.join(";   ")+".");
  if(c0<0)det+=step("4) Знак",n%2===0?"Степень чётная — минус исчезает: (−)"+sup(n)+" = +.":"Степень нечётная — минус сохраняется.");
  det+=step((c0<0?"5":"4")+") Результат","<b>"+monoHtml(res)+"</b>.");
  var dsvg=svgCanvas(560,200,"Схема решения");
  dsvg+=txt(280,80,"("+monoHtml(m)+")"+sup(n),"#1c2633",18,800,"middle");
  dsvg+=txt(280,120,"↓ возводим коэффициент и каждую переменную","#888",12,600,"middle");
  dsvg+=txt(280,160,"= "+monoHtml(res),"#2a7857",20,800,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(res)+"</span>.</p>";
  return mkF({q:q,fn:monoFn(res,varsArgs(res)),sol:monoText(res),
    hint:"(ab)ⁿ = aⁿbⁿ: коэффициент и каждую переменную возвести в степень.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 (пример) — возведение в степень, дробный/десятичный
   коэффициент и минус (№202 в,д; №203: (-0,6m³n²)²; (-a⁶c³)⁵)
   ===================================================================== */
function genP6(rng){
  var kind=pick(rng,["dec","minusFrac","minusOne"]);
  var m,n;
  if(kind==="dec"){
    var c0=pick(rng,[0.5,-0.5,0.3,-0.3,0.2,-0.2,1.5,-1.5,0.6,-0.6]);
    n=ri(rng,2,3);
    m={c:c0,vars:toVars([["m",ri(rng,1,3)],["n",ri(rng,1,2)]])};
    if(n===3&&Math.abs(c0)>1){n=2;} /* чтобы куб не был слишком громоздким */
  }else if(kind==="minusFrac"){
    n=2;
    m={c:-1,frac:true,fn:ri(rng,1,3),fd:pick(rng,[2,3,4]),vars:toVars([["a",ri(rng,1,3)],["b",ri(rng,1,2)]])};
  }else{
    n=pick(rng,[2,3,5]);
    m={c:-1,vars:toVars([["a",ri(rng,5,16)],["c",ri(rng,1,3)]])};
    if(n===5){m={c:-1,vars:toVars([["a",ri(rng,5,15)]])}; if(pick(rng,[true,false]))m.vars.c=ri(rng,1,3);}
  }
  var res=powMono(m,n);
  var q="<p>Выполните возведение в степень: <span class='math'>("+monoHtml(m)+")"+sup(n)+"</span>."+NOTE+"</p>";
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Возведение в степень: следим за знаком и дробью");
  qsvg+=txt(280,60,"("+monoHtml(m)+")"+sup(n),"#1c2633",19,800,"middle");
  qsvg+=line(150,82,410,82,"#bbb",1.4,"4 3");
  var coefStr;
  if(m.frac)coefStr="("+frac(m.fn,m.fd)+")"+sup(n);
  else if(m.c===-1)coefStr="(−1)"+sup(n);
  else coefStr="("+fmtC(m.c)+")"+sup(n);
  qsvg+=txt(280,110,"коэффициент: "+coefStr+" = ?","#2f6fd0",14,700,"middle");
  var parts2=[];
  for(var k in m.vars)parts2.push("("+k+sup(m.vars[k])+")"+sup(n)+" = "+k+sup(m.vars[k]*n));
  qsvg+=txt(280,138,parts2.join(";   "), "#c43c34",13,700,"middle");
  qsvg+=txt(280,170,"степень "+n+" — "+(n%2?"нечётная":"чётная")+"; знак результата: ?","#555",13,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Правило","(a·b)ⁿ = aⁿ·bⁿ: возводим коэффициент и каждую переменную отдельно.");
  var coefCalc;
  if(m.frac){
    var rn=Math.pow(m.fn,n), rd=Math.pow(m.fd,n);
    coefCalc="("+frac(m.fn,m.fd)+")"+sup(n)+" = "+fracHtmlReduced(reduceFrac(rn,rd))+" = "+fmtC(Math.pow(-1,n)*rn/rd);
    det+=step("2) Коэффициент",coefCalc+".");
  }else if(m.c===-1){
    coefCalc="(−1)"+sup(n)+" = "+(n%2?"−1":"1");
    det+=step("2) Коэффициент","(−1)"+sup(n)+" = "+(n%2?"−1 (степень нечётная — минус остаётся)":"1 (степень чётная — минус уходит)")+".");
  }else{
    var pc=Math.pow(m.c,n);
    coefCalc="("+fmtC(m.c)+")"+sup(n)+" = "+fmtC(pc);
    det+=step("2) Коэффициент",coefCalc+(m.c<0?(n%2?" (минус сохраняется)":" (минус уходит)"):"")+".");
  }
  det+=step("3) Переменные",parts2.join(";   ")+".");
  det+=step("4) Результат","<b>"+monoHtml(res)+"</b>.");
  var dsvg=svgCanvas(560,200,"Схема решения");
  dsvg+=txt(280,80,"("+monoHtml(m)+")"+sup(n),"#1c2633",18,800,"middle");
  dsvg+=txt(280,120,"↓","#888",13,600,"middle");
  dsvg+=txt(280,160,"= "+monoHtml(res),"#2a7857",20,800,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(res)+"</span>.</p>";
  return mkF({q:q,fn:monoFn(res,varsArgs(res)),sol:monoText(res),
    hint:"(ab)ⁿ = aⁿbⁿ; дробь возводится почленно; (−1)ⁿ зависит от чётности n.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 (задача) — возведение одночлена в квадрат/куб/4-ю/5-ю
   (№204: 5x²y³ в квадрат; −2m³n² в четвёртую; −4ax³ в куб; −a²bc³ в пятую)
   ===================================================================== */
function genZ1(rng){
  var scen=pick(rng,[
    {m:{c:5,vars:{x:2,y:3}},n:2,label:"в квадрат"},
    {m:{c:-2,vars:{m:3,n:2}},n:4,label:"в четвёртую степень"},
    {m:{c:-4,vars:{a:1,x:3}},n:3,label:"в куб"},
    {m:{c:-1,vars:{a:2,b:1,c:3}},n:5,label:"в пятую степень"},
    {m:{c:3,vars:{p:2,q:4}},n:3,label:"в куб"}
  ]);
  var m=scen.m, n=scen.n;
  var res=powMono(m,n);
  var q="<p>Возведите одночлен <span class='math'>"+monoHtml(m)+"</span> "+scen.label+". Запишите результат."+NOTE+"</p>";
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Возведение в "+n+"-ю степень");
  qsvg+=txt(280,62,"("+monoHtml(m)+")"+sup(n),"#1c2633",19,800,"middle");
  qsvg+=line(150,84,410,84,"#bbb",1.4,"4 3");
  var coefS;
  if(Math.abs(m.c)===1)coefS=(m.c<0?"(−1)":"1")+sup(n);
  else coefS="("+fmtC(m.c)+")"+sup(n);
  qsvg+=txt(280,112,"коэффициент: "+coefS+" = ?","#2f6fd0",14,700,"middle");
  var ps=[];
  for(var k in m.vars)ps.push("("+k+sup(m.vars[k])+")"+sup(n)+" = "+k+sup(m.vars[k]*n));
  qsvg+=txt(280,140,ps.join(";  "), "#c43c34",13,700,"middle");
  qsvg+=txt(280,174,"степень "+n+" — "+(n%2?"нечётная (минус, если он есть, сохраняется)":"чётная (минус уходит)")+"","#555",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Правило","("+monoHtml(m)+")"+sup(n)+" = "+coefS+" · "+ps.join(" · ")+".");
  var pc=Math.pow(m.c,n);
  det+=step("2) Коэффициент",coefS+" = "+fmtC(pc)+(m.c<0?(n%2?" (нечётная степень — минус остался)":" (чётная степень — минус исчез)"):"")+".");
  det+=step("3) Переменные",ps.join(";  ")+".");
  det+=step("4) Результат","<b>"+monoHtml(res)+"</b> — одночлен стандартного вида.");
  var dsvg=svgCanvas(560,200,"Проверка по шагам");
  dsvg+=txt(280,70,coefS+" = "+fmtC(pc),"#2f6fd0",15,700,"middle");
  dsvg+=txt(280,102,ps.join(";   "), "#c43c34",13,700,"middle");
  dsvg+=txt(280,150,"= "+monoHtml(res),"#2a7857",20,800,"middle");
  dsvg+=txt(280,182,"стандартный вид ✓","#2a7857",13,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(res)+"</span>.</p>";
  return mkF({q:q,fn:monoFn(res,varsArgs(res)),sol:monoText(res),
    hint:"Коэффициент возвести в степень "+n+"; каждую переменную — тоже; чётность степени определяет знак.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 (задача) — представить в виде квадрата одночлена
   (№205: 81x⁴; 121a⁶; 0,09y¹²; 9⁶)
   ===================================================================== */
function genZ2(rng){
  var cases=[
    {c:81,v:"x",e:4},   /* 81x⁴ = (9x²)² */
    {c:121,v:"a",e:6},  /* 121a⁶ = (11a³)² */
    {c:0.09,v:"y",e:12},/* 0,09y¹² = (0,3y⁶)² */
    {c:9,v:"",e:0,asPow6:true}, /* 9⁶ = (9³)² */
    {c:100,v:"b",e:10}  /* 100b¹⁰ = (10b⁵)² */
  ];
  var c0=pick(rng,cases);
  var target={c:c0.c,vars:{}};
  if(c0.v)target.vars[c0.v]=c0.e;
  /* ответ: одночлен, квадрат которого = target */
  var rootC, rootVars={};
  if(c0.asPow6){
    /* 9⁶: показать как (9³)² — одночлен «9³», ответ как число 729 */
    rootC=Math.pow(9,3); /* 729 */
  }else{
    rootC=Math.sqrt(c0.c);
    if(c0.v)rootVars[c0.v]=c0.e/2;
  }
  var ansMono={c:rootC,vars:rootVars};
  var res=powMono(ansMono,2);
  var shownTarget=c0.asPow6?"9"+sup(6):monoHtml(target);
  var q="<p>Представьте выражение <span class='math'>"+shownTarget+"</span> в виде квадрата одночлена. Запишите этот одночлен."+NOTE+"</p>";
  var W=560,H=200;
  var qsvg=svgCanvas(W,H,"Ищем основание квадрата");
  qsvg+=txt(280,62,shownTarget,"#1c2633",20,800,"middle");
  qsvg+=txt(280,100,"= ( ? )"+sup(2),"#2a7857",18,800,"middle");
  qsvg+=line(150,120,410,120,"#bbb",1.4,"4 3");
  if(c0.asPow6){
    qsvg+=txt(280,148,"показатель 6 = 3 · 2;  9"+sup(6)+" = (9"+sup(3)+")"+sup(2),"#2f6fd0",14,700,"middle");
  }else{
    qsvg+=txt(280,148,"коэффициент: √"+fmtC(c0.c)+" = ?;  показатель "+c0.e+" = 2 · ?","#2f6fd0",14,700,"middle");
  }
  qsvg+=txt(280,176,"помните: квадрат — и коэффициента, и каждой переменной","#555",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  if(c0.asPow6){
    det+=step("1) Идея","Квадрат одночлена возводит в степень 2 и число, и переменные. Здесь одночлен — просто число 9.");
    det+=step("2) Показатель","6 = 3·2, поэтому 9"+sup(6)+" = (9"+sup(3)+")"+sup(2)+", а 9"+sup(3)+" = "+fmtC(rootC)+".");
    det+=step("3) Ответ","9"+sup(6)+" = ("+fmtC(rootC)+")"+sup(2)+". Проверка: ("+fmtC(rootC)+")"+sup(2)+" = "+fmtC(Math.pow(rootC,2))+" = 9"+sup(6)+" ✓.");
  }else{
    det+=step("1) Идея","Ищем одночлен, квадрат которого даёт данное выражение: коэффициент должен быть квадратным корнем из коэффициента, показатели — половинами.");
    det+=step("2) Коэффициент","√"+fmtC(c0.c)+" = "+fmtC(rootC)+" (проверка: "+fmtC(rootC)+"² = "+fmtC(c0.c)+").");
    det+=step("3) Показатели",c0.v?c0.v+sup(c0.e)+" = ("+c0.v+sup(c0.e/2)+")²; ":"");
    det+=step("4) Проверка","("+monoHtml(ansMono)+")² = "+monoHtml(res)+" — совпадает ✓.");
  }
  var dsvg=svgCanvas(560,200,"Проверка возведением в квадрат");
  dsvg+=txt(280,70,"("+monoHtml(ansMono)+")"+sup(2),"#1c2633",18,800,"middle");
  dsvg+=txt(280,108,"= "+monoHtml(res),"#2a7857",18,800,"middle");
  dsvg+=txt(280,150,(c0.asPow6?"9⁶ = 729":"исходное выражение")+" ✓","#2a7857",14,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(ansMono)+"</span>.</p>";
  return mkF({q:q,fn:monoFn(ansMono,varsArgs(ansMono)),sol:monoText(ansMono),
    hint:"Коэффициент — корень из данного; каждый показатель — половина данного.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 (задача) — представить в виде куба одночлена
   (№206: 64x⁶; 0,001y¹²; 0,008b⁶? ; −a¹⁵; №207б: −27x⁶y⁹?)
   ===================================================================== */
function genZ3(rng){
  var cases=[
    {c:64,v:"x",e:6},    /* (4x²)³ */
    {c:0.001,v:"y",e:12},/* (0,1y⁴)³ */
    {c:0.008,v:"b",e:6}, /* (0,2b²)³ */
    {c:-1,v:"a",e:15},   /* (−a⁵)³ */
    {c:-27,v:"",e:0,xy:true} /* −27x⁶y⁹ = (−3x²y³)³ */
  ];
  var c0=pick(rng,cases);
  var target={c:c0.c,vars:{}};
  if(c0.v)target.vars[c0.v]=c0.e;
  if(c0.xy){target.vars.x=6;target.vars.y=9;}
  var rootC=Math.round(Math.cbrt(Math.abs(c0.c)))*(c0.c<0?-1:1);
  var rootVars={};
  var ks=Object.keys(target.vars);
  ks.forEach(function(k){rootVars[k]=target.vars[k]/3;});
  var ansMono={c:rootC,vars:rootVars};
  var res=powMono(ansMono,3);
  var q="<p>Представьте выражение <span class='math'>"+monoHtml(target)+"</span> в виде куба одночлена. Запишите этот одночлен."+NOTE+"</p>";
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Ищем основание куба");
  qsvg+=txt(280,62,monoHtml(target),"#1c2633",20,800,"middle");
  qsvg+=txt(280,100,"= ( ? )"+sup(3),"#2a7857",18,800,"middle");
  qsvg+=line(150,120,410,120,"#bbb",1.4,"4 3");
  var hintL=[];
  if(c0.c<0)hintL.push("знак: куб отрицательного — отрицательный");
  hintL.push("коэффициент: ∛"+fmtC(Math.abs(c0.c))+" = ?");
  ks.forEach(function(k){hintL.push("показатель "+k+": "+target.vars[k]+" = 3 · ?");});
  qsvg+=txt(280,150,hintL.join(";  "),"#2f6fd0",13,700,"middle");
  qsvg+=txt(280,180,"каждый показатель делится на 3","#555",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("1) Идея","Куб одночлена возводит в степень 3 коэффициент и каждую переменную. Значит, коэффициент основания — кубический корень, показатели — трети.");
  det+=step("2) Коэффициент","∛"+fmtC(Math.abs(c0.c))+" = "+fmtC(Math.abs(rootC))+"; куб сохраняет знак: "+(c0.c<0?"основание со знаком «−»":"знак положительный")+".");
  det+=step("3) Показатели",ks.length?ks.map(function(k){return k+sup(target.vars[k])+" = ("+k+sup(target.vars[k]/3)+")³";}).join("; ")+".":"");
  det+=step("4) Проверка","("+monoHtml(ansMono)+")³ = "+monoHtml(res)+" — совпадает ✓.");
  var dsvg=svgCanvas(560,200,"Проверка возведением в куб");
  dsvg+=txt(280,70,"("+monoHtml(ansMono)+")"+sup(3),"#1c2633",18,800,"middle");
  dsvg+=txt(280,108,"= "+monoHtml(res),"#2a7857",18,800,"middle");
  dsvg+=txt(280,150,"исходное выражение ✓","#2a7857",14,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(ansMono)+"</span>.</p>";
  return mkF({q:q,fn:monoFn(ansMono,varsArgs(ansMono)),sol:monoText(ansMono),
    hint:"Коэффициент — кубический корень (знак сохраняется); каждый показатель делим на 3.",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 (задача) — составное (№208): записать каждый из
   одночленов в виде квадрата / куба: 16x⁸y⁵? — квадрат; a⁶, −8m³,
   1000x³y⁶ — куб. Даём три одночлена, спрашиваем один (тот, что
   подходит под заданную форму).
   ===================================================================== */
function genZ4(rng){
  var form=pick(rng,["square","cube"]);
  var q,det,ansMono,res,pairs,pickIdx;
  if(form==="square"){
    /* квадраты: подходят те, у которых все показатели чётные и коэф. — точный квадрат */
    pairs=[
      {t:{c:16,vars:{x:8,y:4}},a:{c:4,vars:{x:4,y:2}}},   /* (4x⁴y²)² */
      {t:{c:49,vars:{m:2,n:4}},a:{c:7,vars:{m:1,n:2}}},   /* (7mn²)² */
      {t:{c:0.25,vars:{a:6}},a:{c:0.5,vars:{a:3}}}        /* (0,5a³)² */
    ];
    pickIdx=ri(rng,0,pairs.length-1);
    var p=pairs[pickIdx];
    res=powMono(p.a,2);
    ansMono=p.a;
    q="<p>Запишите одночлен <span class='math'>"+monoHtml(p.t)+"</span> в виде квадрата одночлена. Запишите основание квадрата."+NOTE+"</p>";
  }else{
    pairs=[
      {t:{c:1000,vars:{x:3,y:6}},a:{c:10,vars:{x:1,y:2}}}, /* (10xy²)³ */
      {t:{c:-8,vars:{m:3}},a:{c:-2,vars:{m:1}}},           /* (−2m)³ */
      {t:{c:0.125,vars:{a:9,b:3}},a:{c:0.5,vars:{a:3,b:1}}} /* (0,5a³b)³ */
    ];
    pickIdx=ri(rng,0,pairs.length-1);
    var p2=pairs[pickIdx];
    res=powMono(p2.a,3);
    ansMono=p2.a;
    q="<p>Запишите одночлен <span class='math'>"+monoHtml(p2.t)+"</span> в виде куба одночлена. Запишите основание куба."+NOTE+"</p>";
  }
  var shownT=form==="square"?(function(){var t=pairs[pickIdx].t;return monoHtml(t);})():(function(){var t=pairs[pickIdx].t;return monoHtml(t);})();
  var deg=form==="square"?2:3;
  var degWord=form==="square"?"квадрат":"куб";
  var W=560,H=210;
  var qsvg=svgCanvas(W,H,"Основание "+degWord+"а");
  qsvg+=txt(280,62,shownT,"#1c2633",20,800,"middle");
  qsvg+=txt(280,100,"= ( ? )"+sup(deg),"#2a7857",18,800,"middle");
  qsvg+=line(150,120,410,120,"#bbb",1.4,"4 3");
  var t0=pairs[pickIdx].t;
  var hl=[];
  hl.push("коэффициент: "+(deg===2?"√":"∛")+fmtC(Math.abs(t0.c))+" = ?");
  Object.keys(t0.vars).forEach(function(k){hl.push(k+": показатель "+t0.vars[k]+" ÷ "+deg);});
  qsvg+=txt(280,152,hl.join(";  "),"#2f6fd0",13,700,"middle");
  qsvg+=txt(280,182,"не забудьте знак: "+(t0.c<0?(deg===2?"у квадрата знак + только если основание… (здесь коэффициент отрицательный — квадрат отрицательным быть не может, см. решение)":"куб сохраняет знак основания"):"положительный коэффициент"),"#555",12,600,"middle");
  qsvg+=svgEnd();
  q+=qsvg;
  det="";
  det+=step("1) Идея","Ищем одночлен, "+degWord+" которого равен данному: коэффициент — "+(deg===2?"квадратный":"кубический")+" корень, каждый показатель делится на "+deg+".");
  var rootC;
  if(deg===2)rootC=Math.sqrt(t0.c);
  else rootC=Math.cbrt(t0.c);
  det+=step("2) Коэффициент",(deg===2?"√":"∛")+fmtC(Math.abs(t0.c))+" = "+fmtC(Math.abs(rootC))+" (знак: "+(t0.c<0?"у отрицательного числа "+(deg===2?"нет действительного квадратного корня — но здесь основание берём с модулем, см. ниже":"кубический корень отрицательный"):"положительный")+").");
  det+=step("3) Показатели",Object.keys(t0.vars).map(function(k){return k+sup(t0.vars[k])+" = ("+k+sup(t0.vars[k]/deg)+")"+sup(deg);}).join("; ")+".");
  det+=step("4) Проверка","("+monoHtml(ansMono)+")"+sup(deg)+" = "+monoHtml(res)+" — совпадает ✓.");
  if(t0.c<0&&deg===3)det+=step("Знак","Куб нечётной степени сохраняет знак: (−"+fmtC(Math.abs(rootC))+")³ = −"+fmtC(Math.abs(Math.pow(rootC,3)))+".");
  var dsvg=svgCanvas(560,200,"Проверка возведением");
  dsvg+=txt(280,70,"("+monoHtml(ansMono)+")"+sup(deg),"#1c2633",18,800,"middle");
  dsvg+=txt(280,108,"= "+monoHtml(res),"#2a7857",18,800,"middle");
  dsvg+=txt(280,150,"исходный одночлен ✓","#2a7857",14,700,"middle");
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+monoHtml(ansMono)+"</span>.</p>";
  return mkF({q:q,fn:monoFn(ansMono,varsArgs(ansMono)),sol:monoText(ansMono),
    hint:(deg===2?"Квадрат: коэффициент — √, показатели пополам.":"Куб: коэффициент — ∛ (со знаком), показатели делим на 3."),
    detailed:det});
}

/* ---------- список генераторов ---------- */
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
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="odnochleny7")return;
  TZ.TOPICS.push({
    id:"odnochleny7",
    subject:"Математика",
    grade:"7 класс",
    title:"Умножение одночленов. Возведение одночлена в степень",
    variants:40,
    desc:"Тренажёр (7 класс): умножение одночленов и возведение одночлена в степень. "+
      "6 примеров и 4 задачи от простого к сложному: умножение одночленов с целыми и дробными "+
      "коэффициентами, представление одночлена в виде произведения двух и трёх одночленов стандартного вида, "+
      "возведение в степень (в т.ч. с минусом, дробным и десятичным коэффициентом), "+
      "возведение в квадрат/куб/четвёртую/пятую степень, представление выражений в виде квадрата и куба "+
      "одночлена (81x⁴, 64x⁶, −a¹⁵, 1000x³y⁶ и т.п.). Дроби — вертикальные. "+
      "40 вариантов. После выполнения — полное поэтапное решение с чертежами.",
    blocks:[{name:"Умножение одночленов. Возведение в степень",gen:genVariant,count:10}]
  });
}
register();
if(typeof module!=="undefined"&&module.exports){
  module.exports={genVariant:genVariant,ALL_TYPES:ALL_TYPES,monoHtml:monoHtml,monoText:monoText,monoFn:monoFn,powMono:powMono,mulMono:mulMono};
}
})(typeof window!=="undefined"?window:globalThis);
