function setupChart(figure, density) {
  const canvas = figure.querySelector("canvas");
  const center = figure.querySelector("[data-center]");
  const wing = figure.querySelector("[data-wing]");
  const outputs = figure.querySelectorAll("output");
  if (density) {
    figure.querySelector("h3").textContent = "Risk-neutral density at expiry";
    figure.querySelector(".figure-head p").textContent = "Change volatility and time to expiry to see how the model density shifts.";
    figure.querySelector("figcaption").textContent = "Illustrative lognormal model. Spot price is $100 and the interest rate is zero.";
    canvas.setAttribute("aria-label", "Lognormal risk-neutral price density. Higher volatility or longer expiry generally widens the distribution.");
    center.parentElement.firstChild.textContent = "Annual volatility ";
    wing.parentElement.firstChild.textContent = "Time to expiry ";
    Object.assign(center, { min: 10, max: 55, value: 25 });
    Object.assign(wing, { min: 1, max: 24, value: 6 });
  }

  function draw() {
    const strike = Number(center.value);
    const widthParam = Number(wing.value);
    outputs[0].textContent = density ? strike + "%" : "$" + strike;
    outputs[1].textContent = density ? widthParam + " months" : "$" + widthParam;

    const { width, height } = canvas.getBoundingClientRect();
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    const colors = getComputedStyle(figure);
    const accent = colors.getPropertyValue("--accent").trim();
    const muted = colors.getPropertyValue("--muted").trim();
    const rule = colors.getPropertyValue("--rule").trim();
    const left = 46;
    const right = width - 13;
    const top = 10;
    const bottom = height - 44;
    const min = density ? 20 : 50;
    const max = density ? 220 : 150;
    const x = price => left + (price - min) / (max - min) * (right - left);
    const sd = (strike / 100) * Math.sqrt(widthParam / 12);
    const payoff = price => Math.max(0, widthParam - Math.abs(price - strike));
    const pdf = price => {
      const z = (Math.log(price / 100) + sd * sd / 2) / sd;
      return Math.exp(-z * z / 2) / (price * sd * Math.sqrt(2 * Math.PI));
    };
    const cap = density ? pdf(100 * Math.exp(-1.5 * sd * sd)) * 1.07 : 25;
    const y = value => bottom - (value / cap) * (bottom - top);

    ctx.font = "12px system-ui";
    ctx.fillStyle = muted;
    ctx.strokeStyle = rule;
    ctx.textAlign = "right";
    for (let tick = 0; tick <= 4; tick++) {
      const value = cap * tick / 4;
      const row = y(value);
      ctx.beginPath();
      ctx.moveTo(left, row);
      ctx.lineTo(right, row);
      ctx.stroke();
      ctx.fillText(density ? value.toFixed(3) : "$" + Number(value.toFixed(2)), left - 5, row + 4);
    }
    ctx.textAlign = "center";
    for (const price of density ? [20, 60, 100, 140, 180, 220] : [50, 75, 100, 125, 150]) {
      ctx.fillText("$" + price, x(price), bottom + 17);
    }
    ctx.fillText("Underlying price at expiry", (left + right) / 2, height - 5);

    const points = density
      ? Array.from({ length: 201 }, (_, i) => {
          const price = min + i;
          return [price, pdf(price)];
        })
      : [[min, 0], [strike - widthParam, 0], [strike, payoff(strike)], [strike + widthParam, 0], [max, 0]];
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    for (const [price, value] of points) ctx.lineTo(x(price), y(value));
    ctx.lineTo(right, bottom);
    ctx.closePath();
    ctx.globalAlpha = .16;
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach(([price, value], index) => {
      if (index === 0) ctx.moveTo(x(price), y(value));
      else ctx.lineTo(x(price), y(value));
    });
    ctx.stroke();
  }

  figure.addEventListener("input", draw);
  document.addEventListener("preview-mode-change", draw);
  new ResizeObserver(draw).observe(canvas);
  draw();
}


function addTagFilter(screen) {
  const list = screen.querySelector(".post-list");
  const posts = Array.from(list.querySelectorAll("[data-tags]"), node => ({
    node,
    tags: JSON.parse(node.dataset.tags).map(tag => tag.trim()).filter(Boolean)
  }));
  const labels = new Map(posts.flatMap(post => post.tags).map(tag => [tag.toLowerCase(), tag]));
  const tags = Array.from(labels.keys()).sort();
  if (!tags.length) return;

  const filter = document.createElement("div");
  filter.className = "tag-filter";
  filter.setAttribute("role", "group");
  filter.setAttribute("aria-label", "Filter posts by tag");
  for (const tag of ["", ...tags]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = labels.get(tag) || "All posts";
    button.setAttribute("aria-pressed", String(!tag));
    button.addEventListener("click", () => {
      for (const choice of filter.querySelectorAll("button")) {
        choice.setAttribute("aria-pressed", String(choice === button));
      }
      for (const post of posts) post.node.hidden = Boolean(tag) && !post.tags.some(postTag => postTag.toLowerCase() === tag);
    });
    filter.append(button);
  }
  const controls = screen.querySelector(".index-controls");
  if (controls) controls.prepend(filter);
  else list.before(filter);
}


function positionFootnotes(article) {
  const prose = article.querySelector(".prose");
  const notes = prose?.querySelector(".footnotes");
  const firstReference = prose?.querySelector("a.footnote");
  if (!notes || !firstReference) return;

  const wide = matchMedia("(min-width: 82rem)");
  function align() {
    prose.classList.toggle("has-margin-footnotes", wide.matches);
    if (!wide.matches) return;
    const offset = Math.max(0, firstReference.getBoundingClientRect().top - prose.getBoundingClientRect().top);
    prose.style.setProperty("--footnote-offset", offset + "px");
    prose.style.setProperty("--footnote-bottom", (offset + notes.offsetHeight) + "px");
  }

  const observer = new ResizeObserver(align);
  observer.observe(prose);
  observer.observe(notes);
  wide.addEventListener("change", align);
  document.fonts.ready.then(align);
  align();
}


function addContents(article) {
  const sections = article.querySelectorAll(".prose h2, .full-sec h2");
  if (!sections.length) return;
  const contents = document.createElement("details");
  contents.className = "article-contents";
  const summary = document.createElement("summary");
  summary.textContent = "On this page";
  const list = document.createElement("ul");
  for (const [index, heading] of Array.from(sections).entries()) {
    if (!heading.id) heading.id = "section-" + (index + 1);
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#" + heading.id;
    link.textContent = heading.textContent.trim();
    item.append(link);
    list.append(item);
  }
  contents.append(summary, list);
  contents.open = matchMedia("(min-width: 82rem)").matches;
  const rail = document.createElement("nav");
  rail.className = "contents-rail";
  rail.setAttribute("aria-label", "On this page");
  rail.append(contents);
  (article.querySelector(".article-splash") || article.querySelector(".article-heading")).after(rail);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
