import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatujDzienRoku, nazwaMiesiaca } from '../../core/daty';
import { KalendarzImienin } from '../../core/imieniny.model';
import { dzisPoHydracji } from '../../core/po-hydracji';
import { SeoService } from '../../core/seo.service';
import { NameChip } from '../../shared/name-chip/name-chip';

@Component({
  selector: 'app-kalendarz',
  imports: [NameChip, RouterLink],
  templateUrl: './kalendarz.html',
  styleUrl: './kalendarz.scss',
})
export class Kalendarz {
  /** `01`–`12`, pilnuje tego guard trasy. */
  readonly miesiac = input.required<string>();
  readonly kalendarz = input.required<KalendarzImienin>();

  private readonly dzis = dzisPoHydracji();
  protected readonly dzisiejszyDzien = computed(() => this.dzis()?.slice(5));

  protected readonly nazwa = computed(() => nazwaMiesiaca(this.miesiac()));
  protected readonly poprzedni = computed(() => this.sasiedni(-1));
  protected readonly nastepny = computed(() => this.sasiedni(1));
  protected readonly dni = computed(() =>
    Object.entries(this.kalendarz())
      .filter(([data]) => data.startsWith(`${this.miesiac()}-`))
      .map(([data, imiona]) => ({
        data,
        imiona,
        numer: Number(data.slice(3)),
        opis: formatujDzienRoku(data),
      })),
  );

  constructor() {
    const seo = inject(SeoService);
    effect(() =>
      seo.ustaw({
        tytul: `Kalendarz imienin: ${this.nazwa()}`,
        opis: `Imieniny na każdy dzień miesiąca: ${this.nazwa()}. Kliknij imię, żeby zobaczyć wszystkie jego daty.`,
        sciezka: `/kalendarz/${this.miesiac()}`,
      }),
    );
  }

  private sasiedni(krok: 1 | -1): { numer: string; nazwa: string } {
    const numer = String(((Number(this.miesiac()) - 1 + krok + 12) % 12) + 1).padStart(2, '0');
    return { numer, nazwa: nazwaMiesiaca(numer) };
  }
}
