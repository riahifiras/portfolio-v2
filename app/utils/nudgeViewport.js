let nudgeScheduled = false;

function dispatchNudge() {
  if (typeof window === "undefined" || !document.body) return;

  const body = document.body;
  const previousWidth = body.style.width;
  body.style.width = "calc(100% + 1px)";
  void body.offsetWidth;
  window.dispatchEvent(new Event("resize"));

  requestAnimationFrame(() => {
    body.style.width = previousWidth;
    void body.offsetWidth;
    window.dispatchEvent(new Event("resize"));
  });
}

export function scheduleViewportNudges() {
  if (typeof window === "undefined" || nudgeScheduled) return;
  nudgeScheduled = true;

  requestAnimationFrame(() => dispatchNudge());
  window.setTimeout(() => dispatchNudge(), 500);
  window.setTimeout(() => dispatchNudge(), 1500);
}
