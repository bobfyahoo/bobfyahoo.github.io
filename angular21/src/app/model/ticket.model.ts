export interface Ticket {
  id: number;
  summary: string;
  assignee: string;
  status: string;
}

export interface TicketRequestBody {
  summary: string;
  assignee: string;
  status: string;
}
