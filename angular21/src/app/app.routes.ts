import { Routes } from '@angular/router';
import { EditTicket } from './edit-ticket/edit-ticket';
import { ListTicket } from './list-ticket/list-ticket';
import { ListStatus } from './list-status/list-status';
import { EditStatus } from './edit-status/edit-status';
import { ListAssignee } from './list-assignee/list-assignee';
import { EditAssignee } from './edit-assignee/edit-assignee';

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
  {
    path: 'status',
    component: ListStatus,
    title: 'Status Admin',
  },
  {
    path: 'add-status',
    component: EditStatus,
    title: 'Add Status',
  },
  {
    path: 'edit-status/:id',
    component: EditStatus,
    title: 'Edit Status',
  },
    {
    path: 'assignee',
    component: ListAssignee,
    title: 'Assignee Admin',
  },
  {
    path: 'add-assignee',
    component: EditAssignee,
    title: 'Add Assignee',
  },
  {
    path: 'edit-assignee/:id',
    component: EditAssignee,
    title: 'Edit Assignee',
  },
];
