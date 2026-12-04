import { Component, effect, input, signal } from '@angular/core';

@Component({
  selector: 'overlay',
  imports: [],
  templateUrl: './overlay.html',
  styleUrl: './overlay.css',
})
export class Overlay {
  readonly spin = input<boolean>(false);
  readonly classList = signal<string>('overlay');

  constructor() {
    effect(() => {
      if (this.spin()) {
        this.classList.set('overlay is-active text-center align-content-center');
        this.removeFocus();
      } else {
        this.classList.set('overlay');
      }
    });
  }

  removeFocus() {
    (document.activeElement as HTMLElement)?.blur();
  }
}
