/* =====================================================================
   «Новое на сайте»: колокольчик в шапке с подменю «10 последних материалов».
   Данные (PVA_NEWS) редактируются вручную при добавлении материалов —
   сверху самые свежие. Скрипт сам вставляет пункты в подменю и открывает/
   закрывает его по клику; закрывается по клику вне, по Esc и по выбору пункта.
   Подключается на всех страницах: <script src="notifications.js" defer></script>
   (на страницах lessons/ — src="../notifications.js").
   ===================================================================== */
(function(global){
"use strict";

/* 10 последних новых материалов: сверху — самые свежие.
   t — краткое название темы (без класса и предмета), на отдельной строке;
   d — дата на следующей строке; s — необязательное пояснение (не класс/предмет). */
var PVA_NEWS=[
  {d:"12 декабря",t:"Умножение одночленов. Возведение в степень",s:"",u:"lessons/trenazher.html#t=odnochleny7"},
  {d:"12 декабря",t:"Формулы прогрессий: n-й член и суммы",s:"",u:"lessons/trenazher.html#t=formuly9"},
  {d:"12 декабря",t:"Скалярное произведение векторов",s:"",u:"lessons/trenazher.html#t=skalyarnoe9"},
  {d:"12 декабря",t:"Масштаб и пропорция",s:"",u:"lessons/trenazher.html#t=mashtab-proporciya6"},
  {d:"12 декабря",t:"Признаки подобия треугольников",s:"",u:"lessons/trenazher.html#t=priznaki-podobie8"},
  {d:"11 декабря",t:"Преобразование выражений с дробями",s:"",u:"lessons/trenazher.html#t=drobi8pr"},
  {d:"11 декабря",t:"Приложение для Android",s:"Скачать и установить",u:"https://github.com/pvaschool7/pvaschool7.github.io/releases/download/2026.12.11.1/app-release.apk"},
  {d:"8 декабря",t:"Неполные квадратные уравнения",s:"",u:"lessons/trenazher.html#t=uravneniya8"},
  {d:"8 декабря",t:"ДЗ: уравнения, сводящиеся к неполным квадратным",s:"",u:"lessons/trenazher.html#t=uravneniya8dz"},
  {d:"1 декабря",t:"Действия с алгебраическими дробями",s:"",u:"lessons/trenazher.html#t=drobi8ops"},
];
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}

function init(){
  var btn=document.getElementById("pva-news-btn");
  var menu=document.getElementById("pva-news-menu");
  if(!btn||!menu)return;
  /* заполняем подменю */
  var h="";
  for(var i=0;i<PVA_NEWS.length;i++){
    var n=PVA_NEWS[i];
    /* название темы на отдельной строке; под ним — дата (и пояснение, если есть) */
    var sub=n.d+(n.s?" · "+n.s:"");
    h+='<a href="'+esc(n.u)+'"><b>'+esc(n.t)+"</b><small>"+esc(sub)+"</small></a>";
  }
  menu.innerHTML=h;
  /* открытие/закрытие */
  var open=false;
  function setOpen(v){
    open=v;
    btn.setAttribute("aria-expanded",open?"true":"false");
    menu.hidden=!open;
  }
  btn.addEventListener("click",function(e){
    e.stopPropagation();
    setOpen(!open);
  });
  menu.addEventListener("click",function(e){
    /* по выбору пункта — закрываем (переход произойдёт по ссылке) */
    if(e.target.closest&&e.target.closest("a"))setOpen(false);
  });
  document.addEventListener("click",function(e){
    if(!open)return;
    if(btn.contains(e.target)||menu.contains(e.target))return;
    setOpen(false);
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&open)setOpen(false);
  });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
else init();

global.PVA_NEWS=PVA_NEWS;
})(typeof window!=="undefined"?window:this);