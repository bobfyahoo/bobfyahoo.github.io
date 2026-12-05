export interface Assignee {
  id: number;
  name: string;
  email: string;
  active: boolean;
}

export interface AssigneeRequestBody {
  name: string;
  email: string;
  active: boolean;
}
