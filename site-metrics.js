(() => {
  const id = "";
  if (
    !/^G-[A-Z0-9]+$/.test(id) ||
    location.hostname !== "davelasto.com" ||
    navigator.globalPrivacyControl ||
    navigator.doNotTrack === "1"
  )
    return;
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
