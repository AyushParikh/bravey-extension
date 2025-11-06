// This script runs in the isolated content script context
// and injects the interceptor into the main page context

(function () {
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("interceptor.js");
  script.onload = function () {
    this.remove();
  };

  // Inject before any other scripts run
  (document.head || document.documentElement).appendChild(script);
})();
