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

// =====================================================================
// PRE-SALE SIGN-UP + COUNTER
// PRESENTATION NOTE: Emails go straight to our Google Form (stored in a private Google
// Sheet). The counter reads ONE published cell (the total), never the emails.
// Fill in the 4 values below — until then the form shows "Zapisy ruszą wkrótce".
// =====================================================================
const PRESALE = {
  // 1) Form link with /formResponse at the end, e.g.
  //    "https://docs.google.com/forms/d/e/1FAIpQLS.../formResponse"
  formAction: "https://docs.google.com/forms/d/e/1FAIpQLSdBwXoPjoG0OPvl1cIUIl1Xz8Hv74Pht00kMpZdMI-aeW1q4g/formResponse",
  // 2) Field IDs from the form's pre-filled link, e.g. "entry.123456789"
  emailEntry: "entry.760584488",
  consentEntry: "entry.1904726094",
  // 3) Exact text of the consent checkbox option in the Google Form
  consentValue: "Tak",
  // 4) Published CSV link of the tab that holds only the count, e.g.
  //    "https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?gid=123&single=true&output=csv"
  countCsv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRO_bJs9gsLeEE4j35HvTkafVHlBEKn-_U_ztTki8BbRJQqg85Yax2GZJqeA2V5I-Sikx7y5z6H0dYT/pub?gid=1809332661&single=true&output=csv",
  // Counter stays hidden until there are at least this many REAL sign-ups
  minToShow: 20,
};

function polishPeopleLabel(n) {
  const last = n % 10, lastTwo = n % 100;
  if (n === 1) return "osoba czeka na przedsprzedaż";
  if (last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return "osoby czekają na przedsprzedaż";
  return "osób czeka na przedsprzedaż";
}

let presaleCount = null;

function showPresaleCount(n) {
  const box = document.getElementById("presale-count");
  if (!box || !Number.isFinite(n) || n < PRESALE.minToShow) return;
  document.getElementById("presale-number").textContent = n.toLocaleString("pl-PL");
  document.getElementById("presale-label").textContent = polishPeopleLabel(n);
  box.hidden = false;
}

function loadPresaleCount() {
  if (!PRESALE.countCsv || !document.getElementById("presale-count")) return;
  fetch(PRESALE.countCsv, { cache: "no-store" })
    .then((r) => r.text())
    .then((text) => {
      const n = parseInt(text.replace(/[^0-9]/g, ""), 10);
      if (Number.isFinite(n)) { presaleCount = n; showPresaleCount(n); }
    })
    .catch(() => { /* counter is optional — fail silently */ });
}

function setupPresaleForm() {
  const form = document.getElementById("presale-form");
  if (!form) return;
  const email = document.getElementById("presale-email");
  const consent = document.getElementById("presale-consent");
  const submit = document.getElementById("presale-submit");
  const msg = document.getElementById("presale-msg");
  const configured = PRESALE.formAction && PRESALE.emailEntry && PRESALE.consentEntry;

  if (!configured) {
    submit.disabled = true;
    submit.style.opacity = "0.6";
    msg.textContent = "Zapisy ruszą wkrótce.";
    return;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    msg.classList.remove("error");
    if (!email.value || !email.checkValidity()) {
      msg.textContent = "Wpisz poprawny adres e-mail.";
      msg.classList.add("error");
      email.focus();
      return;
    }
    if (!consent.checked) {
      msg.textContent = "Zaznacz zgodę, żebyśmy mogli się z Tobą skontaktować.";
      msg.classList.add("error");
      return;
    }
    const data = new FormData();
    data.append(PRESALE.emailEntry, email.value.trim());
    data.append(PRESALE.consentEntry, PRESALE.consentValue);
    submit.disabled = true;

    // Google Forms does not send a readable reply to other sites ("no-cors"),
    // so a sent request is treated as success.
    fetch(PRESALE.formAction, { method: "POST", mode: "no-cors", body: data })
      .then(() => {
        form.reset();
        msg.textContent = "Dziękujemy! Jesteś na liście — damy znać, jeśli produkt powstanie.";
        if (window.goatcounter && window.goatcounter.count) {
          window.goatcounter.count({ path: "presale-signup", title: "Zapis na przedsprzedaż", event: true });
        }
        if (presaleCount !== null) { presaleCount += 1; showPresaleCount(presaleCount); }
      })
      .catch(() => {
        msg.textContent = "Coś poszło nie tak. Spróbuj ponownie za chwilę.";
        msg.classList.add("error");
      })
      .finally(() => { submit.disabled = false; });
  });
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
  setupPresaleForm();
  loadPresaleCount();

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