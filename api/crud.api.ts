import { request } from './http.ts';

export interface CrudApi<T, TCreate = Omit<T, 'id'>> {
  create(data: TCreate): Promise<T>;
  get(id: number): Promise<T>;
  getAll(): Promise<T[]>;
  update(id: number, data: Partial<TCreate>): Promise<T>;
  delete(id: number): Promise<void>;
}

export class BaseApi<T, TCreate = Omit<T, 'id'>> implements CrudApi<T, TCreate> {
  constructor(protected path: string) {}

  create(data: TCreate) { 
    return request<T>(this.path, 'POST', data); 
  }
  get(id: number) { 
    return request<T>(`${this.path}/${id}`); 
  }
  getAll() {
    return request<T[]>(this.path); 
  }
  update(id: number, data: Partial<TCreate>) { 
    return request<T>(`${this.path}/${id}`, 'PUT', data); 
  }
  delete(id: number) { 
    return request<void>(`${this.path}/${id}`, 'DELETE'); 
  }
}