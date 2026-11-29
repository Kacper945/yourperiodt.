// PRESENTATION NOTE: Manages GDPR cookie consent using browser localStorage.
// When Google Analytics 4 is ready, paste the Measurement ID below so tracking
// ONLY activates after explicit user consent.

const GA4_MEASUREMENT_ID = ""; // Example later: "G-XXXXXXXXXX"

// PRESENTATION NOTE: GoatCounter = cookieless, privacy-friendly visit counter.
// It stores nothing on the visitor's device and collects no personal data, so it
// runs for EVERY visitor (no consent needed) and gives us complete visit numbers.
// GA4 above stays optional and only loads after "Akceptuję".
// Change this to the code you chose at goatcounter.com (dashboard: https://CODE.goatcounter.com).
const GOATCOUNTER_CODE = "yourperiodt";

function loadGoatCounter() {
  if (!GOATCOUNTER_CODE) return;
  const gc = document.createElement("script");
  gc.async = true;
  gc.src = "https://gc.zgo.at/count.js";
  gc.setAttribute("data-goatcounter", `https://${GOATCOUNTER_CODE}.goatcounter.com/count`);
  document.body.appendChild(gc);
}

function loadGoogleAnalytics() {
  // PRESENTATION NOTE: Guard clause prevents loading GA4 until a real ID is added.
  if (!GA4_MEASUREMENT_ID) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", GA4_MEASUREMENT_ID);
}

document.addEventListener("DOMContentLoaded", () => {
  loadGoatCounter(); // cookieless — independent of the cookie banner choice

  const banner = document.getElementById("cookie-banner");
  const acceptBtn = document.getElementById("cookie-accept");
  const declineBtn = document.getElementById("cookie-decline");

  // PRESENTATION NOTE: Check if the visitor has already accepted or declined cookies.
  const consent = localStorage.getItem("yourperiodt_cookie_consent");

  if (!consent && banner) {
    banner.style.display = "flex";
  } else if (consent === "accepted") {
    loadGoogleAnalytics();
  }

  if (acceptBtn) {
    acceptBtn.addEventListener("click", () => {
      localStorage.setItem("yourperiodt_cookie_consent", "accepted");
      banner.style.display = "none";
      loadGoogleAnalytics();
    });
  }

  if (declineBtn) {
    declineBtn.addEventListener("click", () => {
      localStorage.setItem("yourperiodt_cookie_consent", "declined");
      banner.style.display = "none";
    });
  }
});

// PRESENTATION NOTE: Helper function used on the Privacy Policy page so users (and graders)
// can re-open the cookie banner at any time.
function resetCookieConsent() {
  localStorage.removeItem("yourperiodt_cookie_consent");
  location.reload();
}