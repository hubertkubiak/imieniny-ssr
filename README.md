<div align="center">

<img src="public/favicon.svg" width="72" alt="">

# Kto ma dziś imieniny?

Mała aplikacja w Angularze, która na jednym przykładzie pokazuje wszystkie tryby renderowania SSR, inkrementalną hydrację, transfer cache i SEO.

<img src="https://skillicons.dev/icons?i=angular,ts,scss,html,nodejs,express,vitest" alt="Angular, TypeScript, SCSS, HTML, Node.js, Express, Vitest">

![Angular 22](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Node 24](https://img.shields.io/badge/Node-24-5FA04E?logo=nodedotjs&logoColor=white)
![Lighthouse SEO 100](https://img.shields.io/badge/Lighthouse%20SEO-100-F44B21?logo=lighthouse&logoColor=white)
![Lighthouse dostępność 100](https://img.shields.io/badge/Lighthouse%20dost%C4%99pno%C5%9B%C4%87-100-F44B21?logo=lighthouse&logoColor=white)

<img src="docs/dzis.png" width="820" alt="Strona główna: kartka z datą 13 grudnia, dzisiejsze imiona Łucja i Otylia, jutrzejsze imiona i wyszukiwarka">

</div>

## Uruchomienie

Potrzebujesz Node 24.15 lub nowszego (działa też 22.22.3+).

```bash
npm install
npm start                     # wersja deweloperska: http://localhost:4200

npm run build                 # build z prerenderem 551 stron
npm run serve:ssr:imieniny    # serwer produkcyjny: http://localhost:4000

npm test
```

`npm start`, `npm run build` i `npm test` najpierw same generują `names.json`, `sitemap.xml` i `robots.txt`. Tych plików nie ma w repozytorium.

## Trasy i tryby renderowania

| Trasa | Tryb | Dlaczego |
|---|---|---|
| `/` | Server | Treść zmienia się codziennie. Prerender pokazywałby imiona z dnia buildu. |
| `/imie/:slug` | Prerender | Daty imienin się nie zmieniają, więc 539 stron powstaje raz, w trakcie buildu. |
| `/kalendarz/:month` | Prerender | To samo: 12 stałych stron. |
| `/kalendarz` | Server | Tylko przekierowanie na bieżący miesiąc. |
| `/moje` | Client | Lista jest w `localStorage`, serwer nie ma do niej dostępu. |
| `**` | Server | Strona błędu z prawdziwym statusem HTTP 404. |

Nieznane imię, np. `/imie/nieznane`, też zwraca 404. Guard `canMatch` nie dopasowuje wtedy trasy i żądanie trafia do `**`.

## Zrzuty ekranu

| Kalendarz | Moje imieniny |
|---|---|
| ![Siatka grudnia z wyróżnionym dzisiejszym dniem](docs/kalendarz.png) | ![Lista osób posortowana po najbliższych imieninach](docs/moje.png) |

## Jak to działa

**Strefa czasowa.** „Dziś” jest zawsze liczone w `Europe/Warsaw`, bez względu na strefę serwera i przeglądarki. Odpowiada za to `todayInWarsaw()` w [`dates.ts`](src/app/core/dates.ts).

**Hydracja.** Strony z prerenderu nie wiedzą, jaki jest dzień, więc licznik „za X dni” i wyróżnienie dzisiejszej daty pojawiają się dopiero po hydracji ([`after-hydration.ts`](src/app/core/after-hydration.ts)). Strona główna przekazuje przeglądarce datę użytą przez serwer, a potem sprawdza ją ponownie. Dzięki temu HTML z cache nie pokazuje po północy wczorajszych imion.

**Widget z listą.** Blok `@defer (hydrate on viewport)` hydratuje się, gdy użytkownik do niego przewinie. Dopiero wtedy czyta `localStorage`.

**Dane na serwerze.** Serwer czyta JSON z dysku zamiast wysyłać żądanie do samego siebie ([`server-file-backend.ts`](src/app/server-file-backend.ts)). Odpowiedź trafia do transfer cache, więc przeglądarka nie pobiera danych drugi raz. Kosztem jest około 30 kB danych w HTML-u każdej strony imienia.

**29 lutego.** W latach nieprzestępnych imieniny z 29 lutego są pokazywane 28 lutego, na stronie głównej i w licznikach.

**Cache.**

| Zasób | `Cache-Control` |
|---|---|
| `/` | 5 minut |
| Strony z prerenderu, dane, `sitemap.xml` | 1 dzień |
| Pliki JS i CSS z hashem w nazwie | rok, `immutable` |
| `/moje`, przekierowania, 404 | `no-cache` |

Strony z prerenderu nie mają rocznego cache, bo ich HTML wskazuje na pliki JS z konkretnego buildu. Po wdrożeniu nowej wersji stary HTML odwoływałby się do plików, których już nie ma.

**Angular 22 a specyfikacja.** [`spec.md`](spec.md) wymienia `withFetch()` i `withIncrementalHydration()`. W wersji 22 obie funkcje są przestarzałe, bo włączają coś, co działa domyślnie, więc kod ich nie używa.

## Struktura

```
src/app/
  core/      daty, odmiana imion, dane, localStorage, SEO
  pages/     home, name-details, calendar, my-list, not-found
  shared/    wyszukiwarka, link z imieniem, licznik dni
scripts/     generowanie indeksu imion, sitemap.xml i robots.txt
public/data/imieniny.json    źródło danych
```

## ⚠️ Dane wymagają weryfikacji

Plik [`imieniny.json`](public/data/imieniny.json) został przygotowany przez model językowy na podstawie popularnego polskiego kalendarza imienin i nie był porównany z żadnym źródłem. Przed publicznym użyciem sprawdź go ręcznie. Skrypt pilnuje tylko formatu: 366 dni, od 2 do 5 imion na dzień.

Dopełniacz w tytułach („Imieniny Łucji”) tworzą reguły z [`declension.ts`](src/app/core/declension.ts). Po dodaniu nietypowego imienia sprawdź, czy nie potrzebuje wyjątku.

## Wdrożenie

Aplikacja potrzebuje hostingu z Node, np. Render albo Fly.io.

1. Ustaw swoją domenę w [`site.ts`](src/app/core/site.ts). Trafia do `canonical`, Open Graph i `sitemap.xml`.
2. Build: `npm ci && npm run build`. Start: `npm run serve:ssr:imieniny`.
3. Ustaw zmienną `NG_ALLOWED_HOSTS` na swoją domenę, np. `imieniny.pl`. Bez niej Angular odpowiada na żądania błędem 400.

Port ustawia zmienna `PORT` (domyślnie 4000).
