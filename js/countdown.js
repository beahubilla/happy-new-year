// Midnight in each visitor's own time zone. Add ?test to the URL to preview it in 10 seconds.
export const midnight = new URLSearchParams(location.search).has("test")
  ? Date.now() + 10000
  : new Date(2027, 0, 1).getTime();

export function startCountdown(el) {
  const tick = () => {
    const s = Math.max(0, Math.ceil((midnight - Date.now()) / 1000));
    const two = n => String(n).padStart(2, "0");
    const days = Math.floor(s / 86400);
    el.textContent = s
      ? `${days ? days + "d " : ""}${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)} until 2027`
      : "Happy New Year 2027!";
  };
  tick();
  setInterval(tick, 250);
}
