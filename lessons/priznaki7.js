/* =====================================================================
   Тренажёр · 7 класс · Геометрия · Три признака равенства треугольников
   40 вариантов × 10 заданий. Прототипы взяты из скринов учебника.
   В каждом задании: чертёж условия + подробное решение (доказательство)
   с чертежом. Задания 1–2 — I признак, 3–5 — II признак,
   6–7 — III признак, 8–10 — применение и доказательства.
   ===================================================================== */
(function(global){
"use strict";

/* ---------- утилиты ---------- */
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
function fmt(n){
  if(n===null||!isFinite(n))return "—";
  if(Math.abs(n-Math.round(n))<1e-6)return String(Math.round(n));
  return n.toFixed(2).replace(".",",");
}
function ang(name){return "∠"+name;}
function step(title,html){return "<p><b>"+title+"</b></p><p style='margin-left:14px'>"+html+"</p>";}
function mkDec(opts){
  return {type:"dec",q:opts.q,a:opts.a,sol:opts.sol,unit:opts.unit||"",
    hint:opts.hint||"",detailed:opts.detailed||""};
}
function mkMC(opts){
  return {type:"mc",q:opts.q,c:opts.c,opts:opts.opts,sol:opts.sol,
    hint:opts.hint||"",detailed:opts.detailed||""};
}
var NOTE=" <span style='color:var(--mute,#5d6b7a);font-size:14px'>(ответ — число)</span>";

/* ============ SVG ХЕЛПЕРЫ ============ */
function svgCanvas(W,H,title){
  var h="<svg width='"+W+"' height='"+H+"' viewBox='0 0 "+W+" "+H+"' style='font-family:\"Golos Text\",\"PT Sans\",system-ui,sans-serif;max-width:100%;height:auto;display:block;margin:8px auto'>";
  h+="<rect width='"+W+"' height='"+H+"' fill='#fafafa' rx='10'/>";
  if(title)h+="<text x='"+(W/2)+"' y='22' font-size='14' fill='#555' font-weight='600' text-anchor='middle'>"+title+"</text>";
  return h;
}
function svgEnd(){return "</svg>";}
function markSeg(x1,y1,x2,y2,n,color){
  color=color||"#dc503c";
  var dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy)||1;
  var ux=dx/len,uy=dy/len,px=-uy,py=ux;
  var cx=(x1+x2)/2, cy=(y1+y2)/2;
  var h="";
  for(var i=0;i<n;i++){
    var offset=(i-(n-1)/2)*7;
    var ox=cx+ux*offset, oy=cy+uy*offset;
    h+="<line x1='"+(ox-px*4).toFixed(1)+"' y1='"+(oy-py*4).toFixed(1)+"' x2='"+(ox+px*4).toFixed(1)+"' y2='"+(oy+py*4).toFixed(1)+"' stroke='"+color+"' stroke-width='1.8'/>";
  }
  return h;
}
function rightAngleMark(cornerX,cornerY,dirX,dirY,color){
  color=color||"#666"; var s=13;
  var p1x=cornerX+dirX*s, p1y=cornerY+dirY*s;
  var p2x=p1x+dirY*s, p2y=p1y-dirX*s;
  return "<polyline points='"+p1x+","+p1y+" "+p2x+","+p2y+" "+(cornerX+dirY*s)+","+(cornerY-dirX*s)+"' fill='none' stroke='"+color+"' stroke-width='1.5'/>";
}
function angleArc(vx,vy,p1x,p1y,p2x,p2y,label,color,r){
  color=color||"#888"; r=r||26;
  var a1=Math.atan2(p1y-vy,p1x-vx);
  var a2=Math.atan2(p2y-vy,p2x-vx);
  var diff=a2-a1;
  while(diff<=-Math.PI)diff+=2*Math.PI;
  while(diff>Math.PI)diff-=2*Math.PI;
  var start=a1, end=a1+diff;
  var x1=vx+r*Math.cos(start), y1=vy+r*Math.sin(start);
  var x2=vx+r*Math.cos(end), y2=vy+r*Math.sin(end);
  var sweep=diff>0?1:0;
  var large=Math.abs(diff)>Math.PI?1:0;
  var h="<path d='M "+x1.toFixed(1)+" "+y1.toFixed(1)+" A "+r+" "+r+" 0 "+large+" "+sweep+" "+x2.toFixed(1)+" "+y2.toFixed(1)+"' fill='none' stroke='"+color+"' stroke-width='1.5'/>";
  if(label){
    var mid=(start+end)/2;
    var lx=vx+(r+13)*Math.cos(mid), ly=vy+(r+13)*Math.sin(mid);
    h+="<text x='"+lx.toFixed(1)+"' y='"+(ly+5).toFixed(1)+"' font-size='14' fill='"+color+"' font-weight='700' text-anchor='middle'>"+label+"</text>";
  }
  return h;
}
function labelPt(x,y,text,offset,color){
  color=color||"#1a4d8f";
  offset=offset||{dx:-12,dy:5};
  return "<text x='"+(x+offset.dx)+"' y='"+(y+offset.dy)+"' font-size='17' fill='"+color+"' font-weight='700'>"+text+"</text>";
}
function dotPt(x,y,color){color=color||"#1a4d8f";return "<circle cx='"+x+"' cy='"+y+"' r='3' fill='"+color+"'/>";}
function lineSeg(x1,y1,x2,y2,color,width,dashed){
  color=color||"#2f6fd0"; width=width||2.5;
  var dashAttr=dashed?" stroke-dasharray='6,4'":"";
  return "<line x1='"+x1+"' y1='"+y1+"' x2='"+x2+"' y2='"+y2+"' stroke='"+color+"' stroke-width='"+width+"'"+dashAttr+"/>";
}

/* =====================================================================
   ЗАДАНИЕ 1 — I признак (две стороны и угол между ними)
   Отрезки AC и BD пересекаются в точке O, AO=OC, BO=OD.
   Доказать △AOB=△COD. Найти AB, если CD = X.
   ===================================================================== */
function genP1(rng){
  var CD=ri(rng,6,16);
  var AB=CD;
  /* точки: O в центре, A-С горизонталь, B-D вертикаль (накрест) */
  var Ox=320,Oy=210;
  var Ax=120,Ay=210, Cx=520,Cy=210;
  var Bx=320,By=70,  Dx=320,Dy=350;
  var q="<p>На рисунке отрезки AC и BD пересекаются в точке O, причём AO = OC и BO = OD. Докажите, что "+ang("AOB")+" = "+ang("COD")+" как вертикальные, и что △AOB = △COD. Найдите длину AB, если CD = "+CD+" см.</p>"+NOTE;
  var qsvg=svgCanvas(640,420,"Дано: AO = OC, BO = OD");
  qsvg+=lineSeg(Ax,Ay,Cx,Cy);
  qsvg+=lineSeg(Bx,By,Dx,Dy);
  qsvg+=markSeg(Ax,Ay,Ox,Oy,1,"#c43c34");
  qsvg+=markSeg(Ox,Oy,Cx,Cy,1,"#c43c34");
  qsvg+=markSeg(Bx,By,Ox,Oy,2,"#2a7857");
  qsvg+=markSeg(Ox,Oy,Dx,Dy,2,"#2a7857");
  qsvg+=angleArc(Ox,Oy, Ax,Ay, Bx,By, "1","#dc503c",22);
  qsvg+=angleArc(Ox,Oy, Cx,Cy, Dx,Dy, "2","#dc503c",22);
  qsvg+=dotPt(Ox,Oy);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:5});
  qsvg+=labelPt(Bx,By,"B",{dx:-6,dy:-8});
  qsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:5});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-6,dy:18});
  qsvg+=labelPt(Ox,Oy,"O",{dx:10,dy:-8});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что дано","AO = OC, BO = OD (отметим равные отрезки засечками). Отрезки AC и BD пересекаются в точке O.");
  det+=step("Вертикальные углы",ang("AOB")+" и "+ang("COD")+" — вертикальные (стороны AO, BO продолжаются в OC, OD). Вертикальные углы равны: "+ang("AOB")+" = "+ang("COD")+".");
  det+=step("I признак равенства","В △AOB и △COD: AO = OC (дано), BO = OD (дано), "+ang("AOB")+" = "+ang("COD")+" (вертикальные). То есть две стороны и угол между ними одного треугольника равны двум сторонам и углу между ними другого.");
  det+=step("Вывод","По <b>первому признаку</b> равенства треугольников △AOB = △COD.");
  det+=step("Соответственные стороны","В равных треугольниках соответственные стороны равны. Стороне AB (△AOB) соответствует сторона CD (△COD). Значит, AB = CD = <b>"+AB+" см</b>.");
  var dsvg=svgCanvas(640,420,"Решение: △AOB = △COD (I признак) → AB = CD");
  dsvg+=lineSeg(Ax,Ay,Cx,Cy);
  dsvg+=lineSeg(Bx,By,Dx,Dy);
  dsvg+=markSeg(Ax,Ay,Ox,Oy,1,"#c43c34");
  dsvg+=markSeg(Ox,Oy,Cx,Cy,1,"#c43c34");
  dsvg+=markSeg(Bx,By,Ox,Oy,2,"#2a7857");
  dsvg+=markSeg(Ox,Oy,Dx,Dy,2,"#2a7857");
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Ox+","+Oy+"' fill='rgba(44,99,200,0.10)' stroke='none'/>";
  dsvg+="<polygon points='"+Cx+","+Cy+" "+Dx+","+Dy+" "+Ox+","+Oy+"' fill='rgba(42,120,87,0.10)' stroke='none'/>";
  dsvg+=angleArc(Ox,Oy, Ax,Ay, Bx,By, "","#dc503c",22);
  dsvg+=angleArc(Ox,Oy, Cx,Cy, Dx,Dy, "","#dc503c",22);
  dsvg+="<text x='180' y='150' font-size='14' fill='#2c63c8' font-weight='700'>△AOB</text>";
  dsvg+="<text x='430' y='300' font-size='14' fill='#2a7857' font-weight='700'>△COD</text>";
  dsvg+=dotPt(Ox,Oy);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:5});
  dsvg+=labelPt(Bx,By,"B",{dx:-6,dy:-8});
  dsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:5});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-6,dy:18});
  dsvg+=labelPt(Ox,Oy,"O",{dx:10,dy:-8});
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>AB = "+AB+" см</span></p>";
  return mkDec({q:q,a:AB,sol:"AB = "+AB+" см",unit:"см",
    hint:"Вертикальные углы равны; две стороны и угол между ними → I признак",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 2 — I признак, вычисление угла
   На сторонах угла O отложены OA=OB, OC=OD. Доказать △AOC=△BOD.
   Найти ∠BDO, если ∠ACO = X°.
   ===================================================================== */
function genP2(rng){
  var aco=ri(rng,30,75);
  var bdo=aco;
  var Ox=110,Oy=230;
  var Ax=470,Ay=90, Bx=470,By=370;
  var t=0.45;
  var Cx=Ox+(Ax-Ox)*t, Cy=Oy+(Ay-Oy)*t;
  var Dx=Ox+(Bx-Ox)*t, Dy=Oy+(By-Oy)*t;
  var q="<p>На сторонах угла O отложены равные отрезки OA = OB и OC = OD (точки A, C на одной стороне угла, B, D — на другой). Докажите, что △AOC = △BOD. Найдите "+ang("BDO")+", если "+ang("ACO")+" = "+aco+"°.</p>"+NOTE;
  var qsvg=svgCanvas(640,440,"Дано: OA = OB, OC = OD");
  qsvg+=lineSeg(Ox,Oy,Ax,Ay);
  qsvg+=lineSeg(Ox,Oy,Bx,By);
  qsvg+=lineSeg(Cx,Cy,Dx,Dy,"#888",2,true);
  qsvg+=markSeg(Ox,Oy,Ax,Ay,1,"#c43c34");
  qsvg+=markSeg(Ox,Oy,Bx,By,1,"#c43c34");
  qsvg+=markSeg(Ox,Oy,Cx,Cy,2,"#2a7857");
  qsvg+=markSeg(Ox,Oy,Dx,Dy,2,"#2a7857");
  qsvg+=angleArc(Cx,Cy, Ox,Oy, Ax,Ay, aco+"°","#dc503c",24);
  qsvg+=labelPt(Ox,Oy,"O",{dx:-16,dy:5});
  qsvg+=labelPt(Ax,Ay,"A",{dx:10,dy:-4});
  qsvg+=labelPt(Bx,By,"B",{dx:10,dy:8});
  qsvg+=labelPt(Cx,Cy,"C",{dx:-6,dy:-8});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-6,dy:14});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что дано","OA = OB, OC = OD. Лучи OA и OB образуют угол при вершине O.");
  det+=step("Угол между сторонами",ang("AOC")+" и "+ang("BOD")+" — один и тот же угол при вершине O (его стороны OA, OC и OB, OD). Значит, "+ang("AOC")+" = "+ang("BOD")+".");
  det+=step("I признак","В △AOC и △BOD: OA = OB (дано), OC = OD (дано), "+ang("AOC")+" = "+ang("BOD")+". Две стороны и угол между ними равны → △AOC = △BOD по <b>первому признаку</b>.");
  det+=step("Соответственные углы","В равных треугольниках соответственные углы равны. Углу "+ang("ACO")+" (при вершине C) соответствует "+ang("BDO")+" (при вершине D).");
  det+=step("Ответ",ang("BDO")+" = "+ang("ACO")+" = <b>"+bdo+"°</b>.");
  var dsvg=svgCanvas(640,440,"Решение: △AOC = △BOD (I признак) → ∠BDO = ∠ACO");
  dsvg+=lineSeg(Ox,Oy,Ax,Ay);
  dsvg+=lineSeg(Ox,Oy,Bx,By);
  dsvg+=lineSeg(Cx,Cy,Dx,Dy,"#888",2,true);
  dsvg+=markSeg(Ox,Oy,Ax,Ay,1,"#c43c34");
  dsvg+=markSeg(Ox,Oy,Bx,By,1,"#c43c34");
  dsvg+=markSeg(Ox,Oy,Cx,Cy,2,"#2a7857");
  dsvg+=markSeg(Ox,Oy,Dx,Dy,2,"#2a7857");
  dsvg+="<polygon points='"+Ox+","+Oy+" "+Ax+","+Ay+" "+Cx+","+Cy+"' fill='rgba(44,99,200,0.10)' stroke='none'/>";
  dsvg+="<polygon points='"+Ox+","+Oy+" "+Bx+","+By+" "+Dx+","+Dy+"' fill='rgba(42,120,87,0.10)' stroke='none'/>";
  dsvg+=angleArc(Cx,Cy, Ox,Oy, Ax,Ay, aco+"°","#dc503c",24);
  dsvg+=angleArc(Dx,Dy, Ox,Oy, Bx,By, bdo+"°","#2a7857",24);
  dsvg+=labelPt(Ox,Oy,"O",{dx:-16,dy:5});
  dsvg+=labelPt(Ax,Ay,"A",{dx:10,dy:-4});
  dsvg+=labelPt(Bx,By,"B",{dx:10,dy:8});
  dsvg+=labelPt(Cx,Cy,"C",{dx:-6,dy:-8});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-6,dy:14});
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+bdo+"°</span></p>";
  return mkDec({q:q,a:bdo,sol:bdo+"°",unit:"°",
    hint:"∠AOC = ∠BOD (общий угол); соответственные углы равны",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 3 — II признак (сторона и два прилежащих угла)
   ∠1 = ∠2, ∠3 = ∠4. Доказать △ABC = △CDA. Найти CD, если AB = X.
   (прототип — рис. из учебника)
   ===================================================================== */
function genP3(rng){
  var AB=ri(rng,6,16);
  var CD=AB;
  var Ax=120,Ay=320, Bx=520,By=320, Cx=420,Cy=90, Dx=220,Dy=90;
  var q="<p>На рисунке "+ang("1")+" = "+ang("2")+", "+ang("3")+" = "+ang("4")+". Докажите, что △ABC = △CDA. Найдите CD, если AB = "+AB+" см.</p>"+NOTE;
  var qsvg=svgCanvas(640,400,"Дано: ∠1 = ∠2, ∠3 = ∠4");
  qsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+"' fill='none' stroke='#2f6fd0' stroke-width='2.5'/>";
  qsvg+="<polygon points='"+Cx+","+Cy+" "+Dx+","+Dy+" "+Ax+","+Ay+"' fill='none' stroke='#2a7857' stroke-width='2.5'/>";
  qsvg+=lineSeg(Cx,Cy,Ax,Ay,"#888",2.5);
  qsvg+=angleArc(Ax,Ay, Bx,By, Cx,Cy, "1","#dc503c",24);
  qsvg+=angleArc(Cx,Cy, Dx,Dy, Ax,Ay, "2","#dc503c",24);
  qsvg+=angleArc(Cx,Cy, Ax,Ay, Bx,By, "3","#2a7857",22);
  qsvg+=angleArc(Ax,Ay, Cx,Cy, Dx,Dy, "4","#2a7857",22);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:18});
  qsvg+=labelPt(Bx,By,"B",{dx:10,dy:18});
  qsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:-6});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-16,dy:-6});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что дано",ang("1")+" = "+ang("2")+" (это углы "+ang("BAC")+" и "+ang("DCA")+"), "+ang("3")+" = "+ang("4")+" (это углы "+ang("BCA")+" и "+ang("DAC")+").");
  det+=step("Общая сторона","У треугольников ABC и CDA есть общая сторона AC.");
  det+=step("II признак","В △ABC и △CDA: AC — общая, "+ang("BAC")+" = "+ang("DCA")+" (дано), "+ang("BCA")+" = "+ang("DAC")+" (дано). Сторона и два прилежащих к ней угла равны → △ABC = △CDA по <b>второму признаку</b>.");
  det+=step("Соответственные стороны","В равных треугольниках соответственные стороны равны. Стороне AB (△ABC) соответствует сторона CD (△CDA).");
  det+=step("Ответ","CD = AB = <b>"+CD+" см</b>.");
  var dsvg=svgCanvas(640,400,"Решение: △ABC = △CDA (II признак) → CD = AB");
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2.5'/>";
  dsvg+="<polygon points='"+Cx+","+Cy+" "+Dx+","+Dy+" "+Ax+","+Ay+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2.5'/>";
  dsvg+=lineSeg(Cx,Cy,Ax,Ay,"#888",2.5);
  dsvg+=markSeg(Ax,Ay,Bx,By,1,"#c43c34");
  dsvg+=markSeg(Cx,Cy,Dx,Dy,1,"#c43c34");
  dsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:18});
  dsvg+=labelPt(Bx,By,"B",{dx:10,dy:18});
  dsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:-6});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-16,dy:-6});
  dsvg+="<text x='260' y='345' font-size='14' fill='#c43c34' font-weight='700'>AB = "+AB+"</text>";
  dsvg+="<text x='300' y='80' font-size='14' fill='#c43c34' font-weight='700'>CD = "+CD+"</text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>CD = "+CD+" см</span></p>";
  return mkDec({q:q,a:CD,sol:"CD = "+CD+" см",unit:"см",
    hint:"AC — общая сторона; сторона и два прилежащих угла → II признак",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 4 — II признак (прототип: O — середина AB, ∠OAD=∠OBC)
   Отрезки AB и CD пересекаются в середине O отрезка AB; ∠OAD = ∠OBC.
   Доказать △CBO = △DAO. Найти BC и CO, если AD = X, CD = Y.
   ===================================================================== */
function genP4(rng){
  var AD=ri(rng,6,14);
  var CD=ri(rng,10,20);
  while(CD<=AD){CD=AD+ri(rng,4,10);}
  var BC=AD;
  var CO=Math.round(CD/2*10)/10;
  /* чтобы CO было целым или .5 */
  if(CD%2!==0){CD=CD+1;}
  CO=CD/2;
  var Ax=120,Ay=210, Bx=520,By=210;
  var Ox=320,Oy=210;
  var Cx=440,Cy=360, Dx=200,Dy=60;
  var q="<p>Отрезки AB и CD пересекаются в середине O отрезка AB, причём "+ang("OAD")+" = "+ang("OBC")+". Докажите, что △CBO = △DAO. Найдите BC и CO, если AD = "+AD+" см и CD = "+CD+" см.</p>"+NOTE;
  var qsvg=svgCanvas(640,420,"Дано: O — середина AB, ∠OAD = ∠OBC");
  qsvg+=lineSeg(Ax,Ay,Bx,By);
  qsvg+=lineSeg(Cx,Cy,Dx,Dy);
  qsvg+=markSeg(Ax,Ay,Ox,Oy,1,"#c43c34");
  qsvg+=markSeg(Ox,Oy,Bx,By,1,"#c43c34");
  qsvg+=angleArc(Ax,Ay, Ox,Oy, Dx,Dy, ang("OAD").slice(1),"#dc503c",26);
  qsvg+=angleArc(Bx,By, Ox,Oy, Cx,Cy, ang("OBC").slice(1),"#dc503c",26);
  qsvg+=dotPt(Ox,Oy);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:5});
  qsvg+=labelPt(Bx,By,"B",{dx:10,dy:5});
  qsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:14});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-18,dy:-6});
  qsvg+=labelPt(Ox,Oy,"O",{dx:8,dy:-8});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что дано","O — середина AB, поэтому AO = OB. По условию "+ang("OAD")+" = "+ang("OBC")+".");
  det+=step("Вертикальные углы","Отрезки AB и CD пересекаются в точке O, значит "+ang("AOD")+" = "+ang("BOC")+" как вертикальные. (Это углы при вершине O в △DAO и △CBO.)");
  det+=step("II признак","В △CBO и △DAO: BO = AO (O — середина AB), "+ang("OBC")+" = "+ang("OAD")+" (дано), "+ang("BOC")+" = "+ang("AOD")+" (вертикальные). Сторона и два прилежащих к ней угла равны → △CBO = △DAO по <b>второму признаку</b>.");
  det+=step("Соответствие вершин","Из равенства △CBO = △DAO: C ↔ D, B ↔ A, O ↔ O.");
  det+=step("Находим BC","Стороне BC (△CBO) соответствует сторона DA (△DAO). Поэтому BC = AD = <b>"+BC+" см</b>.");
  det+=step("Находим CO","Стороне CO (△CBO) соответствует сторона DO (△DAO), значит CO = DO. Так как O лежит на CD, то CO + DO = CD, то есть ·CO = CD и CO = CD/2 = "+CD+"/2 = <b>"+CO+" см</b>.");
  var dsvg=svgCanvas(640,420,"Решение: △CBO = △DAO (II признак)");
  dsvg+=lineSeg(Ax,Ay,Bx,By);
  dsvg+=lineSeg(Cx,Cy,Dx,Dy);
  dsvg+="<polygon points='"+Cx+","+Cy+" "+Bx+","+By+" "+Ox+","+Oy+"' fill='rgba(42,120,87,0.10)' stroke='none'/>";
  dsvg+="<polygon points='"+Dx+","+Dy+" "+Ax+","+Ay+" "+Ox+","+Oy+"' fill='rgba(44,99,200,0.10)' stroke='none'/>";
  dsvg+=markSeg(Ax,Ay,Ox,Oy,1,"#c43c34");
  dsvg+=markSeg(Ox,Oy,Bx,By,1,"#c43c34");
  dsvg+=markSeg(Cx,Cy,Ox,Oy,2,"#2a7857");
  dsvg+=markSeg(Ox,Oy,Dx,Dy,2,"#2a7857");
  dsvg+=dotPt(Ox,Oy);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:5});
  dsvg+=labelPt(Bx,By,"B",{dx:10,dy:5});
  dsvg+=labelPt(Cx,Cy,"C",{dx:12,dy:14});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-18,dy:-6});
  dsvg+=labelPt(Ox,Oy,"O",{dx:8,dy:-8});
  dsvg+="<text x='450' y='300' font-size='14' fill='#2a7857' font-weight='700'>BC = "+BC+"</text>";
  dsvg+="<text x='360' y='300' font-size='14' fill='#2a7857' font-weight='700'>CO = "+CO+"</text>";
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>BC = "+BC+" см, CO = "+CO+" см</span></p>";
  return mkDec({q:q,a:CO,sol:"BC = "+BC+" см, CO = "+CO+" см",unit:"см",
    hint:"AO=OB; вертикальные углы; соответственные стороны; CO=DO → CO=CD/2",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 5 — II признак, вычисление угла
   ∠1=∠2, ∠3=∠4 (AC общая). Найти ∠ADC, если ∠ABC = X°.
   ===================================================================== */
function genP5(rng){
  var abc=ri(rng,40,120);
  var adc=abc;
  var Ax=120,Ay=330, Bx=520,By=330, Cx=420,Cy=90, Dx=220,Dy=90;
  var q="<p>На рисунке "+ang("1")+" = "+ang("2")+", "+ang("3")+" = "+ang("4")+" (диагональ AC общая). Найдите "+ang("ADC")+", если "+ang("ABC")+" = "+abc+"°.</p>"+NOTE;
  var qsvg=svgCanvas(640,400,"Дано: ∠1 = ∠2, ∠3 = ∠4");
  qsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+"' fill='none' stroke='#2f6fd0' stroke-width='2.5'/>";
  qsvg+="<polygon points='"+Cx+","+Cy+" "+Dx+","+Dy+" "+Ax+","+Ay+"' fill='none' stroke='#2a7857' stroke-width='2.5'/>";
  qsvg+=lineSeg(Cx,Cy,Ax,Ay,"#888",2.5);
  qsvg+=angleArc(Ax,Ay, Bx,By, Cx,Cy, "1","#dc503c",24);
  qsvg+=angleArc(Cx,Cy, Dx,Dy, Ax,Ay, "2","#dc503c",24);
  qsvg+=angleArc(Cx,Cy, Ax,Ay, Bx,By, "3","#2a7857",22);
  qsvg+=angleArc(Ax,Ay, Cx,Cy, Dx,Dy, "4","#2a7857",22);
  qsvg+=angleArc(Bx,By, Ax,Ay, Cx,Cy, abc+"°","#1a4d8f",28);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:18});
  qsvg+=labelPt(Bx,By,"B",{dx:10,dy:18});
  qsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:-6});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-16,dy:-6});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что дано",ang("1")+" = "+ang("2")+" (углы "+ang("BAC")+" и "+ang("DCA")+"), "+ang("3")+" = "+ang("4")+" (углы "+ang("BCA")+" и "+ang("DAC")+").");
  det+=step("II признак","В △ABC и △CDA: AC — общая, "+ang("BAC")+" = "+ang("DCA")+", "+ang("BCA")+" = "+ang("DAC")+". По <b>второму признаку</b> △ABC = △CDA.");
  det+=step("Соответственные углы","В равных треугольниках соответственные углы равны. Углу "+ang("ABC")+" (при вершине B) соответствует "+ang("CDA")+" (при вершине D).");
  det+=step("Ответ",ang("ADC")+" = "+ang("ABC")+" = <b>"+adc+"°</b>.");
  var dsvg=svgCanvas(640,400,"Решение: △ABC = △CDA → ∠ADC = ∠ABC");
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2.5'/>";
  dsvg+="<polygon points='"+Cx+","+Cy+" "+Dx+","+Dy+" "+Ax+","+Ay+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2.5'/>";
  dsvg+=lineSeg(Cx,Cy,Ax,Ay,"#888",2.5);
  dsvg+=angleArc(Bx,By, Ax,Ay, Cx,Cy, abc+"°","#1a4d8f",28);
  dsvg+=angleArc(Dx,Dy, Cx,Cy, Ax,Ay, adc+"°","#1a4d8f",28);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:18});
  dsvg+=labelPt(Bx,By,"B",{dx:10,dy:18});
  dsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:-6});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-16,dy:-6});
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+adc+"°</span></p>";
  return mkDec({q:q,a:adc,sol:adc+"°",unit:"°",
    hint:"AC — общая; сторона и два прилежащих угла → II признак; ∠ADC = ∠ABC",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 6 — III признак (три стороны)
   В четырёхугольнике ABCD: AB = AD, CB = CD. Доказать △ABC = △ADC.
   Найти ∠ABC, если ∠ADC = X°. (прототип — рис. 81)
   ===================================================================== */
function genP6(rng){
  var adc=ri(rng,50,120);
  var abc=adc;
  var Ax=320,Ay=80, Bx=120,By=340, Cx=320,Cy=240, Dx=520,Dy=340;
  var q="<p>В четырёхугольнике ABCD AB = AD и CB = CD. Докажите, что △ABC = △ADC. Найдите "+ang("ABC")+", если "+ang("ADC")+" = "+adc+"°.</p>"+NOTE;
  var qsvg=svgCanvas(640,420,"Дано: AB = AD, CB = CD");
  qsvg+=lineSeg(Ax,Ay,Bx,By);
  qsvg+=lineSeg(Ax,Ay,Dx,Dy);
  qsvg+=lineSeg(Bx,By,Cx,Cy);
  qsvg+=lineSeg(Cx,Cy,Dx,Dy);
  qsvg+=lineSeg(Ax,Ay,Cx,Cy,"#888",2,true);
  qsvg+=markSeg(Ax,Ay,Bx,By,1,"#c43c34");
  qsvg+=markSeg(Ax,Ay,Dx,Dy,1,"#c43c34");
  qsvg+=markSeg(Bx,By,Cx,Cy,2,"#2a7857");
  qsvg+=markSeg(Cx,Cy,Dx,Dy,2,"#2a7857");
  qsvg+=angleArc(Dx,Dy, Cx,Cy, Ax,Ay, adc+"°","#1a4d8f",26);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-6,dy:-10});
  qsvg+=labelPt(Bx,By,"B",{dx:-16,dy:8});
  qsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:-6});
  qsvg+=labelPt(Dx,Dy,"D",{dx:10,dy:8});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что дано","AB = AD и CB = CD. Треугольники ABC и ADC имеют общую сторону AC.");
  det+=step("III признак","В △ABC и △ADC: AC — общая, AB = AD (дано), BC = DC (дано). Три стороны одного треугольника равны трём сторонам другого → △ABC = △ADC по <b>третьему признаку</b>.");
  det+=step("Соответственные углы","В равных треугольниках соответственные углы равны. Углу "+ang("ADC")+" (при вершине D) соответствует "+ang("ABC")+" (при вершине B).");
  det+=step("Ответ",ang("ABC")+" = "+ang("ADC")+" = <b>"+abc+"°</b>.");
  var dsvg=svgCanvas(640,420,"Решение: △ABC = △ADC (III признак) → ∠ABC = ∠ADC");
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2.5'/>";
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Dx+","+Dy+" "+Cx+","+Cy+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2.5'/>";
  dsvg+=lineSeg(Ax,Ay,Cx,Cy,"#888",2,true);
  dsvg+=markSeg(Ax,Ay,Bx,By,1,"#c43c34");
  dsvg+=markSeg(Ax,Ay,Dx,Dy,1,"#c43c34");
  dsvg+=markSeg(Bx,By,Cx,Cy,2,"#2a7857");
  dsvg+=markSeg(Cx,Cy,Dx,Dy,2,"#2a7857");
  dsvg+=angleArc(Dx,Dy, Cx,Cy, Ax,Ay, adc+"°","#1a4d8f",26);
  dsvg+=angleArc(Bx,By, Ax,Ay, Cx,Cy, abc+"°","#1a4d8f",26);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-6,dy:-10});
  dsvg+=labelPt(Bx,By,"B",{dx:-16,dy:8});
  dsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:-6});
  dsvg+=labelPt(Dx,Dy,"D",{dx:10,dy:8});
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>"+abc+"°</span></p>";
  return mkDec({q:q,a:abc,sol:abc+"°",unit:"°",
    hint:"AC — общая; три стороны равны → III признак; ∠ABC = ∠ADC",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 7 — III признак, вычисление стороны
   △ABC = △KMN по трём сторонам. Известны стороны. Найти периметр
   или сторону.
   ===================================================================== */
function genP7(rng){
  var AB=ri(rng,5,12), BC=ri(rng,5,12), AC=ri(rng,5,12);
  var P=AB+BC+AC;
  var MN=BC;
  var q="<p>Треугольники ABC и KMN равны по трём сторонам: AB = KM = "+AB+" см, BC = MN = "+BC+" см, AC = KN = "+AC+" см. Найдите периметр треугольника KMN.</p>"+NOTE;
  var qsvg=svgCanvas(640,300,"Дано: △ABC = △KMN (по трём сторонам)");
  var Ax1=90,Ay1=240, Bx1=300,By1=240, Cx1=195,Cy1=80;
  qsvg+="<polygon points='"+Ax1+","+Ay1+" "+Bx1+","+By1+" "+Cx1+","+Cy1+"' fill='none' stroke='#2f6fd0' stroke-width='2.5'/>";
  qsvg+=markSeg(Ax1,Ay1,Bx1,By1,1,"#c43c34");
  qsvg+=markSeg(Bx1,By1,Cx1,Cy1,2,"#2a7857");
  qsvg+=markSeg(Cx1,Cy1,Ax1,Ay1,3,"#9b59b6");
  qsvg+=labelPt(Ax1,Ay1,"A",{dx:-16,dy:8});
  qsvg+=labelPt(Bx1,By1,"B",{dx:10,dy:8});
  qsvg+=labelPt(Cx1,Cy1,"C",{dx:-6,dy:-10});
  var Kx2=360,Ky2=240, Mx2=570,My2=240, Nx2=465,Ny2=80;
  qsvg+="<polygon points='"+Kx2+","+Ky2+" "+Mx2+","+My2+" "+Nx2+","+Ny2+"' fill='none' stroke='#2a7857' stroke-width='2.5'/>";
  qsvg+=markSeg(Kx2,Ky2,Mx2,My2,1,"#c43c34");
  qsvg+=markSeg(Mx2,My2,Nx2,Ny2,2,"#2a7857");
  qsvg+=markSeg(Nx2,Ny2,Kx2,Ky2,3,"#9b59b6");
  qsvg+=labelPt(Kx2,Ky2,"K",{dx:-16,dy:8});
  qsvg+=labelPt(Mx2,My2,"M",{dx:10,dy:8});
  qsvg+=labelPt(Nx2,Ny2,"N",{dx:-6,dy:-10});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что дано","△ABC = △KMN по трём сторонам, причём AB = KM = "+AB+" см, BC = MN = "+BC+" см, AC = KN = "+AC+" см.");
  det+=step("Периметр","Периметр треугольника — сумма длин всех его сторон: P = KM + MN + KN.");
  det+=step("Вычисление","P(KMN) = "+AB+" + "+BC+" + "+AC+" = <b>"+P+" см</b>. (Так как треугольники равны, их периметры равны: P(KMN) = P(ABC) = "+P+" см.)");
  var dsvg=svgCanvas(640,300,"Решение");
  dsvg+="<polygon points='"+Ax1+","+Ay1+" "+Bx1+","+By1+" "+Cx1+","+Cy1+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2.5'/>";
  dsvg+=markSeg(Ax1,Ay1,Bx1,By1,1,"#c43c34");
  dsvg+=markSeg(Bx1,By1,Cx1,Cy1,2,"#2a7857");
  dsvg+=markSeg(Cx1,Cy1,Ax1,Ay1,3,"#9b59b6");
  dsvg+="<text x='150' y='330' font-size='14' fill='#c43c34' font-weight='700'>AB = KM = "+AB+"</text>";
  dsvg+="<text x='290' y='230' font-size='14' fill='#2a7857' font-weight='700'>BC = MN = "+BC+"</text>";
  dsvg+="<text x='40' y='220' font-size='14' fill='#9b59b6' font-weight='700'>AC = KN = "+AC+"</text>";
  dsvg+="<text x='200' y='270' font-size='15' fill='#1a4d8f' font-weight='700'>P = "+P+" см</text>";
  dsvg+=labelPt(Ax1,Ay1,"A",{dx:-16,dy:8});
  dsvg+=labelPt(Bx1,By1,"B",{dx:10,dy:8});
  dsvg+=labelPt(Cx1,Cy1,"C",{dx:-6,dy:-10});
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>P(KMN) = "+P+" см</span></p>";
  return mkDec({q:q,a:P,sol:"P(KMN) = "+P+" см",unit:"см",
    hint:"P = KM + MN + KN; равные треугольники имеют равные периметры",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 8 — Биссектрисы (прототип — рис. 3)
   В △ABC и △A₁B₁C₁: AD и A₁D₁ — биссектрисы, AB = A₁B₁,
   BD = B₁D₁, AD = A₁D₁. Доказать △ABC = △A₁B₁C₁.
   ===================================================================== */
function genP8(rng){
  var q="<p>В треугольниках ABC и A₁B₁C₁ отрезки AD и A₁D₁ — биссектрисы (D ∈ BC, D₁ ∈ B₁C₁). Известно, что AB = A₁B₁, BD = B₁D₁, AD = A₁D₁. Докажите, что △ABC = △A₁B₁C₁.</p>";
  /* левый треугольник */
  var Ax=130,Ay=300, Bx=70,By=120, Cx=300,Cy=120;
  var Dx=185, Dy=120;
  var qsvg=svgCanvas(640,380,"Дано: AD и A₁D₁ — биссектрисы, AB=A₁B₁, BD=B₁D₁, AD=A₁D₁");
  qsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+"' fill='none' stroke='#2f6fd0' stroke-width='2.5'/>";
  qsvg+=lineSeg(Ax,Ay,Dx,Dy,"#dc503c",2.5);
  qsvg+=angleArc(Ax,Ay, Bx,By, Dx,Dy, "","#dc503c",20);
  qsvg+=angleArc(Ax,Ay, Dx,Dy, Cx,Cy, "","#dc503c",20);
  qsvg+=markSeg(Ax,Ay,Bx,By,1,"#c43c34");
  qsvg+=markSeg(Bx,By,Dx,Dy,2,"#2a7857");
  qsvg+=markSeg(Ax,Ay,Dx,Dy,3,"#9b59b6");
  qsvg+=dotPt(Dx,Dy);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-10,dy:14});
  qsvg+=labelPt(Bx,By,"B",{dx:-14,dy:-6});
  qsvg+=labelPt(Cx,Cy,"C",{dx:8,dy:-6});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-4,dy:-8});
  /* правый треугольник */
  var off=320;
  qsvg+="<polygon points='"+(Ax+off)+","+Ay+" "+(Bx+off)+","+By+" "+(Cx+off)+","+Cy+"' fill='none' stroke='#2a7857' stroke-width='2.5'/>";
  qsvg+=lineSeg(Ax+off,Ay,Dx+off,Dy,"#dc503c",2.5);
  qsvg+=angleArc(Ax+off,Ay, Bx+off,By, Dx+off,Dy, "","#dc503c",20);
  qsvg+=angleArc(Ax+off,Ay, Dx+off,Dy, Cx+off,Cy, "","#dc503c",20);
  qsvg+=markSeg(Ax+off,Ay,Bx+off,By,1,"#c43c34");
  qsvg+=markSeg(Bx+off,By,Dx+off,Dy,2,"#2a7857");
  qsvg+=markSeg(Ax+off,Ay,Dx+off,Dy,3,"#9b59b6");
  qsvg+=dotPt(Dx+off,Dy);
  qsvg+=labelPt(Ax+off,Ay,"A₁",{dx:-10,dy:14});
  qsvg+=labelPt(Bx+off,By,"B₁",{dx:-14,dy:-6});
  qsvg+=labelPt(Cx+off,Cy,"C₁",{dx:8,dy:-6});
  qsvg+=labelPt(Dx+off,Dy,"D₁",{dx:-4,dy:-8});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Рассмотрим △ABD и △A₁B₁D₁","В них: AB = A₁B₁ (дано), BD = B₁D₁ (дано), AD = A₁D₁ (дано). Три стороны равны → △ABD = △A₁B₁D₁ по <b>третьему признаку</b>.");
  det+=step("Следствие 1","Из равенства △ABD = △A₁B₁D₁: соответственные углы равны, в частности "+ang("ABD")+" = "+ang("A₁B₁D₁")+" (углы при вершине B и B₁) и "+ang("BAD")+" = "+ang("B₁A₁D₁")+" (углы при вершине A и A₁).");
  det+=step("Используем биссектрисы","AD — биссектриса "+ang("BAC")+", поэтому "+ang("BAC")+" = 2·"+ang("BAD")+". Аналогично A₁D₁ — биссектриса, "+ang("B₁A₁C₁")+" = 2·"+ang("B₁A₁D₁")+". Так как "+ang("BAD")+" = "+ang("B₁A₁D₁")+", то и "+ang("BAC")+" = "+ang("B₁A₁C₁")+".");
  det+=step("II признак для △ABC и △A₁B₁C₁","В △ABC и △A₁B₁C₁: AB = A₁B₁ (дано), "+ang("BAC")+" = "+ang("B₁A₁C₁")+" (доказали), "+ang("ABC")+" = "+ang("A₁B₁C₁")+" (из п. 2, так как "+ang("ABD")+" = "+ang("A₁B₁D₁")+" и D∈BC, D₁∈B₁C₁). Сторона и два прилежащих угла равны → △ABC = △A₁B₁C₁ по <b>второму признаку</b>. ∎");
  var dsvg=svgCanvas(640,380,"Решение: △ABD = △A₁B₁D₁ (III) → △ABC = △A₁B₁C₁ (II)");
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2.5'/>";
  dsvg+=lineSeg(Ax,Ay,Dx,Dy,"#dc503c",2.5);
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Dx+","+Dy+"' fill='rgba(220,80,60,0.10)' stroke='#dc503c' stroke-width='2'/>";
  dsvg+=markSeg(Ax,Ay,Bx,By,1,"#c43c34");
  dsvg+=markSeg(Bx,By,Dx,Dy,2,"#2a7857");
  dsvg+=markSeg(Ax,Ay,Dx,Dy,3,"#9b59b6");
  dsvg+=dotPt(Dx,Dy);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-10,dy:14});
  dsvg+=labelPt(Bx,By,"B",{dx:-14,dy:-6});
  dsvg+=labelPt(Cx,Cy,"C",{dx:8,dy:-6});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-4,dy:-8});
  dsvg+="<polygon points='"+(Ax+off)+","+Ay+" "+(Bx+off)+","+By+" "+(Cx+off)+","+Cy+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2.5'/>";
  dsvg+=lineSeg(Ax+off,Ay,Dx+off,Dy,"#dc503c",2.5);
  dsvg+="<polygon points='"+(Ax+off)+","+Ay+" "+(Bx+off)+","+By+" "+(Dx+off)+","+Dy+"' fill='rgba(220,80,60,0.10)' stroke='#dc503c' stroke-width='2'/>";
  dsvg+=markSeg(Ax+off,Ay,Bx+off,By,1,"#c43c34");
  dsvg+=markSeg(Bx+off,By,Dx+off,Dy,2,"#2a7857");
  dsvg+=markSeg(Ax+off,Ay,Dx+off,Dy,3,"#9b59b6");
  dsvg+=dotPt(Dx+off,Dy);
  dsvg+=labelPt(Ax+off,Ay,"A₁",{dx:-10,dy:14});
  dsvg+=labelPt(Bx+off,By,"B₁",{dx:-14,dy:-6});
  dsvg+=labelPt(Cx+off,Cy,"C₁",{dx:8,dy:-6});
  dsvg+=labelPt(Dx+off,Dy,"D₁",{dx:-4,dy:-8});
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>△ABC = △A₁B₁C₁ (доказано)</span></p>";
  return mkMC({q:q,c:"Доказано",opts:["Доказано","Не доказано"],sol:"△ABC = △A₁B₁C₁",
    hint:"Сначала △ABD=△A₁B₁D₁ по III признаку, затем углы и биссектрисы дают II признак",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 9 — Равнобедренные с общим основанием (прототип — рис. 3)
   △ADC и △BCD — равнобедренные с общим основанием DC (AD=AC, BD=BC).
   AB пересекает DC в O. Доказать: a) ∠ADB = ∠ACB; б) DO = OC.
   ===================================================================== */
