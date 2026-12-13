import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { utworzSlug } from '../../core/slug';

/** Imię jako link do jego strony. */
@Component({
  selector: 'app-name-chip',
  imports: [RouterLink],
  template: `<a [routerLink]="['/imie', slug()]">{{ imie() }}</a>`,
  styleUrl: './name-chip.scss',
})
export class NameChip {
  readonly imie = input.required<string>();
  protected readonly slug = computed(() => utworzSlug(this.imie()));
}
