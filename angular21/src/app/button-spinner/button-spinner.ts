import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'button-spinner',
  imports: [],
  templateUrl: './button-spinner.html',
  styleUrl: './button-spinner.css',
})
export class ButtonSpinner {
  readonly spin = input<boolean>(false);
  readonly classList = input<string>();
  readonly label = input<string>();
  protected readonly clicked = output<Event>();

  onClick(event: Event) {
    this.clicked.emit(event);
  }
}
