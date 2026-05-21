export interface PagingParams {
  page?: number;
  size?: number;
  filter?: string;
  status?: string;
}

export type PagingParamsWithId = PagingParams & {
  id?: number;
}
