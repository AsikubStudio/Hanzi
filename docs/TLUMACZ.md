# Tłumacz zdań (DeepL przez Cloudflare Worker)

Aplikacja nie ma własnego serwera, a klucza DeepL nie wolno trzymać w jej kodzie (każdy może go podejrzeć).
Dlatego tłumaczenia idą przez mały pośrednik w Cloudflare, który zna klucz i wpuszcza tylko zapytania
z adresu aplikacji, które znają Wasz kod parowania. Kod pośrednika: `tools/translate-worker.js`.

## Jednorazowa konfiguracja (ok. 10 minut)

1. Załóż darmowe konto na <https://dash.cloudflare.com/sign-up> (bez karty).
2. W panelu: **Workers & Pages → Create → Create Worker**. Nazwa np. `bothanzi-tlumacz`, potem **Deploy**.
3. **Edit code**: usuń przykładowy kod, wklej całą zawartość `tools/translate-worker.js`, kliknij **Deploy**.
4. Wróć do Workera: **Settings → Variables and Secrets → Add**:
   - `DEEPL_KEY`, typ **Secret**: Twój klucz DeepL API (wpisujesz go tylko tutaj, nigdzie indziej).
   - `ROOM_CODE`, typ **Secret**: kod parowania z aplikacji (Ustawienia → Synchronizacja, np. `ABCD-EFGH-IJKL`).
   - `ALLOWED_ORIGINS`, typ **Text**: adres aplikacji bez ukośnika na końcu, np. `https://asikubstudio.github.io`.
   Zapisz (**Deploy** / **Save**).
5. Skopiuj adres Workera (np. `https://bothanzi-tlumacz.twoja-nazwa.workers.dev`). Ten adres nie jest tajny:
   wpisuje się go do `js/config.js` jako `translateUrl`.

## Bezpieczeństwo i limity

- Klucz DeepL jest tylko w sekretach Cloudflare. Nie ma go w repozytorium ani w aplikacji.
- Bez kodu parowania i z innego adresu niż aplikacja pośrednik odmawia (403).
- Jedno zapytanie to najwyżej 500 znaków. Darmowy DeepL daje 500 000 znaków miesięcznie; po wyczerpaniu
  aplikacja pokaże komunikat o limicie.
- Jeśli zmienicie kod parowania, zmień też `ROOM_CODE` w Cloudflare.
- Klucz można w każdej chwili unieważnić i wygenerować nowy w panelu DeepL (Account → API Keys).
