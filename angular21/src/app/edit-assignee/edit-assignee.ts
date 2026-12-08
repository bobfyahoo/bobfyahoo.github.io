import { Component, computed, effect, inject, input, signal, viewChildren } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, finalize, map, startWith } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';
import { ButtonSpinner } from '../button-spinner/button-spinner';
import { Assignee } from '../model/assignee.model';
import { AssigneeService } from '../service/assignee.service';
import { email, form, maxLength, required, FormField, minLength } from '@angular/forms/signals';

@Component({
  selector: 'edit-assignee',
  imports: [FormsModule, ButtonSpinner, FormField],
  templateUrl: './edit-assignee.html',
  styleUrl: './edit-assignee.css',
  providers: []
})
export class EditAssignee {
  private readonly assigneeService = inject(AssigneeService);
  protected readonly id = input.required<string>(); 
  protected readonly assignee = signal<Assignee>({ id: 0, name: '', email: '', active: false });
  protected readonly error = signal<string | null>(null);
  protected readonly spinner = signal<boolean>(false);

  protected readonly assigneeForm = form(this.assignee, (schemaPath)=>{
    required(schemaPath.name, {message: "Name is required"});
    required(schemaPath.email, {message: "Email is required"});
    maxLength(schemaPath.name, 255, {message: "Name must be 255 characters or less"});
    maxLength(schemaPath.email, 255, {message: "Email must be 255 characters or less"});
    email(schemaPath.email, {message: "Please enter a valid email address."})
  });

  private readonly router = inject(Router);

  protected readonly isAddRoute = computed(() => {
    return !this.id();
  });

  protected invalidForm = () => this.assigneeForm().invalid;
  
  constructor() {
    effect(() => {
        const name = this.assigneeForm.name().value();
        this.assigneeForm.name().value.set(this.capitalizeFirst(name.toLowerCase()));
    });
    effect(() => {
        const email = this.assigneeForm.email().value();
        this.assigneeForm.email().value.set(email.toLowerCase());
    });
  }

  ngOnInit() {
    this.error.set(null);
    if (!this.isAddRoute()) {
      this.getAssignee();
    }
  }

  private getAssignee() {
    this.assigneeService.getAssignee(this.id()).subscribe({
      next: (assignee) => {
        this.assignee.set(assignee);
      },
      error: (error) => {
        this.error.set('Error fetching assignee');
        console.error('Error fetching assignee:', error);
      },
    });
  }

  capitalizeFirst(str: string) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  updateField<K extends keyof Assignee>(field: K, value: Assignee[K]): void {   
    const updateValue = this.formatInput<K>(value, field);

    console.log(`Updating field '${field}' to value '${value}' (formatted ${updateValue}) in assignee:`, this.assignee());
    this.assignee.update((current) => ({
      ...current,
      [field]: updateValue,
    }));
  }

  private formatInput<K extends keyof Assignee>(value: Assignee[K], field: K) {
    let formattedValue: string | null = null;
    if (!!value && typeof value === 'string') {
      switch (field) {
        case 'name':
          formattedValue = this.capitalizeFirst(value.toLowerCase());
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
    if (this.invalidForm()) {
      this.error.set('Please correct fields with error messages.');
      this.spinner.set(false);
      return;
    }
    if (this.isAddRoute()) {
      this.createAssignee();
    } else {
      this.updateAssignee();
    }
  }

  private createAssignee() {
    this.assigneeService.createAssignee(this.assignee())
    .pipe(
      finalize(() => this.spinner.set(false)),
    )
    .subscribe({
      next: (updated) => {
        this.routeHome();
      },
      error: (error) => {
        this.error.set('Error creating assignee');
        console.error('Error creating assignee:', error);
      },
    });
  }

  private updateAssignee() {
    this.assigneeService.updateAssignee(this.assignee())
    .pipe(
      finalize(() => this.spinner.set(false)),
    )
    .subscribe({
      next: (updated) => {
        this.routeHome();
      },
      error: (error) => {
        this.error.set('Error updating assignee');
        console.error('Error updating assignee:', error);
      },
    });
  }

  routeHome() {
    this.router.navigate(['/assignee']);
  }
}
