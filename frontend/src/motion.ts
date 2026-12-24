// Keep animation tied to navigation and user-visible changes, independent of save cycles.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 820px)");
const easing = "cubic-bezier(.2,.74,.23,1)";
const running = new Set<Animation>();
reduced.addEventListener("change", () => {
  if (reduced.matches) for (const effect of running) effect.cancel();
});

function play(element: Element | null, frames: Keyframe[], duration: number, delay = 0) {
  if (!element || !element.animate || reduced.matches || document.hidden) return;
  const animation = element.animate(frames, {duration, easing, delay, fill:"backwards"});
  running.add(animation);
  animation.onfinish = animation.oncancel = () => running.delete(animation);
}

export function enter(element: Element | null, x = 0, y = 6, duration = 230, delay = 0) {
  play(element, [{opacity:.25, transform:`translate3d(${x}px,${y}px,0)`},
                 {opacity:1, transform:"translate3d(0,0,0)"}], duration, delay);
}

const nav = "#nav button.active";
const tabs = [nav, ".profile-topics .active", ".aside-tabs .active", ".intent-bar .active",
              ".conversation-stages [aria-current=step]", ".ops-status-filter .active"];
function positions() {
  return tabs.map(selector => document.querySelector(selector)?.getBoundingClientRect());
}
function content(root: ParentNode, selector: string) {
  return root.querySelector(selector)?.textContent || "";
}
const bars = ".dy-rank b,.ops-chart-track span,.ops-progress span";
function widths(root: ParentNode) {
  return Array.from(root.querySelectorAll<HTMLElement>(bars), node => node.style.width).join("|");
}

export function beforeRender(view: HTMLElement) {
  const rects = positions();
  const last = content(view, ".dialogue:last-of-type");
  const length = view.querySelectorAll(".dialogue").length;
  const axis = content(view, ".profile-topics .active");
  const tab = content(view, ".aside-tabs .active");
  const intent = content(view, ".intent-bar .active");
  const oldBars = widths(view);
  const route = document.body.dataset.page;
  const step = document.body.dataset.step;
  const left = document.getElementById("nav")?.scrollLeft || 0;
  return (sameView: boolean) => {
    const menu = document.getElementById("nav");
    const target = menu?.querySelector<HTMLElement>(".active");
    if (menu && target && narrow.matches) {
      menu.scrollLeft = left;
      const box = target.getBoundingClientRect(), frame = menu.getBoundingClientRect();
      if (box.left < frame.left || box.right > frame.right) {
        menu.scrollLeft += (box.left + box.right - frame.left - frame.right) / 2;
      }
    }
    if (reduced.matches) return;
    const next = positions();
    next.forEach((r,i) => {
      const old = rects[i];
      if (!r?.width || !old?.width || (i && route !== document.body.dataset.page)) return;
      const dx = old.left - r.left, dy = old.top - r.top;
      if (Math.abs(dx)+Math.abs(dy)<2 || Math.abs(dy)>330 || Math.abs(dx)>420) return;
      const el = document.querySelector<HTMLElement>(tabs[i]);
      if (!el || (narrow.matches && !i)) return;
      el.style.setProperty("--shift-x", dx+"px");
      el.style.setProperty("--shift-y", dy+"px");
      el.style.setProperty("--shift-scale", String(old.width/r.width));
      el.classList.add("moving-selection");
    });
    if (route !== document.body.dataset.page) {
      enter(view.querySelector(".conversation-main,.hero"),0,7,255);
      enter(view.querySelector(".conversation-aside"),0,6,275,30);
      enter(view.querySelector(".hero + *"),0,8,260,35);
    } else if (!sameView) {
      const sign = Number(step) < Number(document.body.dataset.step) ? 1 : -1;
      enter(view.querySelector(".conversation-thread"),sign*13,0);
      enter(view.querySelector(".aside-body"),sign*10,0,245);
    } else {
      if (axis !== content(view, ".profile-topics .active")) {
        enter(view.querySelector(".conversation-thread"));
      } else if (length < view.querySelectorAll(".dialogue").length ||
                 last !== content(view, ".dialogue:last-of-type")) {
        enter(view.querySelector(".dialogue:last-of-type"),0,8,230);
      }
      if (tab !== content(view, ".aside-tabs .active")) enter(view.querySelector(".aside-body"),0,5,185);
      if (intent !== content(view, ".intent-bar .active")) enter(view.querySelector(".conversation-composer form"),0,4,160);
    }
    if (oldBars !== widths(view)) {
      view.querySelectorAll(bars).forEach((bar,i) => play(bar,[
        {transform:"scaleX(0)"},{transform:"scaleX(1)"}
      ],390,Math.min(i,6)*32));
    }
  };
}

export function switchPane(pane: string) {
  if (narrow.matches) enter(document.querySelector(pane==="main"?".conversation-main":".conversation-aside"),pane==="main"?-10:10,0,210);
}

export function openAssistant(panel: Element | null) {
  play(panel,[{opacity:0,transform:"translateY(10px) scale(.965)"},{opacity:1,transform:"none"}],245);
}
export function closeAssistant(panel: HTMLElement | null, finish: () => void) {
  if (!panel || reduced.matches || !panel.animate) return finish();
  panel.inert = true;
  const effect = panel.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(8px) scale(.97)"}],
    {duration:145,easing:"ease-in",fill:"forwards"});
  effect.onfinish = finish;
}

