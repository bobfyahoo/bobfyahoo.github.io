import { Component, computed, inject, input, signal, viewChildren } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, finalize, map, startWith } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';
import { ButtonSpinner } from '../button-spinner/button-spinner';
import { Status } from '../model/status.model';
import { StatusService } from '../service/status.service';

@Component({
  selector: 'edit-status',
  imports: [FormsModule, ButtonSpinner],
  templateUrl: './edit-status.html',
  styleUrl: './edit-status.css',
  providers: []
})
export class EditStatus {
  private readonly statusService = inject(StatusService);
  protected readonly id = input.required<string>(); 
  protected readonly status = signal<Status>({ id: 0, code: '', description: '', active: false });
  protected readonly error = signal<string | null>(null);
  protected readonly spinner = signal<boolean>(false);

  private readonly router = inject(Router);

  protected readonly isAddRoute = computed(() => {
    return !this.id();
  });

  private readonly models = viewChildren(NgModel);

  protected hasAnyInvalidModel() {return this.models().some((ctrl) => ctrl.invalid)};
  
  ngOnInit() {
    this.error.set(null);
    if (!this.isAddRoute()) {
      this.getStatus();
    }
  }

  private getStatus() {
    this.statusService.getStatus(this.id()).subscribe({
      next: (status) => {
        this.status.set(status);
      },
      error: (error) => {
        this.error.set('Error fetching status');
        console.error('Error fetching status:', error);
      },
    });
  }

  capitalizeFirst(str: string) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  updateField<K extends keyof Status>(field: K, value: Status[K]): void {   
    const updateValue = this.formatInput<K>(value, field);

    console.log(`Updating field '${field}' to value '${value}' (formatted ${updateValue}) in status:`, this.status());
    this.status.update((current) => ({
      ...current,
      [field]: updateValue,
    }));
  }

  private formatInput<K extends keyof Status>(value: Status[K], field: K) {
    let formattedValue: string | null = null;
    if (!!value && typeof value === 'string') {
      switch (field) {
        case 'code':
          formattedValue = value.toUpperCase();
          break;
        case 'description':
          formattedValue = this.capitalizeFirst(value);
          break;
        default:
          formattedValue = value;
      }
    }
    return formattedValue ?? value;
  }

  onSave(event: Event) {
    event.preventDefault();
    this.spinner.set(true);
    this.error.set(null);
    if (this.hasAnyInvalidModel()) {
      this.error.set('Please fill in all required fields.');
      this.spinner.set(false);
      return;
    }
    if (this.isAddRoute()) {
      this.createStatus();
    } else {
      this.updateStatus();
    }
  }

  private createStatus() {
    this.statusService.createStatus(this.status())
    .pipe(
      finalize(() => this.spinner.set(false)),
    )
    .subscribe({
      next: (updated) => {
        this.routeHome();
      },
      error: (error) => {
        this.error.set('Error creating status');
        console.error('Error creating status:', error);
      },
    });
  }

  private updateStatus() {
    this.statusService.updateStatus(this.status())
    .pipe(
      finalize(() => this.spinner.set(false)),
    )
    .subscribe({
      next: (updated) => {
        this.routeHome();
      },
      error: (error) => {
        this.error.set('Error updating status');
        console.error('Error updating status:', error);
      },
    });
  }

  routeHome() {
    this.router.navigate(['/status']);
  }
}