function genP9(rng){
  var q="<p>Равнобедренные треугольники ADC и BCD имеют общее основание DC (AD = AC, BD = BC). Прямая AB пересекает отрезок DC в точке O. Докажите: а) "+ang("ADB")+" = "+ang("ACB")+"; б) DO = OC.</p>";
  var Dx=120,Dy=300, Cx=520,Cy=300;
  var Ax=320,Ay=110, Bx=320,By=360;
  var Ox=320,Oy=300;
  var qsvg=svgCanvas(640,420,"Дано: △ADC и △BCD — равнобедренные, DC — общее основание");
  qsvg+="<polygon points='"+Ax+","+Ay+" "+Dx+","+Dy+" "+Cx+","+Cy+"' fill='none' stroke='#2f6fd0' stroke-width='2.5'/>";
  qsvg+="<polygon points='"+Bx+","+By+" "+Dx+","+Dy+" "+Cx+","+Cy+"' fill='none' stroke='#2a7857' stroke-width='2.5'/>";
  qsvg+=markSeg(Ax,Ay,Dx,Dy,1,"#c43c34");
  qsvg+=markSeg(Ax,Ay,Cx,Cy,1,"#c43c34");
  qsvg+=markSeg(Bx,By,Dx,Dy,2,"#2a7857");
  qsvg+=markSeg(Bx,By,Cx,Cy,2,"#2a7857");
  qsvg+=lineSeg(Ax,Ay,Bx,By,"#dc503c",2.5);
  qsvg+=dotPt(Ox,Oy);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-6,dy:-10});
  qsvg+=labelPt(Bx,By,"B",{dx:-6,dy:16});
  qsvg+=labelPt(Dx,Dy,"D",{dx:-16,dy:8});
  qsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:8});
  qsvg+=labelPt(Ox,Oy,"O",{dx:8,dy:-8});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Рассмотрим △ADB и △ACB","В них: AD = AC (△ADC равнобедренный), BD = BC (△BCD равнобедренный), AB — общая сторона.");
  det+=step("III признак","Три стороны равны: AD = AC, BD = BC, AB — общая. Значит, △ADB = △ACB по <b>третьему признаку</b>.");
  det+=step("пункт а)","Из равенства △ADB = △ACB соответственные углы равны: "+ang("ADB")+" = "+ang("ACB")+". <b>Утверждение а) доказано.</b>");
  det+=step("Следствие для угла A","Из того же равенства треугольников: "+ang("DAB")+" = "+ang("CAB")+". Значит, луч AO (это та же прямая AB) — биссектриса угла "+ang("DAC")+".");
  det+=step("пункт б)","В равнобедренном △ADC (AD = AC) биссектриса AO, проведённая к основанию DC, является также медианой. Поэтому она делит основание пополам: DO = OC. <b>Утверждение б) доказано.</b> ∎");
  var dsvg=svgCanvas(640,420,"Решение: △ADB = △ACB (III) → ∠ADB = ∠ACB; AO — биссектриса и медиана → DO = OC");
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Dx+","+Dy+" "+Bx+","+By+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2'/>";
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Cx+","+Cy+" "+Bx+","+By+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2'/>";
  dsvg+=markSeg(Ax,Ay,Dx,Dy,1,"#c43c34");
  dsvg+=markSeg(Ax,Ay,Cx,Cy,1,"#c43c34");
  dsvg+=markSeg(Bx,By,Dx,Dy,2,"#2a7857");
  dsvg+=markSeg(Bx,By,Cx,Cy,2,"#2a7857");
  dsvg+=lineSeg(Ax,Ay,Bx,By,"#dc503c",2.5);
  dsvg+=markSeg(Dx,Dy,Ox,Oy,3,"#9b59b6");
  dsvg+=markSeg(Ox,Oy,Cx,Cy,3,"#9b59b6");
  dsvg+=dotPt(Ox,Oy);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-6,dy:-10});
  dsvg+=labelPt(Bx,By,"B",{dx:-6,dy:16});
  dsvg+=labelPt(Dx,Dy,"D",{dx:-16,dy:8});
  dsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:8});
  dsvg+=labelPt(Ox,Oy,"O",{dx:8,dy:-8});
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>а) ∠ADB = ∠ACB; б) DO = OC (доказано)</span></p>";
  return mkMC({q:q,c:"Доказано",opts:["Доказано","Не доказано"],sol:"∠ADB = ∠ACB и DO = OC",
    hint:"△ADB = △ACB по III признаку; AO — биссектриса ⇒ медиана в равнобедренном △ADC",
    detailed:det});
}

