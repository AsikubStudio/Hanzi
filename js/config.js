// Konfiguracja synchronizacji profili (Firebase Firestore). Instrukcja: docs/FIREBASE.md.
// To są klucze publiczne (bezpieczeństwo zapewniają reguły bazy), więc można je trzymać w repozytorium.
// Puste pola = synchronizacja wyłączona, profile działają tylko na tym urządzeniu.
export const FIREBASE = {
  projectId: 'hanziapp-72e9d',
  apiKey: 'AIzaSyD0u34fh2ADuFDx0CEFdNEISgPji6MKO14',
};
// Pośrednik tłumaczeń (Cloudflare Worker z kluczem DeepL w sekretach). Instrukcja: docs/TLUMACZ.md.
// Sam adres nie jest tajny: bez kodu parowania i spoza adresu aplikacji pośrednik odmawia.
export const TRANSLATE_URL = 'https://bothanzi-tlumacz.shopifycontact3.workers.dev';
