import { isPlatformServer } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  inject,
  input,
  makeStateKey,
  PLATFORM_ID,
  signal,
  TransferState,
} from '@angular/core';
import { Router } from '@angular/router';
import { dodajDni, formatujDzien, formatujDzienRoku, nazwaDniaTygodnia } from '../../core/daty';
import { DzisService } from '../../core/dzis.service';
import { ImieninyDataService, imionaNaDzien } from '../../core/imieniny-data.service';
import { KalendarzImienin } from '../../core/imieniny.model';
import { SeoService } from '../../core/seo.service';
import { utworzSlug } from '../../core/slug';
import { NameChip } from '../../shared/name-chip/name-chip';
import { SearchBox } from '../../shared/search-box/search-box';
import { NajblizszeZListy } from './najblizsze-z-listy/najblizsze-z-listy';

const DZIS_SERWERA = makeStateKey<string>('dzis');

@Component({
  selector: 'app-home',
  imports: [NajblizszeZListy, NameChip, SearchBox],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly router = inject(Router);
  private readonly dane = inject(ImieninyDataService);
  private readonly dzisService = inject(DzisService);

  readonly kalendarz = input.required<KalendarzImienin>();

  private readonly dzis = signal(this.poczatkoweDzis());
  protected readonly szukane = signal('');
  protected readonly nieznane = signal('');

  protected readonly dzisiaj = computed(() => this.opiszDzien(this.dzis()));
  protected readonly jutro = computed(() => this.opiszDzien(dodajDni(this.dzis(), 1)));

  constructor() {
    // HTML mógł poleżeć w cache przez północ, więc po hydracji sprawdzamy datę jeszcze raz.
    afterNextRender(() => this.dzis.set(this.dzisService.dzis()));

    const seo = inject(SeoService);
    effect(() => {
      const { data, imiona } = this.dzisiaj();
      const lista = imiona.join(', ');
      seo.ustaw({
        tytul: `Imieniny dziś: ${lista}`,
        opis: `Dziś jest ${data}. Imieniny obchodzą: ${lista}. Sprawdź, kto świętuje jutro, i znajdź datę imienin dowolnej osoby.`,
        sciezka: '/',
      });
    });
  }

  protected przejdz(slug: string): void {
    void this.router.navigate(['/imie', slug]);
  }

  /** Enter bez wybranej podpowiedzi: przechodzi tylko przy dokładnym trafieniu. */
  protected szukaj(): void {
    const tekst = this.szukane().trim();
    const slug = utworzSlug(tekst);
    if (!slug) return;
    this.dane.czyIstnieje(slug).subscribe((istnieje) => {
      if (istnieje) this.przejdz(slug);
      else this.nieznane.set(tekst);
    });
  }

  /** Przy hydracji bierze datę użytą przez serwer, żeby DOM zgadzał się z jego HTML-em. */
  private poczatkoweDzis(): string {
    const stan = inject(TransferState);
    const dzis = stan.get(DZIS_SERWERA, null) ?? this.dzisService.dzis();
    if (isPlatformServer(inject(PLATFORM_ID))) stan.set(DZIS_SERWERA, dzis);
    return dzis;
  }

  private opiszDzien(dzien: string) {
    return {
      dzien,
      data: formatujDzien(dzien),
      dzienTygodnia: nazwaDniaTygodnia(dzien),
      numer: Number(dzien.slice(8)),
      miesiac: formatujDzienRoku(dzien.slice(5)).split(' ')[1],
      imiona: imionaNaDzien(this.kalendarz(), dzien),
    };
  }
}
