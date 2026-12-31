(function () {
  "use strict";

  const words = {
    om: {
      home: "Gara Fuula Jalqabaatti",
      navHome: "Mana",
      topics: "Matadureewwan",
      community: "Marii Hawaasaa",
      articles: "Barreeffamoota",
      videos: "Viidiyoowwan",
      documents: "Kuusaa Galmeewwanii",
      blog: "Blog / Barreeffamoota Haaraa",
      professionals: "Ogeessota Fayyaa",
      about: "Waa'ee Keenya",
      contact: "Nu Qunnamaa",
      account: "Account Koo",
      donate: "Deeggarsa",
      admin: "Bulchiinsa",
      professionalAdmin: "Bulchiinsa Ogeessotaa",
      privacy: "Iccitii",
      language: "Afaan"
    },
    en: {
      home: "Return to Home",
      navHome: "Home",
      topics: "Topics",
      community: "Community Chat",
      articles: "Articles",
      videos: "Videos",
      documents: "Document Library",
      blog: "Blog / New Articles",
      professionals: "Health Professionals",
      about: "About Us",
      contact: "Contact Us",
      account: "My Account",
      donate: "Support",
      admin: "Admin",
      professionalAdmin: "Professional Admin",
      privacy: "Privacy",
      language: "Language"
    },
    am: {
      home: "ወደ መነሻ ገጽ ተመለስ",
      navHome: "መነሻ",
      topics: "ርዕሶች",
      community: "የማህበረሰብ ውይይት",
      articles: "ጽሑፎች",
      videos: "ቪዲዮዎች",
      documents: "የሰነዶች ማከማቻ",
      blog: "ብሎግ / አዳዲስ ጽሑፎች",
      professionals: "የጤና ባለሙያዎች",
      about: "ስለ እኛ",
      contact: "ያግኙን",
      account: "የእኔ መለያ",
      donate: "ድጋፍ",
      admin: "አስተዳደር",
      professionalAdmin: "የባለሙያዎች አስተዳደር",
      privacy: "ግላዊነት",
      language: "ቋንቋ"
    }
  };

  const languageOptions = [
    ["om", "Afaan Oromoo"],
    ["en", "English"],
    ["am", "አማርኛ"]
  ];

  function getSavedLanguage() {
    try {
      const value = localStorage.getItem("oh_language") || "om";
      return words[value] ? value : "om";
    } catch (error) {
      return "om";
    }
  }

  function getNavKey(anchor) {
    const raw = anchor.getAttribute("href") || "";
    if (!raw || raw.startsWith("javascript:") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return null;

    let url;
    try {
      url = new URL(raw, window.location.href);
    } catch (error) {
      return null;
    }

    const path = url.pathname.split("/").filter(Boolean).pop() || "index.html";
    const hash = (url.hash || "").replace(/^#/, "");

    if ((path === "index.html" || path === "") && hash) {
      return ({
        home: "navHome",
        topics: "topics",
        "community-chat": "community",
        articles: "articles",
        about: "about",
        contact: "contact"
      })[hash] || null;
    }

    if (path === "index.html" || path === "") return "navHome";
    return ({
      "videos.html": "videos",
      "documents.html": "documents",
      "blog.html": "blog",
      "professionals.html": "professionals",
      "professional.html": "professionals",
      "account.html": "account",
      "donation.html": "donate",
      "admin.html": "admin",
      "professional-admin.html": "professionalAdmin",
      "privacy.html": "privacy"
    })[path] || null;
  }

  function updateMenu(language) {
    const dictionary = words[language] || words.om;
    document.querySelectorAll("header a, nav a").forEach(anchor => {
      const key = getNavKey(anchor);
      if (!key || !dictionary[key]) return;
      anchor.dataset.ohnNavKey = key;
      const backText = anchor.querySelector("#backText");
      if (backText) {
        backText.textContent = dictionary[key];
      } else if (anchor.children.length === 0) {
        anchor.textContent = dictionary[key];
      }
    });

    const homeLabel = document.querySelector("#ohnHomeButton [data-ohn-home-label]");
    if (homeLabel) homeLabel.textContent = dictionary.home;
    applyTheme(document.documentElement.getAttribute("data-ohn-theme") || getTheme());
  }

  function makeLanguageSelector() {
    let selector = document.getElementById("languageSelect") || document.getElementById("policyLanguage");
    if (selector) return selector;

    selector = document.createElement("select");
    selector.id = "ohnGlobalLanguageSelect";
    selector.setAttribute("aria-label", "Choose language");
    selector.className = "ohn-global-language";
    languageOptions.forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      selector.appendChild(option);
    });
    document.body.appendChild(selector);
    selector.addEventListener("change", () => {
      const language = words[selector.value] ? selector.value : "om";
      try { localStorage.setItem("oh_language", language); } catch (error) {}
      document.documentElement.lang = language;
      updateMenu(language);
      document.dispatchEvent(new CustomEvent("oh-language-changed", { detail: { language } }));
    });
    return selector;
  }

  function addStyles() {
    if (document.getElementById("ohn-global-navigation-styles")) return;
    const style = document.createElement("style");
    style.id = "ohn-global-navigation-styles";
    style.textContent = `
      #ohnHomeButton {
        position: fixed;
        right: max(16px, env(safe-area-inset-right));
        bottom: max(18px, env(safe-area-inset-bottom));
        z-index: 10020;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        max-width: min(260px, calc(100vw - 32px));
        padding: 12px 17px;
        border: 1px solid rgba(255,255,255,.3);
        border-radius: 999px;
        background: linear-gradient(135deg,#0879bd,#07518b);
        color: #fff !important;
        box-shadow: 0 8px 24px rgba(7,81,139,.28);
        font: 700 13px/1.2 Arial,sans-serif;
        text-decoration: none !important;
        white-space: nowrap;
        -webkit-tap-highlight-color: transparent;
      }
      #ohnHomeButton span:first-child {font-size:18px;line-height:1}
      #ohnHomeButton:focus-visible,.ohn-global-language:focus-visible {outline:3px solid #f6c453;outline-offset:3px}
      .ohn-global-language {
        position: fixed;
        top: max(12px, env(safe-area-inset-top));
        right: max(12px, env(safe-area-inset-right));
        z-index: 10019;
        width: auto;
        max-width: 150px;
        padding: 9px 10px;
        border: 1px solid #d7e5f0;
        border-radius: 10px;
        background: rgba(255,255,255,.97);
        color: #174d75;
        box-shadow: 0 4px 16px rgba(20,65,100,.12);
        font: 600 12px Arial,sans-serif;
      }
      @media(max-width:520px) {
        #ohnHomeButton {padding:11px 14px;font-size:12px}
        .ohn-global-language {top:10px;right:10px;max-width:132px;padding:8px;font-size:11px}
      }
      @media(prefers-reduced-motion:reduce) {#ohnHomeButton{transition:none}}
    `;
    document.head.appendChild(style);
  }


  const themeWords = {
    om: { light: "Ifa", dark: "Dukkanaa", switchToLight: "Gara Light Mode jijjiiri", switchToDark: "Gara Dark Mode jijjiiri" },
    en: { light: "Light", dark: "Dark", switchToLight: "Switch to Light Mode", switchToDark: "Switch to Dark Mode" },
    am: { light: "ብርሃን", dark: "ጨለማ", switchToLight: "ወደ ብርሃን ሁነታ ቀይር", switchToDark: "ወደ ጨለማ ሁነታ ቀይር" }
  };

  function addThemeStylesheet() {
    if (document.getElementById("ohn-theme-stylesheet")) return;
    const link = document.createElement("link");
    link.id = "ohn-theme-stylesheet";
    link.rel = "stylesheet";
    link.href = "theme.css";
    document.head.appendChild(link);
  }

  function getTheme() {
    try {
      const saved = localStorage.getItem("ohn_theme");
      return saved === "dark" ? "dark" : "light";
    } catch (error) { return "light"; }
  }

  function applyTheme(theme) {
    const selected = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-ohn-theme", selected);
    const button = document.getElementById("ohnThemeButton");
    const language = words[getSavedLanguage()] ? getSavedLanguage() : "om";
    const labels = themeWords[language] || themeWords.om;
    if (button) {
      button.textContent = (selected === "dark" ? "☀ " + labels.light : "☾ " + labels.dark);
      button.setAttribute("aria-label", selected === "dark" ? labels.switchToLight : labels.switchToDark);
      button.setAttribute("title", selected === "dark" ? labels.switchToLight : labels.switchToDark);
      button.setAttribute("aria-pressed", String(selected === "dark"));
    }
  }

  function addThemeButton() {
    if (document.getElementById("ohnThemeButton")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.id = "ohnThemeButton";
    button.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-ohn-theme") === "dark" ? "light" : "dark";
      try { localStorage.setItem("ohn_theme", next); } catch (error) {}
      applyTheme(next);
    });
    document.body.appendChild(button);
    applyTheme(getTheme());
  }

  window.addEventListener("storage", event => {
    if (event.key === "ohn_theme") applyTheme(event.newValue === "dark" ? "dark" : "light");
  });

  function init() {
    addStyles();
    addThemeStylesheet();

    const pageName = window.location.pathname.split("/").filter(Boolean).pop() || "index.html";
    const homeHref = (pageName === "index.html" || pageName === "") ? "#home" : "index.html#home";

    if (!document.getElementById("ohnHomeButton")) {
      const home = document.createElement("a");
      home.id = "ohnHomeButton";
      home.href = homeHref;
      home.setAttribute("aria-label", "Return to the Oromo Health home page");
      home.innerHTML = '<span aria-hidden="true">⌂</span><span data-ohn-home-label>Gara Fuula Jalqabaatti</span>';
      document.body.appendChild(home);
    }

    addThemeButton();

    const language = getSavedLanguage();
    const selector = makeLanguageSelector();
    selector.value = language;
    document.documentElement.lang = language;
    updateMenu(language);

    selector.addEventListener("change", () => {
      const selected = words[selector.value] ? selector.value : "om";
      updateMenu(selected);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
