# Spec: „Kto ma dziś imieniny?” — mała aplikacja Angular SSR

## Cel

Mały projekt edukacyjny, który pokazuje w jednej aplikacji wszystkie tryby renderowania Angular SSR (Server, Prerender, Client), inkrementalną hydrację, transfer cache i SEO. Ma być mały: da się go zrobić w jeden wieczór, nie ma backendu ani bazy danych.

## Stack

- Najnowszy stabilny Angular, standalone components, signals, nowa składnia control flow (`@if`, `@for`, `@defer`).
- `@angular/ssr` (projekt tworzony przez `ng new imieniny --ssr`).
- Bez NgModules, bez zewnętrznych bibliotek UI. Style: czysty SCSS, bez frameworka CSS.
- Zone-less change detection, jeśli aktualna wersja Angulara ma ją jako stabilną. W przeciwnym razie domyślna konfiguracja.
- Testy: domyślny runner, który generuje Angular CLI.

## Dane

Plik `public/data/imieniny.json` (serwowany statycznie i dostępny też na serwerze):

```json
{
  "01-01": ["Mieczysław", "Mieczysława", "Masław"],
  "01-02": ["Bazyli", "Grzegorz", "Makary"]
}
```

- Klucz: `MM-DD`, wartość: lista imion. Obejmuje cały rok, łącznie z 29 lutego.
- Wypełnij plik na podstawie ogólnodostępnego polskiego kalendarza imienin, ograniczając się do popularnych imion: 2–5 na dzień. Na końcu pracy wypisz w podsumowaniu, że dane trzeba ręcznie zweryfikować.
- Na tej podstawie skrypt `scripts/build-index.ts` (uruchamiany przed buildem przez `prebuild`) generuje `public/data/imiona.json`: mapę `slug → { imie, daty: string[] }`. Slug zawiera małe litery, bez polskich znaków, np. `mieczyslaw`.

## Trasy i tryby renderowania

Konfiguracja w `src/app/app.routes.server.ts`:

| Trasa | Tryb | Opis |
|---|---|---|
| `/` | `RenderMode.Server` | Imieniny na dziś + jutro. Renderowane przy każdym żądaniu. |
| `/imie/:slug` | `RenderMode.Prerender` + `getPrerenderParams` | Strona imienia: wszystkie daty imienin, najbliższa data, licznik „za X dni”. Parametry ze wszystkich slugów w `imiona.json`. |
| `/kalendarz/:miesiac` | `RenderMode.Prerender` + `getPrerenderParams` | Siatka miesiąca (`miesiac` = `01`–`12`), każde imię jest linkiem do `/imie/:slug`. |
| `/moje` | `RenderMode.Client` | Lista „moich” osób w `localStorage`. |
| `**` | `RenderMode.Server` | Strona 404 z poprawnym statusem HTTP 404 (przez `RESPONSE_INIT` / status w konfiguracji tras serwerowych). |

`/` przekierowuje nieznane slugi na 404, a nie na pustą stronę.

## Funkcje

### Strona główna `/`
- Nagłówek z dzisiejszą datą po polsku (np. „niedziela, 13 grudnia”) i listą imion.
- Sekcja „Jutro”.
- Na dole widget „Najbliższe imieniny z Twojej listy” w `@defer (hydrate on viewport)`. Czyta `localStorage` dopiero po hydracji. Na serwerze pokazuje placeholder.
- Pole wyszukiwania imienia z podpowiedziami (filtrowanie po `imiona.json`, bez diakrytyków), które przenosi do `/imie/:slug`. Pole nie musi działać przed hydracją, ale zachowaj event replay (domyślne `withEventReplay()`).

### Strona imienia `/imie/:slug`
- Imię, lista dat (np. „3 marca, 14 października”), najbliższa data z licznikiem dni.
- Licznik dni liczony po stronie klienta w `afterNextRender` (prerender go zamrozi). W HTML z prerenderu pokaż same daty.
- Przycisk „Dodaj do moich” (zapis do `localStorage`).
- Linki do kalendarza miesięcy, w których wypadają imieniny.

### Kalendarz `/kalendarz/:miesiac`
- Siatka dni z imionami, nawigacja poprzedni/następny miesiąc.
- Wyróżnienie dzisiejszego dnia tylko po stronie klienta (prerender nie wie, co jest „dziś”).

### Moje `/moje`
- Formularz: imię (z autouzupełnianiem z `imiona.json`) + opcjonalna etykieta („Kasia z pracy”).
- Lista posortowana po najbliższych imieninach, z licznikiem dni i usuwaniem.
- Cały stan w serwisie opartym na signalu, synchronizowanym z `localStorage`.

## Wymagania techniczne

