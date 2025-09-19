import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Import JSON files
import en from "./languages/en.json";
import es from "./languages/es.json";
import ht from "./languages/ht.json";
import pt from "./languages/pt.json";

i18n
  .use(LanguageDetector) // detect user language
  .use(initReactI18next) // hook into react
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es },
      ht: { translation: ht },
      pt: { translation: pt }
    },
    fallbackLng: "en", // fallback if lang not found
    debug: true,
    interpolation: {
      escapeValue: false // React already protects from XSS
    },
    detection: {
      order: ["localStorage", "cookie", "navigator", "htmlTag"],
      caches: ["localStorage"] // store user choice
    }
  });

export default i18n;
