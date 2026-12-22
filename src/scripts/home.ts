// Homepage behaviour: mobile menu, active anchor in the nav, "show all programmes", programme name into the order form.
// Everything here is an enhancement: without scripts the content and the anchors still work.

const header = document.querySelector<HTMLElement>("[data-header]");
const toggle = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
const nav = document.getElementById("site-nav");

function setMenu(open: boolean): void {
  if (!header || !toggle) return;
  header.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  document.documentElement.classList.toggle("menu-open", open);
  if (open) nav?.querySelector<HTMLElement>("a")?.focus();
}

toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
nav?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && header?.classList.contains("is-open")) {
    setMenu(false);
    toggle?.focus();
  }
});
window.matchMedia("(min-width: 1200px)").addEventListener("change", (e) => {
  if (e.matches) setMenu(false);
});

// Active section in the nav (underline grows via transform).
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>(".site-nav__link[data-nav]"));
const byId = new Map(navLinks.map((a) => [a.getAttribute("href")?.slice(1) ?? "", a]));
if ("IntersectionObserver" in window) {
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach((a) => a.classList.remove("is-active"));
        const link = byId.get(entry.target.id);
        if (link) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "true");
        }
        navLinks.filter((a) => a !== link).forEach((a) => a.removeAttribute("aria-current"));
      }
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  document.querySelectorAll<HTMLElement>("main > section[id]").forEach((s) => spy.observe(s));
}

// "Show all 14 programmes" on phones: reveal the rest and move focus to the first new row.
const list = document.querySelector<HTMLElement>("[data-programmes]");
const more = document.querySelector<HTMLButtonElement>("[data-programmes-more]");
more?.addEventListener("click", () => {
  if (!list) return;
  list.classList.add("is-expanded");
  more.hidden = true;
  const first = list.querySelector<HTMLElement>("[data-extra] h3");
  if (first) {
    first.setAttribute("tabindex", "-1");
    first.focus({ preventScroll: false });
  }
});

// "Замовити" on a programme puts its name into the form field. Nothing is sent anywhere.
const topic = document.querySelector<HTMLInputElement>("#order-topic");
document.querySelectorAll<HTMLAnchorElement>("[data-order-programme]").forEach((a) => {
  a.addEventListener("click", () => {
    if (topic) topic.value = a.dataset.orderProgramme ?? "";
  });
});

// The demo form has no online submission yet.
document.querySelector<HTMLFormElement>("[data-order-form]")?.addEventListener("submit", (e) => e.preventDefault());

// Phone bar: hidden while the hero's own call button is on screen, so the two never overlap (320 px screens).
const heroActions = document.querySelector<HTMLElement>(".hero__actions");
if (heroActions && "IntersectionObserver" in window) {
  new IntersectionObserver(
    ([entry]) => document.documentElement.classList.toggle("bar-hidden", entry.isIntersecting),
    { threshold: 0 },
  ).observe(heroActions);
}
