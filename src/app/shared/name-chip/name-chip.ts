import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { createSlug } from '../../core/slug';

/** A name as a link to its page. */
@Component({
  selector: 'app-name-chip',
  imports: [RouterLink],
  template: `<a [routerLink]="['/imie', slug()]">{{ name() }}</a>`,
  styleUrl: './name-chip.scss',
})
export class NameChip {
  readonly name = input.required<string>();
  protected readonly slug = computed(() => createSlug(this.name()));
}
