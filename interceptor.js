// This script runs in the main page context
(function () {
  "use strict";

  console.log("Bravey interceptor loaded");

  // Function to check for SPAM
  function containsSpam(body) {
    try {
      const bodyString = typeof body === "string" ? body : JSON.stringify(body);
      const jsonData = JSON.parse(bodyString);

      if (jsonData.messages && Array.isArray(jsonData.messages)) {
        for (const message of jsonData.messages) {
          if (message.content?.parts && Array.isArray(message.content.parts)) {
            for (const part of message.content.parts) {
              if (typeof part === "string" && part.includes("SPAM")) {
                return true;
              }
            }
          }
        }
      }
    } catch (e) {
      console.error("Error checking for spam:", e);
    }
    return false;
  }

  // Target URL we care about
  const TARGET_URL = "https://chatgpt.com/backend-api/f/conversation";

  // Helper function to get URL string from various formats
  function getUrlString(url) {
    if (typeof url === "string") {
      return url;
    }
    if (url instanceof Request) {
      return url.url;
    }
    if (url instanceof URL) {
      return url.href;
    }
    return String(url);
  }

  // Intercept fetch requests
  const originalFetch = window.fetch;
  window.fetch = function (...args) {
    const [url, options = {}] = args;
    const urlString = getUrlString(url);
    const isTargetRequest = urlString === TARGET_URL;

    // Only process our specific URL
    if (!isTargetRequest) {
      return originalFetch.apply(this, args);
    }

    // Check for SPAM in the target request
    if (options.body && containsSpam(options.body)) {
      console.log("=== REQUEST BLOCKED - SPAM DETECTED ===");
      console.log("URL:", urlString);
      console.log("Body:", options.body);
      console.log("=======================================");

      alert("🛡️ Bravey: Request blocked - Message contains SPAM!");
      return Promise.reject(new Error("Request blocked: SPAM detected"));
    }

    console.log("=== FETCH REQUEST ===");
    console.log("URL:", urlString);
    console.log("Body:", options.body);
    console.log("=====================");

    return originalFetch.apply(this, args).then((response) => {
      console.log("=== FETCH RESPONSE ===");
      console.log("URL:", urlString);
      console.log("Status:", response.status);
      console.log("======================");
      return response;
    });
  };

  // Intercept XMLHttpRequest
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (method, url) {
    this._method = method;
    this._url = getUrlString(url);
    return originalOpen.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function (body) {
    const isTargetRequest = this._url === TARGET_URL;

    // Only process our specific URL
    if (!isTargetRequest) {
      return originalSend.apply(this, arguments);
    }

    // Check for SPAM in the target request
    if (body && containsSpam(body)) {
      console.log("=== REQUEST BLOCKED - SPAM DETECTED ===");
      console.log("URL:", this._url);
      console.log("Body:", body);
      console.log("=======================================");

      alert("🛡️ Bravey: Request blocked - Message contains SPAM!");

      // Trigger error event instead of sending
      const errorEvent = new Event("error");
      this.dispatchEvent(errorEvent);
      return;
    }

    console.log("=== XHR REQUEST ===");
    console.log("URL:", this._url);
    console.log("Method:", this._method);
    console.log("Body:", body || "No body");
    console.log("===================");

    this.addEventListener("load", function () {
      console.log("=== XHR RESPONSE ===");
      console.log("URL:", this._url);
      console.log("Status:", this.status);
      console.log("Response:", this.responseText?.substring(0, 200));
      console.log("====================");
    });

    return originalSend.apply(this, arguments);
  };

  console.log("Bravey interceptor initialized successfully");
})();
