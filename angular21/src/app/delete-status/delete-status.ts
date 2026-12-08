import { afterNextRender, Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Modal } from 'bootstrap'; 
import { ButtonSpinner } from '../button-spinner/button-spinner';
import { Status } from '../model/status.model';
import { StatusService } from '../service/status.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'delete-status',
  imports: [ButtonSpinner],
  templateUrl: './delete-status.html',
  styleUrl: './delete-status.css',
  providers: []  
})
export class DeleteStatus {
  private readonly statusService = inject(StatusService);
  private readonly router = inject(Router);
  protected readonly error = signal<string | null>(null);
  protected readonly deleted = output<boolean>();
  protected readonly spinner = signal<boolean>(false);
  

  protected readonly status = signal<Status>({id: -1, code: '', description: '', active: true});

  private routeHome() {
    this.router.navigate(['/status']);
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

  deleteStatus() {
    this.spinner.set(true);
    this.error.set(null);
    this.statusService.deleteStatus(this.status().id)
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
        this.error.set('Error deleting status');
        console.error('Error deleting status:', error);
      },
    });
  } 
  
  private onShown = (): void => this.isVisible.set(true);
  private onHidden = (): void => this.isVisible.set(false);

  show(status: Status): void {
    this.status.set(status);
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
