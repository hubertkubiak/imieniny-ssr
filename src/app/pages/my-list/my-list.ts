import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form, FormField, maxLength, submit, validate } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { formatDay } from '../../core/dates';
import { MyListService } from '../../core/my-list.service';
import { NameDayDataService } from '../../core/name-day-data.service';
import { SeoService } from '../../core/seo.service';
import { createSlug } from '../../core/slug';
import { TodayService } from '../../core/today.service';
import { PersonWithDate, sortByNextDate } from '../../core/upcoming';
import { Countdown } from '../../shared/countdown/countdown';
import { SearchBox } from '../../shared/search-box/search-box';

const EMPTY_FORM = { name: '', label: '' };

/** The route uses `RenderMode.Client`, so "today" and `localStorage` can be read right away. */
@Component({
  selector: 'app-my-list',
  imports: [Countdown, FormField, RouterLink, SearchBox],
  templateUrl: './my-list.html',
  styleUrl: './my-list.scss',
})
export class MyList {
  private readonly myList = inject(MyListService);
  private readonly data = inject(NameDayDataService);
  private readonly today = inject(TodayService).today();
  private readonly nameField = viewChild.required(SearchBox);

  protected readonly formatDay = formatDay;
  protected readonly message = signal('');
  protected readonly index = rxResource({ stream: () => this.data.index$ });
  protected readonly people = computed(() =>
    this.index.hasValue()
      ? sortByNextDate(this.myList.people(), this.index.value(), this.today)
      : null,
  );

  private readonly model = signal(EMPTY_FORM);
  protected readonly personForm = form(this.model, (fields) => {
    validate(fields.name, ({ value }) => {
      if (!value().trim()) return { kind: 'required', message: 'Wpisz imię.' };
      if (this.index.hasValue() && !Object.hasOwn(this.index.value(), createSlug(value()))) {
        return { kind: 'unknown', message: 'Nie mamy tego imienia. Wybierz je z podpowiedzi.' };
      }
      return undefined;
    });
    maxLength(fields.label, 60, { message: 'Etykieta może mieć najwyżej 60 znaków.' });
  });

  constructor() {
    inject(SeoService).update({
      title: 'Moje imieniny',
      description:
        'Twoja lista osób posortowana po najbliższych imieninach. Zostaje w tej przeglądarce.',
      path: '/moje',
    });
  }

  protected async add(): Promise<void> {
    if (!this.index.hasValue()) return;
    const index = this.index.value();
    const added = await submit(this.personForm, async () => {
      const slug = createSlug(this.model().name);
      const label = this.model().label.trim();
      this.myList.add({ slug, name: index[slug].name, label });
      this.message.set(`Dodano: ${label || index[slug].name}.`);
    });
    if (added) this.personForm().reset({ ...EMPTY_FORM });
    this.nameField().focus();
  }

  protected remove(person: PersonWithDate): void {
    this.myList.remove(person.id);
    this.message.set(`Usunięto: ${person.label || person.name}.`);
    this.nameField().focus(); // the button has just disappeared together with the focus
  }
}
