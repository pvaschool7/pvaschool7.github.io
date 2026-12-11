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

/* 10 последних новых материалов: сверху — самые свежие. */
var PVA_NEWS=[
  {d:"11 декабря",t:"Тренажёр: преобразование выражений, содержащих алгебраические дроби",s:"8 класс · Алгебра",u:"lessons/trenazher.html#t=drobi8pr"},
  {d:"11 декабря",t:"Приложение для Android (APK)",s:"Скачать и установить",u:"https://github.com/pvaschool7/pvaschool7.github.io/releases/download/2026.12.11.1/app-release.apk"},
  {d:"8 декабря",t:"Тренажёр: неполные квадратные уравнения",s:"8 класс · Алгебра",u:"lessons/trenazher.html#t=uravneniya8"},
  {d:"8 декабря",t:"Домашнее задание: уравнения, сводящиеся к неполным квадратным",s:"8 класс · Алгебра · ДЗ",u:"lessons/trenazher.html#t=uravneniya8dz"},
  {d:"1 декабря",t:"Тренажёр: сложение, вычитание, умножение и деление алгебраических дробей",s:"8 класс · Алгебра",u:"lessons/trenazher.html#t=drobi8ops"},
  {d:"1 декабря",t:"Тренажёр: сокращение дробей",s:"8 класс · Алгебра",u:"lessons/trenazher.html#t=drobi8"},
  {d:"24 ноября",t:"Тренажёр: арифметическая прогрессия",s:"9 класс · Алгебра",u:"lessons/trenazher.html#t=arifprog9"},
  {d:"24 ноября",t:"Тренажёр: корни (радикалы)",s:"9 класс · Алгебра",u:"lessons/trenazher.html#t=korni9"},
  {d:"17 ноября",t:"Тренажёр: векторы",s:"9 класс · Геометрия",u:"lessons/trenazher.html#t=vektory"},
  {d:"17 ноября",t:"Хакатон «TASKILLS» — командное соревнование",s:"Информатика · 7–11 классы",u:"informatika-hakaton.html"}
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
    h+='<a href="'+esc(n.u)+'"><b>'+esc(n.t)+"</b><small>"+esc(n.d)+" · "+esc(n.s)+"</small></a>";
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