/* =====================================================================
   ЗАДАНИЕ 10 — Биссектриса является высотой → равнобедренный
   (прототип — рис. 2). В △ABC биссектриса BD является высотой.
   Доказать: △ABC — равнобедренный.
   ===================================================================== */
function genP10(rng){
  var side=ri(rng,6,14);
  var q="<p>В треугольнике ABC биссектриса BD является одновременно высотой (D ∈ AC). Докажите, что треугольник ABC — равнобедренный, и найдите BC, если AB = "+side+" см.</p>"+NOTE;
  var Ax=120,Ay=300, Cx=520,Cy=300, Dx=320,Dy=300, Bx=320,By=110;
  var qsvg=svgCanvas(640,380,"Дано: BD — биссектриса и высота");
  qsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Cx+","+Cy+"' fill='none' stroke='#2f6fd0' stroke-width='2.5'/>";
  qsvg+=lineSeg(Bx,By,Dx,Dy,"#dc503c",2.5);
  qsvg+=rightAngleMark(Dx,Dy, 0,-1, -1,0, "#666");
  qsvg+=angleArc(Bx,By, Ax,Ay, Dx,Dy, "1","#dc503c",22);
  qsvg+=angleArc(Bx,By, Dx,Dy, Cx,Cy, "2","#dc503c",22);
  qsvg+=dotPt(Dx,Dy);
  qsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:8});
  qsvg+=labelPt(Bx,By,"B",{dx:-6,dy:-10});
  qsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:8});
  qsvg+=labelPt(Dx,Dy,"D",{dx:8,dy:-8});
  qsvg+=svgEnd();
  q+=qsvg;
  var det="";
  det+=step("Что дано","BD — биссектриса "+ang("ABC")+", поэтому "+ang("ABD")+" = "+ang("CBD")+". BD — высота, поэтому "+ang("BDA")+" = "+ang("BDC")+" = 90°. Сторона BD — общая для △ABD и △CBD.");
  det+=step("II признак","В △ABD и △CBD: BD — общая, "+ang("ABD")+" = "+ang("CBD")+" (биссектриса), "+ang("BDA")+" = "+ang("BDC")+" = 90° (высота). Сторона и два прилежащих угла равны → △ABD = △CBD по <b>второму признаку</b>.");
  det+=step("Равнобедренность","Из равенства △ABD = △CBD соответственные стороны равны: AB = CB. Значит, в △ABC две стороны равны (AB = CB), то есть △ABC — <b>равнобедренный</b> с основанием AC. ∎");
  det+=step("Находим BC","Так как AB = CB и AB = "+side+" см, то BC = AB = <b>"+side+" см</b>.");
  var dsvg=svgCanvas(640,380,"Решение: △ABD = △CBD (II) → AB = CB → △ABC равнобедренный");
  dsvg+="<polygon points='"+Ax+","+Ay+" "+Bx+","+By+" "+Dx+","+Dy+"' fill='rgba(44,99,200,0.10)' stroke='#2f6fd0' stroke-width='2.5'/>";
  dsvg+="<polygon points='"+Cx+","+Cy+" "+Bx+","+By+" "+Dx+","+Dy+"' fill='rgba(42,120,87,0.10)' stroke='#2a7857' stroke-width='2.5'/>";
  dsvg+=lineSeg(Bx,By,Dx,Dy,"#dc503c",2.5);
  dsvg+=rightAngleMark(Dx,Dy, 0,-1, -1,0, "#666");
  dsvg+=angleArc(Bx,By, Ax,Ay, Dx,Dy, "1","#dc503c",22);
  dsvg+=angleArc(Bx,By, Dx,Dy, Cx,Cy, "2","#dc503c",22);
  dsvg+=markSeg(Ax,Ay,Bx,By,1,"#c43c34");
  dsvg+=markSeg(Bx,By,Cx,Cy,1,"#c43c34");
  dsvg+=markSeg(Ax,Ay,Dx,Dy,2,"#2a7857");
  dsvg+=markSeg(Dx,Dy,Cx,Cy,2,"#2a7857");
  dsvg+=dotPt(Dx,Dy);
  dsvg+=labelPt(Ax,Ay,"A",{dx:-16,dy:8});
  dsvg+=labelPt(Bx,By,"B",{dx:-6,dy:-10});
  dsvg+=labelPt(Cx,Cy,"C",{dx:10,dy:8});
  dsvg+=labelPt(Dx,Dy,"D",{dx:8,dy:-8});
  dsvg+=svgEnd();
  det+="<div class='svg-center'>"+dsvg+"</div>";
  det+="<p><b>Ответ:</b> <span class='dz-code'>△ABC — равнобедренный (AB = CB = "+side+" см)</span></p>";
  /* числовой ответ для проверки — длина равных боковых сторон */
  return mkDec({q:q,a:side,sol:"△ABC — равнобедренный, AB = CB = "+side+" см",unit:"см",
    hint:"BD общая, ∠ABD=∠CBD, ∠BDA=∠BDC=90° → II признак → AB=CB",
    detailed:det});
}

