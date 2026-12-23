/** Holds work back while something on the page is being pressed, then runs it right after the click. A page that changes height
    in between moves what was pressed, and the browser then drops the click. */
export function afterPress(w: EventTarget) {
  let down = false, timer: ReturnType<typeof setTimeout> | undefined;
  const jobs: (() => void)[] = [];
  const end = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => { down = false; jobs.splice(0).forEach((job) => job()); }, ms); };
  const on: Record<string, (e: Event) => void> = {
    pointerdown: (e) => { if (!(e as PointerEvent).button) { clearTimeout(timer); down = true; } },
    // On a touch screen the field is left, and the click comes, a moment after the finger is up. A press that slides off has no click.
    pointerup: () => end(400),
    pointercancel: () => end(0),
    click: () => end(0),
  };
  for (const t in on) w.addEventListener(t, on[t]!, { capture: true });
  return {
    run: (job: () => void) => { if (down) jobs.push(job); else job(); },
    stop: () => { for (const t in on) w.removeEventListener(t, on[t]!, { capture: true }); },
  };
}
