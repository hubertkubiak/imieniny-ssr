import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatujDzien, formatujDzienRoku, najblizszaData, nazwaMiesiaca } from '../../core/daty';
import { WpisImienia } from '../../core/imieniny.model';
import { MojeService } from '../../core/moje.service';
import { dopelniacz } from '../../core/odmiana';
import { dzisPoHydracji } from '../../core/po-hydracji';
import { SeoService } from '../../core/seo.service';
import { Countdown } from '../../shared/countdown/countdown';

@Component({
  selector: 'app-imie',
  imports: [Countdown, RouterLink],
  templateUrl: './imie.html',
  styleUrl: './imie.scss',
})
export class Imie {
  private readonly moje = inject(MojeService);

  readonly slug = input.required<string>();
  readonly wpis = input.required<WpisImienia>();

  protected readonly formatujDzien = formatujDzien;
  protected readonly imieDopelniacz = computed(() => dopelniacz(this.wpis().imie));
  protected readonly daty = computed(() =>
    this.wpis().daty.map((data) => ({ data, opis: formatujDzienRoku(data) })),
  );
  protected readonly miesiace = computed(() =>
    [...new Set(this.wpis().daty.map((data) => data.slice(0, 2)))].map((numer) => ({
      numer,
      nazwa: nazwaMiesiaca(numer),
    })),
  );
  protected readonly przestepny = computed(() => this.wpis().daty.includes('02-29'));

  // Prerender zamroziłby te wartości w dniu buildu, więc powstają dopiero w przeglądarce.
  protected readonly dzis = dzisPoHydracji();
  protected readonly najblizsza = computed(() => {
    const dzis = this.dzis();
    return dzis ? najblizszaData(this.wpis().daty, dzis) : null;
  });
  protected readonly naLiscie = computed(
    () => this.dzis() !== null && this.moje.maImie(this.slug()),
  );

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const imie = this.imieDopelniacz();
      const daty = this.daty()
        .map(({ opis }) => opis)
        .join(', ');
      seo.ustaw({
        tytul: `Imieniny ${imie} — kiedy?`,
        opis: `Kiedy są imieniny ${imie}? Daty w kalendarzu: ${daty}. Sprawdź, ile dni zostało do najbliższych.`,
        sciezka: `/imie/${this.slug()}`,
      });
    });
  }

  protected dodaj(): void {
    if (this.naLiscie()) return;
    this.moje.dodaj({ slug: this.slug(), imie: this.wpis().imie, etykieta: '' });
  }
}
