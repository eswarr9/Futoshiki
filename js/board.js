import { isValid } from "./validation.js";
export const $ = (id) => document.getElementById(id);
const paths = {
  bars: "M4 19v-4 M11 19V9 M18 19V4",
  undo: "M8 5 3 10l5 5 M3 10h11a6 6 0 0 1 6 6v3",
  redo: "M16 5l5 5-5 5 M21 10H10a6 6 0 0 0-6 6v3",
  erase: "M3 14 14 3q1-1 2 0l5 5q1 1 0 2L11 20H8l-5-5Z M8 9l7 7 M11 20h10",
  reset: "M3 5v6h6 M3 11a9 9 0 1 1 2 7",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2q0-5 8-5t8 5v2",
  cpu: "M3 4h18v13H3Z M12 17v4 M8 21h8",
  clock: "M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 13V8 M10 1h4 M19 6l2-2",
  moves: "M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z",
  check: "M3 12l6 6L21 5",
  hint: "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z M10 21h4",
  plus: "M12 4v16 M4 12h16",
  pause: "M8 5v14 M16 5v14",
  resume: "M6 4v16l13-8Z",
};
export const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[name] +
  '"/></svg>';
export function draw(
  el,
  p,
  b,
  active = -1,
  highlight = false,
  event = {},
  interactive = false,
) {
  const parts = [];
  for (let r = 0; r < b.length; r++)
    for (let c = 0; c < b.length; c++) {
      const i = r * 4 + c,
        n = b[r][c],
        fixed = p.clues[r][c];
      const selected = i === active;
      const cell = document.createElement(interactive ? "button" : "div");
      cell.style.gridArea = 2 * r + 1 + " / " + (2 * c + 1);
      cell.className = "cell";
      if (fixed) cell.classList.add("fixed");
      if (selected) cell.classList.add("active", event.type || "chosen");
      else if (
        active >= 0 &&
        !event.type &&
        (Math.floor(active / 4) === r || active % 4 === c)
      )
        cell.classList.add("related");
      if (highlight && n && !fixed && !isValid(b, r, c, n, p))
        cell.classList.add("bad");
      cell.textContent = (selected && event.value) || n || "";
      cell.dataset.index = i;
      const rules = p.adjacent[r][c].map(
        ([a, d, less]) =>
          (less ? "less" : "greater") +
          " than row " +
          (a + 1) +
          " column " +
          (d + 1),
      );
      cell.setAttribute(
        "aria-label",
        [
          "Row " + (r + 1),
          "column " + (c + 1),
          n || "empty",
          fixed ? "fixed" : "",
          ...rules,
        ].join(" "),
      );
      if (interactive) cell.tabIndex = selected ? 0 : -1;
      parts.push(cell);
    }
  for (const {
    smaller: [r, c],
    larger: [a, d],
  } of p.inequalities) {
    const sign = document.createElement("div");
    sign.className = "sign";
    sign.style.gridArea = r + a + 1 + " / " + (c + d + 1);
    sign.style.transform =
      "rotate(" + (a > r ? 90 : a < r ? -90 : d > c ? 0 : 180) + "deg)";
    sign.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 4 7 12l10 8"/></svg>';
    if (highlight && b[r][c] && b[a][d] && b[r][c] >= b[a][d])
      sign.classList.add("bad");
    parts.push(sign);
  }
  el.replaceChildren(...parts);
  el.classList.toggle("pruned", event.type === "prune");
}
