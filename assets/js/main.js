const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav__link");

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
);

sections.forEach((section) => sectionObserver.observe(section));

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

const role = document.querySelector(".hero__role");
const roleTyped = document.querySelector(".hero__role-typed");
const summary = document.querySelector(".hero__summary");
const roleFull = "Sr. Software Engineer — Java & Spring Boot";
const accentAt = roleFull.indexOf("Java & Spring Boot");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function paintTyped(text) {
  roleTyped.replaceChildren();
  if (text.length <= accentAt) {
    roleTyped.textContent = text;
    return;
  }
  roleTyped.append(document.createTextNode(text.slice(0, accentAt)));
  const accent = document.createElement("span");
  accent.className = "hero__accent";
  accent.textContent = text.slice(accentAt);
  roleTyped.append(accent);
}

function showSummary() {
  if (summary) summary.classList.add("is-in");
}

if (reduceMotion || !role || !roleTyped) {
  showSummary();
} else {
  const caret = document.createElement("span");
  caret.className = "hero__caret";
  caret.setAttribute("aria-hidden", "true");
  role.classList.add("is-typing");
  roleTyped.after(caret);

  let index = 0;
  const step = () => {
    index += 1;
    paintTyped(roleFull.slice(0, index));
    if (index < roleFull.length) {
      window.setTimeout(step, 36);
      return;
    }
    role.classList.remove("is-typing");
    role.classList.add("is-typed");
    caret.remove();
    const accent = roleTyped.querySelector(".hero__accent");
    if (accent) {
      accent.textContent = "Java & ";
      const keep = document.createElement("span");
      keep.className = "hero__keep";
      keep.append(document.createTextNode("Spring Boot"));
      const sourceLeaf = role.querySelector(".hero__role-text .hero__leaf");
      if (sourceLeaf) keep.append(sourceLeaf.cloneNode(true));
      accent.append(keep);
    }
    showSummary();
  };
  step();
}

const hero = document.querySelector(".hero");
const dotCanvas = document.querySelector(".hero__dots");
const finePointer = window.matchMedia("(pointer: fine)").matches;

if (hero && dotCanvas && finePointer && !reduceMotion) {
  const ctx = dotCanvas.getContext("2d");
  const figure = hero.querySelector(".hero__figure");
  const colors = ["#6db33f", "#7c5cff", "#d7f5c4"];
  const green = ["#6db33f", "#6db33f", "#d7f5c4"];
  const violet = ["#7c5cff", "#7c5cff", "#d7f5c4"];
  const specks = [];
  const corners = [];
  let width = 0;
  let height = 0;

  for (let i = 0; i < 90; i += 1) {
    specks.push({
      x: Math.random(),
      y: Math.random(),
      size: 0.8 + Math.random() * 1.1,
      color: colors[i % colors.length],
      phase: Math.random() * Math.PI * 2,
    });
  }

  const addCorner = (palette, angleStart, angleSpan) => {
    for (let i = 0; i < 28; i += 1) {
      corners.push({
        angle: angleStart + Math.random() * angleSpan,
        span: 0.72 + Math.random() * 0.28,
        size: 1.2 + Math.random() * 1.4,
        color: palette[i % palette.length],
        offset: Math.random(),
        anchor: palette === green ? "tl" : "br",
      });
    }
  };

  addCorner(green, Math.PI * 0.85, Math.PI * 0.7);
  addCorner(violet, -Math.PI * 0.15, Math.PI * 0.8);

  const resizeDots = () => {
    const bounds = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    dotCanvas.width = Math.round(width * dpr);
    dotCanvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawDot = (x, y, radius, color, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawDots = (time) => {
    const t = time * 0.001;
    ctx.clearRect(0, 0, width, height);
    specks.forEach((dot) => {
      drawDot(
        dot.x * width + Math.sin(t + dot.phase) * 1.4,
        dot.y * height + Math.cos(t * 0.8 + dot.phase) * 1.4,
        dot.size,
        dot.color,
        0.28
      );
    });
    if (figure) {
      const heroBox = hero.getBoundingClientRect();
      const figBox = figure.getBoundingClientRect();
      const left = figBox.left - heroBox.left;
      const top = figBox.top - heroBox.top;
      const figW = figBox.width;
      const figH = figBox.height;
      const rect = { left, top, right: left + figW, bottom: top + figH };
      const anchors = {
        tl: { x: left + figW * 0.28, y: top + figH * 0.28 },
        br: { x: left + figW * 0.72, y: top + figH * 0.72 },
      };
      const exitDistance = (ox, oy, angle) => {
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        let dist = Infinity;
        if (dx < 0) dist = Math.min(dist, (rect.left - ox) / dx);
        else if (dx > 0) dist = Math.min(dist, (rect.right - ox) / dx);
        if (dy < 0) dist = Math.min(dist, (rect.top - oy) / dy);
        else if (dy > 0) dist = Math.min(dist, (rect.bottom - oy) / dy);
        return dist;
      };
      corners.forEach((dot) => {
        const origin = anchors[dot.anchor];
        const travel = figW * 0.85 * dot.span;
        const progress = (t / 4 + dot.offset) % 1;
        const edge = Math.min(0.85, exitDistance(origin.x, origin.y, dot.angle) / travel);
        const fadeIn = Math.min(1, (progress - edge) / 0.12);
        const fadeOut = Math.min(1, (1 - progress) / 0.22);
        const alpha = Math.max(0, fadeIn) * Math.max(0, fadeOut) * 0.85;
        if (alpha <= 0) return;
        const dist = progress * travel;
        drawDot(
          origin.x + Math.cos(dot.angle) * dist,
          origin.y + Math.sin(dot.angle) * dist,
          dot.size * (0.75 + progress * 0.55),
          dot.color,
          alpha
        );
      });
    }
    ctx.globalAlpha = 1;
    window.requestAnimationFrame(drawDots);
  };

  resizeDots();
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(resizeDots).observe(hero);
  } else {
    window.addEventListener("resize", resizeDots);
  }
  window.requestAnimationFrame(drawDots);
}
