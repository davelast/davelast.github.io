(() => {
  const id = "G-KVF0PZKE8C";
  if (location.hostname !== "davelasto.com") return;
  const choiceKey = "ga-choice-v1";
  const blocked =
    navigator.globalPrivacyControl || navigator.doNotTrack === "1";
  let consent;
  try {
    consent = localStorage.getItem(choiceKey);
  } catch {}
  const footer = document.createElement("footer");
  footer.style.cssText =
    "margin:16px auto 32px;padding:0 24px;max-width:470px;font:14px/1.5 system-ui;color:inherit;text-align:center;position:relative";
  footer.innerHTML =
    '<button type="button" style="border:0;background:transparent;color:inherit;text-decoration:underline;cursor:pointer">Privacy & analytics</button><div hidden style="background:white;color:#23413b;padding:16px;border-radius:12px;margin:10px auto;box-shadow:0 1px 6px #0001">This site uses Cloudflare Web Analytics. With your permission, Google Analytics uses cookies to count visits and measure engagement, including project and social link clicks. <a style="color:inherit;text-decoration:underline" href="/privacy.html">Privacy policy</a><div style="display:flex;justify-content:center;gap:12px;margin-top:12px"><button type="button">Decline</button><button type="button">Allow analytics</button></div></div>';
  document.body.append(footer);
  const [toggle, no, yes] = footer.querySelectorAll("button"),
    panel = footer.querySelector("div");
  panel.hidden = !!consent || blocked;
  toggle.onclick = () => (panel.hidden = !panel.hidden);
  if (blocked) {
    yes.disabled = true;
    yes.textContent = "Privacy signal enabled";
  }
  for (const b of [yes, no]) {
    b.style.cssText =
      "border:1px solid #23413b;color:#23413b;background:white;padding:8px;border-radius:6px;font:inherit;cursor:pointer";
    b.onclick = () => {
      const allow = b === yes && !blocked;
      try {
        localStorage.setItem(choiceKey, allow ? "yes" : "no");
      } catch {
        panel.hidden = true;
        return;
      }
      if (!allow) {
        window["ga-disable-" + id] = true;
        for (const entry of document.cookie.split(";")) {
          const key = entry.trim().split("=")[0];
          if (/^_ga($|_)/.test(key))
            for (const domain of ["", "; Domain=davelasto.com"])
              document.cookie = key + "=; Max-Age=0; Path=/" + domain;
        }
      }
      location.reload();
    };
  }
  if (blocked || consent !== "yes") return;
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.append(script);
  const track = (link, event) =>
    link.addEventListener("click", () => gtag("event", "portfolio_" + event));
  document
    .querySelectorAll("#home .projects article h3 a")
    .forEach((a, i) => track(a, "project_" + (i + 1)));
  document
    .querySelectorAll("#home .socials a")
    .forEach((a, i) => track(a, ["linkedin", "x"][i]));
})();
