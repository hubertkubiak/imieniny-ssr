import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormValueControl, ValidationError } from '@angular/forms/signals';
import { ImieninyDataService } from '../../core/imieniny-data.service';
import { Podpowiedz, szukajImion } from './szukaj-imion';

/**
 * Pole imienia z podpowiedziami (wzorzec ARIA „combobox” z listą). Indeks imion pobiera dopiero
 * po pierwszym użyciu, żeby nie obciążać nim HTML-a z serwera. Działa też jako kontrolka
 * Signal Forms (`[formField]`).
 */
@Component({
  selector: 'app-search-box',
  templateUrl: './search-box.html',
  styleUrl: './search-box.scss',
})
export class SearchBox implements FormValueControl<string> {
  private readonly dane = inject(ImieninyDataService);

  readonly idPola = input.required<string>();
  readonly etykieta = input.required<string>();
  readonly placeholder = input('');
  readonly value = model('');
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();
  readonly wybrano = output<Podpowiedz>();

  private readonly pole = viewChild.required<ElementRef<HTMLInputElement>>('pole');
  private readonly uzyte = signal(false);
  private readonly rozwiniete = signal(false);
  private readonly indeks = rxResource({
    params: () => this.uzyte() || undefined,
    stream: () => this.dane.indeks$,
  });

  protected readonly aktywna = signal(-1);
  protected readonly podpowiedzi = computed(() =>
    this.rozwiniete() && this.indeks.hasValue()
      ? szukajImion(this.indeks.value(), this.value())
      : [],
  );
  protected readonly otwarte = computed(() => this.podpowiedzi().length > 0);
  protected readonly blad = computed(() => {
    if (this.indeks.error()) return 'Nie udało się pobrać listy imion. Odśwież stronę.';
    return this.touched() && this.invalid() ? this.errors()[0]?.message : undefined;
  });

  constructor() {
    let pierwszyRaz = true;
    afterRenderEffect(() => {
      const wartosc = this.value();
      const pole = this.pole().nativeElement;
      // Tekst wpisany jeszcze przed hydracją ma pierwszeństwo przed pustym modelem.
      if (pierwszyRaz && !wartosc && pole.value) this.value.set(pole.value);
      else if (pole.value !== wartosc) pole.value = wartosc;
      pierwszyRaz = false;
    });
  }

  focus(): void {
    this.pole().nativeElement.focus();
  }

  protected naFokus(): void {
    this.uzyte.set(true);
  }

  protected naWpisanie(tekst: string): void {
    this.uzyte.set(true);
    this.value.set(tekst);
    this.aktywna.set(-1);
    this.rozwiniete.set(true);
  }

  protected naBlur(): void {
    this.zwin();
    // Samo opuszczenie pustego pola to nie błąd; brak imienia zgłosi dopiero wysłanie formularza.
    if (this.value()) this.touch.emit();
  }

  protected naKlawisz(zdarzenie: KeyboardEvent): void {
    const { key } = zdarzenie;
    if (key === 'Escape' && this.otwarte()) {
      zdarzenie.preventDefault();
      this.zwin();
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      zdarzenie.preventDefault();
      this.rozwiniete.set(true);
      this.przesun(key === 'ArrowDown' ? 1 : -1);
    } else if (key === 'Enter') {
      const podpowiedz = this.podpowiedzi()[this.aktywna()];
      if (podpowiedz) {
        zdarzenie.preventDefault();
        this.wybierz(podpowiedz);
      } else {
        this.zwin();
      }
    }
  }

  protected wybierz(podpowiedz: Podpowiedz): void {
    this.value.set(podpowiedz.imie);
    this.zwin();
    this.wybrano.emit(podpowiedz);
  }

  /** Pozycje krążą cyklicznie, a -1 oznacza samo pole tekstowe. */
  private przesun(krok: 1 | -1): void {
    const pozycji = this.podpowiedzi().length + 1;
    if (pozycji === 1) return;
    this.aktywna.update((aktywna) => ((aktywna + 1 + krok + pozycji) % pozycji) - 1);
  }

  private zwin(): void {
    this.rozwiniete.set(false);
    this.aktywna.set(-1);
  }
}
