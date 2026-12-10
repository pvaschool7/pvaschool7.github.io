/* Выбор класса на страницах предметов. Обычные ссылки работают без JS. */
(() => {
  const bar = document.querySelector(".grade-bar");
  const tabs = [...bar.querySelectorAll("[data-grade]")];
  const panels = new Map(tabs.map(tab => {
    const id = tab.dataset.grade;
    return [id, document.getElementById(id)];
  }));
  const sectionLinks = document.querySelectorAll(".section-links a");

  function selectGrade(id) {
    for (const tab of tabs) {
      const active = tab.dataset.grade === id;
      tab.classList.toggle("is-active", active);
      if (active) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    }
    for (const [grade, panel] of panels) {
      panel.hidden = grade !== id;
    }
    for (const link of sectionLinks) {
      const page = link.getAttribute("href").split("#")[0];
      link.setAttribute("href", `${page}#${id}`);
    }
  }

  function selectFromHash() {
    const target = document.getElementById(location.hash.slice(1));
    const panel = target?.closest(".grade-panel");
    const id = panels.has(panel?.id) ? panel.id : tabs[0].dataset.grade;
    selectGrade(id);
    if (target) {
      const topic = target.closest("details");
      if (topic) topic.open = true;
      target.scrollIntoView({ behavior: "instant" });
    }
  }

  for (const tab of tabs) {
    tab.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const id = tab.dataset.grade;
      selectGrade(id);
      history.replaceState(null, "", tab.getAttribute("href"));
      document.getElementById(id).scrollIntoView();
    });
  }

  selectFromHash();
  window.addEventListener("hashchange", selectFromHash);
})();
