import { Component, computed, effect, input, model, output, signal } from '@angular/core';

@Component({
  selector: 'page-nav',
  imports: [],
  templateUrl: './page-nav.html',
  styleUrl: './page-nav.css',
})
export class PageNav<T extends object> {
  readonly perPage = model<number>(10);
  readonly items = input<Array<T>>([]);

  readonly pageItems = output<Array<T>>();

  protected readonly currentPage = signal<number>(1);
  protected readonly start = computed(() => (this.currentPage() -1) * this.perPage());
  protected readonly end = computed(() => this.start() + this.perPage());
  protected readonly last = computed(() => Math.ceil(this.items().length / this.perPage()));

  protected readonly filtered = computed(() => {
    const result = this.items().slice(this.start(), this.end());
    this.pageItems.emit(result);
    return result;
  });

  constructor() {
    effect(()=> this.pageItems.emit(this.items().slice(this.start(), this.end())));
  }

  ngOnInit() {
    this.page(1);   
  }

  page(pageNum: number) {
    this.currentPage.set(pageNum);
  }

  ceil(pageNum: number) {
    return Math.ceil(pageNum);
  }

}
