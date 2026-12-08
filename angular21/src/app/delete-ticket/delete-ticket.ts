import { afterNextRender, Component, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { TicketService } from '../service/ticket.service';
import { Router } from '@angular/router';
import { Modal } from 'bootstrap'; 
import { Ticket } from '../model/ticket.model';
import { ButtonSpinner } from '../button-spinner/button-spinner';
import { StatusStore } from '../store/status-store';
import { Status } from '../model/status.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-delete-ticket',
  imports: [ButtonSpinner],
  templateUrl: './delete-ticket.html',
  styleUrl: './delete-ticket.css',
  providers: [StatusStore]  
})
export class DeleteTicket {
  private readonly ticketService = inject(TicketService);
  private readonly router = inject(Router);
  protected readonly error = signal<string | null>(null);
  protected readonly deleted = output<boolean>();
  protected readonly spinner = signal<boolean>(false);
  protected readonly statusStore = inject(StatusStore);

  protected readonly ticket = signal<Ticket>({id: -1,summary: '',assignee: '',status: ''});

  private routeHome() {
    this.router.navigate(['/']);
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

    if (!this.statusStore.count()) {
      this.loadStatuses();
    }
  }

  private loadStatuses() {
    this.statusStore.loadStatuses();
  }
  
  getStatuses() : Status[] {
    return this.statusStore.statuses();
  }

  getStatusDescription(code: string) : string {
     const status = this.statusStore.statuses().find(status => status.code === code);
     return !!status ? status?.description : code;
  }

  deleteTicket() {
    this.spinner.set(true);
    this.error.set(null);
    this.ticketService.deleteTicket(this.ticket().id)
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
        this.error.set('Error deleting ticket');
        console.error('Error deleting ticket:', error);
      },
    });
  } 
  
  private onShown = (): void => this.isVisible.set(true);
  private onHidden = (): void => this.isVisible.set(false);

  show(ticket: Ticket): void {
    this.ticket.set(ticket);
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
