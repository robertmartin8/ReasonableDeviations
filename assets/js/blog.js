const blog = document.querySelector(".blog");
if (blog) {
  addTagFilter(blog);
  const today = Date.parse(new Date().toISOString().slice(0, 10));
  const cutoff = today - 30 * 24 * 60 * 60 * 1000;
  for (const post of blog.querySelectorAll(".story")) {
    const published = Date.parse(post.querySelector("time").dateTime);
    post.querySelector(".recent-post").hidden = !(published >= cutoff && published <= today);
  }
}

const article = document.querySelector(".article");
if (article) {
  const prose = article.querySelector(".prose");
  const chart = document.querySelector("#options-figure");
  if (chart) {
    const figure = chart.content.firstElementChild.cloneNode(true);
    const image = prose.querySelector("img");
    const insertion = image?.closest("center, p, figure");
    if (insertion) insertion.after(figure);
    else prose.prepend(figure);
    setupChart(figure, article.dataset.optionsChart === "option-implied-pdfs-2");
  }
  addContents(article);
  positionFootnotes(article);
}

const modeButton = document.querySelector("#color-mode");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
const themes = ["system", "light", "dark"];
const savedTheme = localStorage.getItem("blog-color-mode");
let theme = themes.includes(savedTheme) ? savedTheme : "system";

function nextTheme() {
  return themes[(themes.indexOf(theme) + 1) % themes.length];
}

function applyTheme() {
  const dark = theme === "dark" || (theme === "system" && systemTheme.matches);
  document.body.dataset.mode = dark ? "dark" : "light";
  modeButton.dataset.theme = theme;
  const label = "Theme: " + theme + ". Switch to " + nextTheme() + ".";
  modeButton.title = label;
  modeButton.setAttribute("aria-label", label);
  document.dispatchEvent(new Event("preview-mode-change"));
}

applyTheme();
systemTheme.addEventListener("change", applyTheme);
modeButton.addEventListener("click", () => {
  theme = nextTheme();
  localStorage.setItem("blog-color-mode", theme);
  applyTheme();
});
