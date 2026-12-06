(() => {
  const id = document.currentScript?.dataset.measurementId;
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return;
  if (!["reasonabledeviations.com", "reads.reasonabledeviations.com"].includes(location.hostname)) return;
  if (document.cookie.split(/;\s*/).includes("rd_analytics=no")) return;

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
})();
