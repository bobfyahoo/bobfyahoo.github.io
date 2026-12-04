import { Routes } from '@angular/router';
import { EditTicket } from './edit-ticket/edit-ticket';
import { ListTicket } from './list-ticket/list-ticket';

export const routes: Routes = [
    {
    path: '',
    component: ListTicket,
    title: 'Ticket List',
  },
    {
    path: 'add',
    component: EditTicket,
    title: 'Add Ticket',
  },
  {
    path: 'edit/:id',
    component: EditTicket,
    title: 'Edit Ticket',
  },
];
