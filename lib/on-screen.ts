/**
 * Event fired on the document when the screen stack covers or uncovers a section.
 */
export const stackChangeEvent = "landing:stackchange";

/**
 * Reports whether `element` can actually be seen: inside the viewport and not under a later screen.
 *
 * Sections of the screen stack stay sticky behind the ones that slide over them, so an
 * `IntersectionObserver` alone keeps reporting them as visible.
 */
export function watchOnScreen(element: Element, onChange: (visible: boolean) => void) {
  let intersecting = false;
  let current: boolean | undefined;
  const report = () => {
    const visible = intersecting && !element.closest("[data-covered]");
    if (visible === current) return;
    current = visible;
    onChange(visible);
  };
  const observer = new IntersectionObserver((entries) => {
    intersecting = Boolean(entries[entries.length - 1]?.isIntersecting);
    report();
  });
  observer.observe(element);
  document.addEventListener(stackChangeEvent, report);
  return () => {
    document.removeEventListener(stackChangeEvent, report);
    observer.disconnect();
  };
}
