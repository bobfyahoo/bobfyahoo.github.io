import { afterNextRender, Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Modal } from 'bootstrap'; 
import { ButtonSpinner } from '../button-spinner/button-spinner';
import { Assignee } from '../model/assignee.model';
import { AssigneeService } from '../service/assignee.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'delete-assignee',
  imports: [ButtonSpinner],
  templateUrl: './delete-assignee.html',
  styleUrl: './delete-assignee.css',
  providers: []  
})
export class DeleteAssignee {
  private readonly assigneeService = inject(AssigneeService);
  private readonly router = inject(Router);
  protected readonly error = signal<string | null>(null);
  protected readonly deleted = output<boolean>();
  protected readonly spinner = signal<boolean>(false);
  

  protected readonly assignee = signal<Assignee>({id: -1, name: '', email: '', active: true});

  private routeHome() {
    this.router.navigate(['/assignee']);
  }

  private modalRef = viewChild<ElementRef<HTMLElement>>('deleteModal');
  private bsModal?: Modal;
  isVisible = signal(false);

  constructor() {
    afterNextRender(() => {
      const el = this.modalRef()?.nativeElement;
      if (!el) {
        return;
      }

      this.bsModal = Modal.getOrCreateInstance(el);
      el.addEventListener('shown.bs.modal', this.onShown);
      el.addEventListener('hidden.bs.modal', this.onHidden);
    });
  }

  deleteAssignee() {
    this.spinner.set(true);
    this.error.set(null);
    this.assigneeService.deleteAssignee(this.assignee().id)
    .pipe(
      finalize(() => this.spinner.set(false)),
    )
    .subscribe({
      next: () => {
        this.routeHome();
        this.hide();
        this.deleted.emit(true);
      },
      error: (error) => {
        this.error.set('Error deleting assignee');
        console.error('Error deleting assignee:', error);
      },
    });
  } 
  
  private onShown = (): void => this.isVisible.set(true);
  private onHidden = (): void => this.isVisible.set(false);

  show(assignee: Assignee): void {
    this.assignee.set(assignee);
    this.bsModal?.show();
  }

  hide(): void {
    this.error.set(null);
    this.bsModal?.hide();
  }

  ngOnDestroy(): void {
    const el = this.modalRef()?.nativeElement;
    el?.removeEventListener('shown.bs.modal', this.onShown);
    el?.removeEventListener('hidden.bs.modal', this.onHidden);
    this.bsModal?.dispose();
  }
}
