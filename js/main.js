import { $, icon } from "./board.js";
import { initGame, showGame } from "./game.js";
import { initTrace, resetTrace, stop } from "./visualization.js";
import { prepareComparison, cancel } from "./comparison.js";
import "./guide.js";
let computer = false;
function refresh() {
  stop();
  cancel();
  const page = ["#compare", "#guide"].includes(location.hash)
    ? location.hash.slice(1)
    : "play";
  for (const section of document.querySelectorAll("main>section"))
    section.hidden = section.id !== page;
  for (const a of document.querySelectorAll("nav a"))
    a.classList.toggle("current", a.hash === "#" + page);
  $("user").ariaPressed = !computer;
  $("computer").ariaPressed = computer;
  $("manual").hidden = $("human").hidden = computer;
  $("legend").hidden = $("machine").hidden = !computer;
  showGame(page === "play" && !computer);
  if (page === "play" && computer) resetTrace();
  if (page === "compare") prepareComparison();
}
for (const el of document.querySelectorAll("[data-icon]"))
  el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon));
$("user").onclick = () => {
  computer = false;
  refresh();
};
$("computer").onclick = () => {
  computer = true;
  refresh();
};
initGame(refresh);
initTrace();
window.onhashchange = () => {
  refresh();
  scrollTo(0, 0);
};
refresh();
