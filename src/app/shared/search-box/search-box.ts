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
import { NameDayDataService } from '../../core/name-day-data.service';
import { searchNames, Suggestion } from './search-names';

/**
 * A name input with suggestions (the ARIA "combobox" pattern with a listbox). It fetches the name
 * index only on first use, to keep it out of the server-rendered HTML. Also works as a Signal Forms
 * control (`[formField]`).
 */
@Component({
  selector: 'app-search-box',
  templateUrl: './search-box.html',
  styleUrl: './search-box.scss',
})
export class SearchBox implements FormValueControl<string> {
  private readonly data = inject(NameDayDataService);

  readonly inputId = input.required<string>();
  readonly label = input.required<string>();
  readonly placeholder = input('');
  readonly value = model('');
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output<void>();
  readonly selected = output<Suggestion>();

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly used = signal(false);
  private readonly expanded = signal(false);
  private readonly index = rxResource({
    params: () => this.used() || undefined,
    stream: () => this.data.index$,
  });

  protected readonly activeIndex = signal(-1);
  protected readonly suggestions = computed(() =>
    this.expanded() && this.index.hasValue() ? searchNames(this.index.value(), this.value()) : [],
  );
  protected readonly isOpen = computed(() => this.suggestions().length > 0);
  protected readonly error = computed(() => {
    if (this.index.error()) return 'Nie udało się pobrać listy imion. Odśwież stronę.';
    return this.touched() && this.invalid() ? this.errors()[0]?.message : undefined;
  });

  constructor() {
    let firstRun = true;
    afterRenderEffect(() => {
      const value = this.value();
      const field = this.field().nativeElement;
      // Text typed before hydration takes precedence over the empty model.
      if (firstRun && !value && field.value) this.value.set(field.value);
      else if (field.value !== value) field.value = value;
      firstRun = false;
    });
  }

  focus(): void {
    this.field().nativeElement.focus();
  }

  protected onFocus(): void {
    this.used.set(true);
  }

  protected onInput(text: string): void {
    this.used.set(true);
    this.value.set(text);
    this.activeIndex.set(-1);
    this.expanded.set(true);
  }

  protected onBlur(): void {
    this.collapse();
    // Leaving an empty field is not an error; a missing name is reported only on form submit.
    if (this.value()) this.touch.emit();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const { key } = event;
    if (key === 'Escape' && this.isOpen()) {
      event.preventDefault();
      this.collapse();
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      this.expanded.set(true);
      this.moveActive(key === 'ArrowDown' ? 1 : -1);
    } else if (key === 'Enter') {
      const suggestion = this.suggestions()[this.activeIndex()];
      if (suggestion) {
        event.preventDefault();
        this.select(suggestion);
      } else {
        this.collapse();
      }
    }
  }

  protected select(suggestion: Suggestion): void {
    this.value.set(suggestion.name);
    this.collapse();
    this.selected.emit(suggestion);
  }

  /** Positions wrap around, and -1 stands for the text input itself. */
  private moveActive(step: 1 | -1): void {
    const positions = this.suggestions().length + 1;
    if (positions === 1) return;
    this.activeIndex.update((active) => ((active + 1 + step + positions) % positions) - 1);
  }

  private collapse(): void {
    this.expanded.set(false);
    this.activeIndex.set(-1);
  }
}
