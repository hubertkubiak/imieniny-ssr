import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { formatujDzien } from '../../../core/daty';
import { ImieninyDataService } from '../../../core/imieniny-data.service';
import { MojeService } from '../../../core/moje.service';
import { posortujPoDacie } from '../../../core/najblizsze';
import { dzisPoHydracji } from '../../../core/po-hydracji';
import { Countdown } from '../../../shared/countdown/countdown';

const ILE_POKAZAC = 3;

@Component({
  selector: 'app-najblizsze-z-listy',
  imports: [Countdown, RouterLink],
  templateUrl: './najblizsze-z-listy.html',
  styleUrl: './najblizsze-z-listy.scss',
})
export class NajblizszeZListy {
  private readonly dane = inject(ImieninyDataService);
  private readonly moje = inject(MojeService);

  protected readonly dzis = dzisPoHydracji();
  protected readonly pusta = computed(() => this.moje.osoby().length === 0);
  protected readonly formatujDzien = formatujDzien;

  /** Indeks imion jest potrzebny dopiero, gdy na liście ktoś jest. */
  protected readonly indeks = rxResource({
    params: () => (this.dzis() !== null && !this.pusta()) || undefined,
    stream: () => this.dane.indeks$,
  });

  protected readonly najblizsze = computed(() => {
    const dzis = this.dzis();
    if (!dzis || !this.indeks.hasValue()) return null;
    return posortujPoDacie(this.moje.osoby(), this.indeks.value(), dzis).slice(0, ILE_POKAZAC);
  });
}
