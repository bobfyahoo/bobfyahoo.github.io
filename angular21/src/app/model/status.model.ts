export interface Status {
  id: number;
  code: string;
  description: string;
}

export interface StatusRequestBody {
  code: string;
  description: string;
}
