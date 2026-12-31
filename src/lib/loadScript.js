export default function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"][data-ready]`)) return resolve();
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => { script.dataset.ready = "1"; resolve(); };
    script.onerror = () => { script.remove(); reject(new Error("Could not load. Check your internet and ad blocker.")); };
    document.body.appendChild(script);
  });
}
