import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form, FormField, maxLength, submit, validate } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { formatujDzien } from '../../core/daty';
import { DzisService } from '../../core/dzis.service';
import { ImieninyDataService } from '../../core/imieniny-data.service';
import { MojeService } from '../../core/moje.service';
import { OsobaZData, posortujPoDacie } from '../../core/najblizsze';
import { SeoService } from '../../core/seo.service';
import { utworzSlug } from '../../core/slug';
import { Countdown } from '../../shared/countdown/countdown';
import { SearchBox } from '../../shared/search-box/search-box';

const PUSTY_FORMULARZ = { imie: '', etykieta: '' };

/** Trasa działa w `RenderMode.Client`, więc „dziś” i `localStorage` można czytać od razu. */
@Component({
  selector: 'app-moje',
  imports: [Countdown, FormField, RouterLink, SearchBox],
  templateUrl: './moje.html',
  styleUrl: './moje.scss',
})
export class Moje {
  private readonly moje = inject(MojeService);
  private readonly dane = inject(ImieninyDataService);
  private readonly dzis = inject(DzisService).dzis();
  private readonly poleImienia = viewChild.required(SearchBox);

  protected readonly formatujDzien = formatujDzien;
  protected readonly komunikat = signal('');
  protected readonly indeks = rxResource({ stream: () => this.dane.indeks$ });
  protected readonly osoby = computed(() =>
    this.indeks.hasValue()
      ? posortujPoDacie(this.moje.osoby(), this.indeks.value(), this.dzis)
      : null,
  );

  private readonly model = signal(PUSTY_FORMULARZ);
  protected readonly formularz = form(this.model, (pola) => {
    validate(pola.imie, ({ value }) => {
      if (!value().trim()) return { kind: 'wymagane', message: 'Wpisz imię.' };
      if (this.indeks.hasValue() && !Object.hasOwn(this.indeks.value(), utworzSlug(value()))) {
        return { kind: 'nieznane', message: 'Nie mamy tego imienia. Wybierz je z podpowiedzi.' };
      }
      return undefined;
    });
    maxLength(pola.etykieta, 60, { message: 'Etykieta może mieć najwyżej 60 znaków.' });
  });

  constructor() {
    inject(SeoService).ustaw({
      tytul: 'Moje imieniny',
      opis: 'Twoja lista osób posortowana po najbliższych imieninach. Zostaje w tej przeglądarce.',
      sciezka: '/moje',
    });
  }

  protected async dodaj(): Promise<void> {
    if (!this.indeks.hasValue()) return;
    const indeks = this.indeks.value();
    const dodano = await submit(this.formularz, async () => {
      const slug = utworzSlug(this.model().imie);
      const etykieta = this.model().etykieta.trim();
      this.moje.dodaj({ slug, imie: indeks[slug].imie, etykieta });
      this.komunikat.set(`Dodano: ${etykieta || indeks[slug].imie}.`);
    });
    if (dodano) this.formularz().reset({ ...PUSTY_FORMULARZ });
    this.poleImienia().focus();
  }

  protected usun(osoba: OsobaZData): void {
    this.moje.usun(osoba.id);
    this.komunikat.set(`Usunięto: ${osoba.etykieta || osoba.imie}.`);
    this.poleImienia().focus(); // przycisk właśnie zniknął razem z fokusem
  }
}