/* =====================================================================
   ГЕНЕРАЦИЯ ВАРИАНТА (10 заданий)
   ===================================================================== */
var SECTIONS=[
  {name:"I признак равенства",tasks:[genP1,genP2]},
  {name:"II признак равенства",tasks:[genP3,genP4,genP5]},
  {name:"III признак равенства",tasks:[genP6,genP7]},
  {name:"Применение и доказательства",tasks:[genP8,genP9,genP10]}
];
var GENERATORS=[genP1,genP2,genP3,genP4,genP5,genP6,genP7,genP8,genP9,genP10];

function genVariant(seed){
  var rng=mulberry32(seed||1);
  return GENERATORS.map(function(g){return g(rng);});
}

/* ---------- регистрация в общей базе тренажёра (если есть) ---------- */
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
  for(var i=0;i<TZ.TOPICS.length;i++)if(TZ.TOPICS[i].id==="priznaki7")return;
  /* Фреймворк trenazher-data.js вызывает gen(rng, variant), где rng —
     mulberry32 с детерминированным зерном (TOPICS.indexOf+variant).
     Чтобы сохранить совместимость и с автономным HTML, и с фреймворком,
     генератор блока использует переданный rng (если есть), иначе
     собирает вариант из зерна variant. */
  TZ.TOPICS.push({id:"priznaki7",subject:"Математика",grade:"7 класс",
    title:"Три признака равенства треугольников",variants:40,
    desc:"Тренажёр по геометрии (7 класс): три признака равенства треугольников — доказательства и вычисления. 40 вариантов по 10 заданий с чертежами и подробными поэтапными решениями.",
    blocks:[{name:"Три признака равенства треугольников",
      gen:function(rng, variant){
        /* Если rng — функция фреймворка, используем её напрямую. */
        if(typeof rng==="function")return GENERATORS.map(function(g){return g(rng);});
        /* Иначе (запасной путь) — по номеру варианта. */
        return genVariant(variant||1);
      }}]});
}
register();
global.P7={genVariant:genVariant,SECTIONS:SECTIONS,GENERATORS:GENERATORS,mulberry32:mulberry32};
if(typeof module!=="undefined"&&module.exports)module.exports=global.P7;
})(typeof window!=="undefined"?window:globalThis);
