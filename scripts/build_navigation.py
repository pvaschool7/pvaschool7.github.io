#!/usr/bin/env python3
"""Обновляет общую навигацию и блоки выбора предмета в статических HTML."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SUBJECTS = {
    "informatika": ("Информатика", 7, "while i &lt; n:"),
    "matematika": ("Математика", 5, "a² + b² = c²"),
}
SECTIONS = {
    "uchenikam": ("Ученикам", "Уроки, задания и тренажёры."),
    "uchitelyam": ("Учителям", "Презентации, конспекты и материалы к урокам."),
    "propushel-urok": ("Пропустил урок", "Темы уроков, доступные записи и задания."),
}
NAV = {
    "materials.html": "Каталог",
    "obo-mne.html": "О преподавателе",
    "gia9-rezultaty.html": "Результаты ГИА - 9",
    "kontakty.html": "Контакты",
}
APK_URL = "https://github.com/pvaschool7/pvaschool7.github.io/releases/download/2026.12.11.1/app-release.apk"


def link(path, label, current):
    active = ' aria-current="page"' if path == current else ""
    return f'<a href="{path}"{active}>{label}</a>'


def header(prefix, current):
    navigation = "\n      ".join(link(prefix + path, label, prefix + current)
                                   for path, label in NAV.items())
    return f"""<header class="site-header">
  <div class="wrap site-header-inner">
    <a class="logo" href="{prefix}index.html" aria-label="Плотников В. А. — главная">
      <img class="logo-ico" src="{prefix}icon-pva.svg" alt="" width="52" height="52">
      <span>Плотников В. А.</span>
    </a>
    <nav class="site-nav" aria-label="Разделы сайта">
      {navigation}
    </nav>
    <div class="site-tools">
      <div class="site-search-box" role="search">
        <input type="search" id="site-search" class="site-search" placeholder="Поиск по сайту…" aria-label="Поиск по сайту" autocomplete="off" spellcheck="false">
        <div class="search-drop" id="search-drop" hidden></div>
      </div>
      <div class="pva-news-wrap">
        <button class="pva-news" id="pva-news-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="pva-news-menu" aria-label="Новое на сайте">
          <span class="pva-news-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.7 21a2 2 0 0 1-3.4 0"/>
            </svg>
            <sup class="pva-news-sup">Новое</sup>
          </span>
        </button>
        <div class="pva-news-menu" id="pva-news-menu" hidden></div>
      </div>
      <a class="site-apk" href="{APK_URL}" aria-label="Скачать приложение для Android (APK)" title="Скачать приложение для Android (APK)">
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 17a9 9 0 0 1 18 0v2H3zM7 9 5 5m12 4 2-4"/>
          <circle cx="8" cy="14" r="1.1" fill="currentColor" stroke="none"/>
          <circle cx="16" cy="14" r="1.1" fill="currentColor" stroke="none"/>
        </svg>
        <span>APK</span>
      </a>
    </div>
  </div>
</header>"""


def footer(current):
    navigation = "\n        ".join(f"<li>{link(path, label, current)}</li>"
                                        for path, label in NAV.items())
    theme_control = '\n      <div class="foot-theme"></div>' if current == "index.html" else ""
    return f"""<footer class="foot"><div class="wrap">
  <div class="foot-grid">
    <div>
      <a class="foot-brand" href="index.html">
        <img class="logo-ico" src="icon-pva.svg" alt="" width="52" height="52">
        <span>Плотников В. А.</span>
      </a>
      <p>Учитель информатики и математики</p>{theme_control}
    </div>
    <div>
      <b class="foot-h">Разделы</b>
      <ul>
        {navigation}
      </ul>
    </div>
    <div>
      <b class="foot-h">Связаться</b>
      <p>МБОУ «Школа №7», Самара</p>
      <p><a href="mailto:wyach1slav@mail.ru">wyach1slav@mail.ru</a></p>
    </div>
  </div>
  <div class="foot-bottom">
    <span>© 2026 Плотников В. А. · Материалы можно свободно использовать в учебных целях</span>
    <a href="#">Наверх ↑</a>
  </div>
  <div class="foot-counter" hidden>Посещений сайта: <b id="pva-visits">0</b></div>
</div></footer>"""


def grade_links(subject, section):
    name, first_grade, _ = SUBJECTS[subject]
    label, _ = SECTIONS[section]
    links = "\n      ".join(
        f'<a class="grade-tab" href="{subject}-{section}.html#k{grade}">'
        f'<span class="n">{grade}</span><span>класс</span></a>'
        for grade in range(first_grade, 12)
    )
    return f"""<nav class="grade-nav catalog-grades" aria-label="{name} · {label} · классы">
      {links}
    </nav>"""


def section_links(subject, current=""):
    links = "\n      ".join(link(f"{subject}-{key}.html", label, current)
                              for key, (label, _) in SECTIONS.items())
    return f"""<nav class="section-links" aria-label="Материалы по предмету">
      {links}
    </nav>"""


def subject_card(subject):
    name, _, formula = SUBJECTS[subject]
    return f"""<article class="card catalog-subject catalog-{subject}">
    <span class="formula" aria-hidden="true">{formula}</span>
    <h2><a href="{subject}.html">{name}</a></h2>
    <p class="catalog-caption">Материалы для учеников по классам</p>
    {grade_links(subject, "uchenikam")}
    {section_links(subject)}
  </article>"""


def subject_sections(subject):
    cards = []
    for key, (label, description) in SECTIONS.items():
        cards.append(f"""<article class="card">
    <h2><a href="{subject}-{key}.html">{label}</a></h2>
    <p>{description}</p>
    {grade_links(subject, key)}
  </article>""")
    return '<div class="catalog-grid">\n  ' + "\n  ".join(cards) + "\n</div>"


def generated(doc, name, content):
    start, end = f"<!-- BEGIN {name} -->", f"<!-- END {name} -->"
    return re.sub(re.escape(start) + r".*?" + re.escape(end),
                  lambda _: f"{start}\n{content}\n{end}", doc, flags=re.S)


def inject_news_script(doc, prefix):
    """Вставляет <script src="notifications.js" defer> перед </body>, если его ещё нет."""
    src = f"{prefix}notifications.js"
    if f'src="{src}"' in doc:
        return doc
    tag = f'<script src="{src}" defer></script>'
    return doc.replace("</body>", f"{tag}\n</body>", 1)


def main():
    pages = sorted(ROOT.glob("*.html")) + sorted((ROOT / "lessons").glob("*.html"))
    for path in pages:
        original = path.read_text(encoding="utf-8")
        if '<!-- BEGIN site-header -->' not in original:
            continue
        prefix = "../" if path.parent != ROOT else ""
        doc = generated(original, "site-header", header(prefix, path.name))
        doc = generated(doc, "site-footer", footer(path.name))
        cards = "\n  ".join(subject_card(subject) for subject in SUBJECTS)
        doc = generated(doc, "catalog-subjects", f'<div class="catalog-grid">\n  {cards}\n</div>')
        subject = path.stem.split("-")[0]
        if subject in SUBJECTS:
            doc = generated(doc, "subject-sections", subject_sections(subject))
            doc = generated(doc, "section-links", section_links(subject, path.name))
        doc = inject_news_script(doc, prefix)
        if doc != original:
            path.write_text(doc, encoding="utf-8")


if __name__ == "__main__":
    main()
