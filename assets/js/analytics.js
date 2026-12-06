(() => {
  const id = document.currentScript?.dataset.measurementId;
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return;
  if (!["reasonabledeviations.com", "reads.reasonabledeviations.com"].includes(location.hostname)) return;

  const preference = document.querySelector("[data-analytics-preference]");
  if (!preference) return;
  const cookieName = "rd_analytics";
  const cookieScope = "; Path=/; Domain=reasonabledeviations.com; Secure; SameSite=Lax";
  const allowed = () => document.cookie.split(/;\s*/).includes(cookieName + "=yes");

  function loadTag() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(script);
  }

  const enabled = allowed();
  preference.hidden = false;
  preference.textContent = enabled ? "Disable analytics" : "Enable analytics";
  preference.addEventListener("click", () => {
    document.cookie = cookieName + (enabled ? "=no" : "=yes") + "; Max-Age=31536000" + cookieScope;
    if (enabled) {
      window["ga-disable-" + id] = true;
      for (const name of ["_ga", "_ga_" + id.slice(2)]) {
        document.cookie = name + "=; Max-Age=0" + cookieScope;
        document.cookie = name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax";
      }
    }
    location.reload();
  });
  if (enabled) loadTag();
})();
