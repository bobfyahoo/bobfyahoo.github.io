# TODO list
* make a button component with a spinner and overlay
```Template HTML (Bootstrap 5 Spinner)
Use @if inside the button to show spinner-border spinner-border-sm while isSaving() is true, and disable the button so the user cannot double-submit:

HTML
<button
  type="button"
  class="btn btn-sm btn-primary"
  [disabled]="isSaving()"
  (click)="saveTicket()"
>
  @if (isSaving()) {
    <span
      class="spinner-border spinner-border-sm me-1"
      aria-hidden="true"
    ></span>
    <span role="status">Saving...</span>
  } @else {
    Save Ticket
  }
</button>
Key Details
spinner-border-sm: Sizes the spinner to match btn and btn-sm text height without stretching the button vertically.

[disabled]="isSaving()": Prevents duplicate clicks while the request is in flight.

Per-row spinners in a @for table: If you want a spinner on a single row's button (like your Delete or Save button in a table) rather than every row at once, store the active row ID in a signal (readonly deletingId = signal<number | null>(null)) and check @if (deletingId() === t.id).``` 