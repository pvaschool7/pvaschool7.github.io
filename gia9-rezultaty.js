(() => {
  // Из листа «Лист1» файла «математика.xlsx». Строки одной формы
  // и учебного года суммированы. Порядок отметок в counts: 2, 3, 4, 5.
  const exams = {
    "math-oge": [
      {year: "2023/24", counts: [1, 32, 14, 0]},
      {year: "2024/25", counts: [0, 46, 51, 11]},
      {year: "2025/26", counts: [0, 33, 16, 3]},
    ],
    "math-gve": [
      {year: "2023/24", counts: [0, 0, 4, 3]},
      {year: "2024/25", counts: [0, 2, 2, 1]},
      {year: "2025/26", counts: [0, 0, 2, 1]},
    ],
  };
  const decimal = new Intl.NumberFormat("ru-RU", {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const percent = new Intl.NumberFormat("ru-RU", {maximumFractionDigits: 1});
  const grades = [2, 3, 4, 5];

  function bar(height, value, label = "") {
    return `<li class="gia-bar">
      <div class="gia-bar-track" style="--height:${height}%"><span>${value}</span><div class="gia-bar-fill"></div></div>
      ${label}
    </li>`;
  }

  const informaticsTable = document.getElementById("informatics-grades");
  const informaticsGrades = Array.from(informaticsTable.tBodies[0].rows, row => ({
    grade: Number(row.cells[0].textContent),
    count: Number(row.cells[1].textContent),
  }));
  const maxCount = Math.max(1, ...informaticsGrades.map(({count}) => count));
  informaticsTable.insertAdjacentHTML("afterend", `<figure class="gia-chart">
    <figcaption>Число учеников по отметкам · 2024/25</figcaption>
    <div class="gia-group">
      <ul class="gia-bars">
        ${informaticsGrades.map(({grade, count}) => bar(count / maxCount * 100, count, `«${grade}»`)).join("")}
      </ul>
    </div>
  </figure>`);

  function chart(title, note, rows, bars) {
    return `<figure class="gia-chart">
      <figcaption>${title}</figcaption>
      <p class="gia-chart-note">${note}</p>
      <ul class="gia-series">${rows.map(row => `<li class="gia-group">
        <ul class="gia-bars">${bars(row)}</ul>
        <strong>${row.year}</strong><small>Сдавали: ${row.total}</small>
      </li>`).join("")}</ul>
    </figure>`;
  }

  for (const [id, years] of Object.entries(exams)) {
    if (!years.length) continue;
    const rows = years.map(({year, counts}) => {
      const total = counts.reduce((sum, count) => sum + count, 0);
      const points = counts.reduce((sum, count, index) => sum + grades[index] * count, 0);
      return {year, counts, total, average: total ? points / total : null};
    });
    const data = document.querySelector(`#${id} .gia-data`);
    data.innerHTML = `<div class="gia-table-scroll" tabindex="0" role="region" aria-label="Таблица отметок по годам">
      <table class="gia-table">
        <caption>Количество учеников по отметкам</caption>
        <thead><tr><th scope="col">Учебный год</th><th scope="col">Сдавали</th>
          ${grades.map(grade => `<th scope="col">${grade}</th>`).join("")}
          <th scope="col">Средняя отметка</th>
        </tr></thead>
        <tbody>${rows.map(({year, counts, total, average}) => `<tr>
          <th scope="row">${year}</th><td>${total}</td>
          ${counts.map(count => `<td>${count}</td>`).join("")}
          <td>${average === null ? "—" : decimal.format(average)}</td>
        </tr>`).join("")}</tbody>
      </table>
    </div>`;
    const comparable = rows.filter(row => row.total > 0);
    if (!comparable.length) continue;
    data.insertAdjacentHTML("beforeend",
      chart("Средняя отметка по годам", "Шкала от 0 до 5.", comparable,
        row => bar(row.average / 5 * 100, decimal.format(row.average))) +
      chart("Распределение отметок по годам", "Доля от всех сдававших в каждом учебном году. Под столбцами указаны отметки.", comparable,
        row => row.counts.map((count, index) => {
          const share = count / row.total * 100;
          return bar(share, percent.format(share) + "%", grades[index]);
        }).join(""))
    );
  }
})();
