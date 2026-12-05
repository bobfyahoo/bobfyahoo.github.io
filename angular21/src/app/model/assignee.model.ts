export interface Assignee {
  id: number;
  name: string;
  email: string;
}

export interface AssigneeRequestBody {
  name: string;
  email: string;
}
