"use strict";

const analytics = (() => {
  const measurementId = "G-MTMERG3XEE";
  const storageKey = "skylens-analytics-consent";
  const idleLimit = 60000;
  const consentPanel = document.getElementById("analytics-consent");
  const status = document.getElementById("analytics-consent-status");
  let enabled = false;
  let tagLoaded = false;
  let currentPage = null;
  let previousPageUrl = null;
  let timing = false;
  let lastTick = 0;
  let lastActivity = 0;
  let pendingMilliseconds = 0;
  let timer = null;

  function pageUrl(page) {
    return `${location.origin}${location.pathname}${page === "demo" ? "#demo" : "#home"}`;
  }

  function send(name, parameters = {}) {
    if (enabled && tagLoaded) {
      window.gtag("event", name, { ...parameters, transport_type: "beacon" });
    }
  }

  function loadTag() {
    window[`ga-disable-${measurementId}`] = false;
    if (tagLoaded) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", measurementId, { send_page_view: false });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    tag.onerror = () => {
      console.error("Google Analytics could not be loaded.");
      status.textContent = "Google Analytics could not be loaded. Your preference is still saved; reload the page to try again.";
      consentPanel.hidden = false;
    };
    document.head.append(tag);
    tagLoaded = true;
  }

  function recordPage() {
    const url = pageUrl(currentPage);
    const parameters = { page_location: url, page_title: document.title };
    if (previousPageUrl) parameters.page_referrer = previousPageUrl;
    window.gtag("config", measurementId, { ...parameters, send_page_view: false, update: true });
    send("page_view", parameters);
    previousPageUrl = url;
    if (currentPage === "demo") {
      send("demo_start");
      startTiming();
    }
  }

  function accrueTime() {
    if (!timing) return;
    const now = performance.now();
    pendingMilliseconds += Math.max(0, Math.min(now, lastActivity + idleLimit) - lastTick);
    lastTick = now;
  }

  function flushTime() {
    accrueTime();
    const milliseconds = Math.round(pendingMilliseconds);
    if (milliseconds > 0) {
      send("demo_active_time", { active_time_ms: milliseconds });
      pendingMilliseconds = 0;
    }
  }

  function startTiming() {
    if (!enabled || timing || currentPage !== "demo" || document.hidden) return;
    timing = true;
    lastTick = lastActivity = performance.now();
    timer = window.setInterval(flushTime, 15000);
  }

  function stopTiming(report = true) {
    if (!timing) return;
    if (report) flushTime();
    else pendingMilliseconds = 0;
    timing = false;
    window.clearInterval(timer);
    timer = null;
  }

  function removeAnalyticsCookies() {
    const domains = location.hostname.split(".");
    const cookies = document.cookie.split(";").map((cookie) => cookie.trim().split("=")[0]);
    cookies.filter((name) => name === "_ga" || name.startsWith("_ga_") || name === "_gid" || name.startsWith("_gat"))
      .forEach((name) => {
        const expired = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
        document.cookie = expired;
        for (let i = 0; i < domains.length - 1; i++) {
          document.cookie = `${expired}; domain=${domains.slice(i).join(".")}`;
        }
      });
  }

  function setEnabled(allow) {
    if (allow === enabled) return;
    if (allow) {
      enabled = true;
      loadTag();
      if (currentPage) recordPage();
    } else {
      stopTiming(false);
      enabled = false;
      window[`ga-disable-${measurementId}`] = true;
      previousPageUrl = null;
      removeAnalyticsCookies();
    }
  }

  function saveChoice(allow) {
    try {
      localStorage.setItem(storageKey, allow ? "accepted" : "declined");
    } catch (error) {
      console.error("Unable to save analytics preference.", error);
      status.textContent = "Your preference could not be saved. Analytics remains off; please enable browser storage and try again.";
      setEnabled(false);
      return;
    }
    status.textContent = "";
    setEnabled(allow);
    consentPanel.hidden = true;
  }

  document.querySelector("[data-analytics-accept]").addEventListener("click", () => saveChoice(true));
  document.querySelector("[data-analytics-decline]").addEventListener("click", () => saveChoice(false));
  document.querySelector("[data-analytics-settings]").addEventListener("click", () => {
    consentPanel.hidden = false;
    document.querySelector("[data-analytics-accept]").focus();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopTiming();
    else startTiming();
  });
  window.addEventListener("pagehide", stopTiming);
  window.addEventListener("pageshow", startTiming);
  ["pointerdown", "pointermove", "keydown", "scroll"].forEach((name) => {
    document.addEventListener(name, () => {
      if (!timing) return;
      accrueTime();
      lastActivity = performance.now();
    }, { passive: true });
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== storageKey) return;
    setEnabled(event.newValue === "accepted");
    consentPanel.hidden = event.newValue === "accepted" || event.newValue === "declined";
  });

  try {
    const choice = localStorage.getItem(storageKey);
    if (choice === "accepted") setEnabled(true);
    else consentPanel.hidden = choice === "declined";
  } catch (error) {
    console.error("Unable to read analytics preference.", error);
    status.textContent = "Your preference could not be read. Analytics is off; please enable browser storage to save a choice.";
    consentPanel.hidden = false;
  }

  return {
    event: send,
    pageChanged(page) {
      if (page === currentPage) return;
      stopTiming();
      currentPage = page;
      if (enabled) recordPage();
    }
  };
})();
