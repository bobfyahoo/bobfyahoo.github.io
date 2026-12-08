import { Component, computed, effect, inject, input, signal, viewChildren } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, finalize, map, startWith } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';
import { ButtonSpinner } from '../button-spinner/button-spinner';
import { Status } from '../model/status.model';
import { StatusService } from '../service/status.service';
import { form, FormField, maxLength, required } from '@angular/forms/signals';

@Component({
  selector: 'edit-status',
  imports: [FormsModule, ButtonSpinner, FormField],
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

  protected readonly statusForm = form(this.status, (schemaPath) => {
    required(schemaPath.code, {message: "Code is required"});
    required(schemaPath.description, {message: "Description is required"});
    maxLength(schemaPath.code, 20);
    maxLength(schemaPath.description, 255);
  });

  private readonly router = inject(Router);

  protected readonly isAddRoute = computed(() => {
    return !this.id();
  });

  protected invalidForm = computed(() => this.statusForm().invalid());
  
  constructor() {
    effect(() => {
      const description = this.statusForm.description().value()
      this.statusForm.description().value.set(this.capitalizeFirst(description));
    });
    effect(() => {
      const code = this.statusForm.code().value()
      this.statusForm.code().value.set(code.toUpperCase());
    });
  }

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

  onSave(event: Event) {
    event.preventDefault();
    this.spinner.set(true);
    this.error.set(null);
    if (this.invalidForm()) {
      this.error.set('Please correct fields with error messages.');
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
