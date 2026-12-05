export interface Status {
  id: number;
  code: string;
  description: string;
  active: boolean;
}

export interface StatusRequestBody {
  code: string;
  description: string;
  active: boolean;
}