1. **Strefa czasowa.** „Dziś” zawsze liczone w `Europe/Warsaw`, niezależnie od strefy serwera i przeglądarki. Jeden serwis `DzisService` / funkcja `dzisWarszawa()` na bazie `Intl.DateTimeFormat` z `timeZone: 'Europe/Warsaw'`. Pokryj testami przypadek, gdy UTC jest jeszcze „wczoraj”, a w Warszawie już „dziś” (np. 23:30 UTC).
2. **Dostęp do przeglądarki.** Żadnego bezpośredniego `localStorage`/`window` poza `afterNextRender` lub guardem `isPlatformBrowser`. Jeden `StorageService` z bezpiecznym fallbackiem na serwerze. Build SSR nie może rzucać `ReferenceError`.
3. **Pobieranie danych.** Dane przez `HttpClient` z `provideHttpClient(withFetch())`. Na serwerze używaj absolutnego URL-a lub odczytu pliku w zależności od kontekstu. Włączony transfer cache (`withHttpTransferCacheOptions`), żeby po hydracji nie było drugiego żądania. Zweryfikuj to w zakładce Network.
4. **Hydracja.** `provideClientHydration(withEventReplay(), withIncrementalHydration())`. Brak ostrzeżeń o hydration mismatch w konsoli. Wszystko, co zależy od „dziś” albo `localStorage`, renderuj tylko po stronie klienta.
5. **SEO.**
   - `Title` i `Meta` ustawiane per trasa (np. przez resolver lub `TitleStrategy`).
   - Strona imienia: `<title>Imieniny Mieczysława — kiedy?</title>`, description, `og:title`, `og:description`, `og:url`, `link rel=canonical`.
   - Strona główna: tytuł z dzisiejszymi imionami.
   - `sitemap.xml` generowany przez skrypt z listy slugów i miesięcy (do `public/`), plus `robots.txt`.
6. **Cache na serwerze.** W `server.ts` dla `/` nagłówek `Cache-Control: public, max-age=300`. Pliki z prerenderu i statyczne assety z długim cache.
7. **Dostępność.** Semantyczny HTML (`main`, `nav`, `time datetime="..."`), etykiety pól formularza, widoczny focus, poprawny kontrast.
8. **Język.** `<html lang="pl">`, `LOCALE_ID` = `pl`, polskie formaty dat przez `DatePipe`/`Intl`.

## Struktura (proponowana)

```
src/app/
  core/        dzis.service.ts, storage.service.ts, imieniny-data.service.ts, seo.service.ts
  pages/       home/, imie/, kalendarz/, moje/, not-found/
  shared/      search-box/, name-chip/, countdown/
  app.routes.ts
  app.routes.server.ts
  app.config.ts
  app.config.server.ts
scripts/       build-index.ts, build-sitemap.ts
public/data/   imieniny.json, imiona.json (generowany)
```

## Testy (minimum)

- `dzisWarszawa()`: granice doby, przełom roku, 29 lutego w roku nieprzestępnym (np. imieniny z 29.02 pokazywane 28.02 lub pomijane: wybierz jedno i opisz w README).
- Obliczanie „najbliższej daty” i liczby dni (przełom roku).
- Tworzenie slugów (polskie znaki, wielkość liter).
- `StorageService` na platformie serwerowej nie rzuca błędu.

## Kryteria akceptacji

- `npm run build` przechodzi, w outpucie są prerenderowane strony dla wszystkich imion i 12 miesięcy.
- `npm run serve:ssr:imieniny` (lub odpowiednik z wygenerowanego `package.json`) serwuje `/` z aktualnymi imionami w źródle HTML (widoczne w „Wyświetl źródło”, nie tylko po JS).
- Nieznany slug zwraca HTTP 404.
- Brak błędów i ostrzeżeń hydracji w konsoli.
- Po hydracji strony głównej brak ponownego żądania o `imieniny.json`.
- Lighthouse (mobile): SEO i Accessibility ≥ 95.
- README: jak uruchomić, krótka tabela tras z trybami renderowania i dlaczego każda ma taki tryb, notka o weryfikacji danych.

## Poza zakresem

Logowanie, backend, baza danych, powiadomienia push, PWA, i18n inne niż polski, deploy (opcjonalnie na koniec: wskazówki dla Node na Render/Fly albo podobnym hostingu, bez konfigurowania).

## Sposób pracy

Pracuj etapami i commituj po każdym:
1. Szkielet projektu + dane + skrypty generujące.
2. Serwisy core + testy strefy czasowej.
3. Strony i trasy z trybami renderowania.
4. Hydracja, transfer cache, widget z `@defer`.
5. SEO, sitemap, nagłówki cache, 404.
6. Przegląd kryteriów akceptacji + README.
