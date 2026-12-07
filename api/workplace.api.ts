import { BaseApi } from './crud.api.ts';
import { request } from './http.ts';

export interface Workplace {
  id: number;
  'Статус': string;
  'Тариф': string;
  'Материнская плата': string;
  'Оперативная память': string;
  'Процессор': string;
  'Мышь': string;
  'Клавиатура': string;
}

export interface Option { id: number; name: string; }

// списки приходят только те, что доступны роли (оператору — только statuses)
export interface WorkplaceOptions {
  statuses?: string[];
  tariffs?: Option[];
  motherboards?: Option[];
  ram?: Option[];
  processors?: Option[];
  mice?: Option[];
  keyboards?: Option[];
  editable: string[];   // поля, которые роль может менять
}

export interface NewWorkplace {
  status: string;
  tariff: number;
  motherboard: number;
  ram: number;
  processor: number;
  mouse: number;
  keyboard: number;
}

class WorkplaceApi extends BaseApi<Workplace> {
  options() {
    return request<WorkplaceOptions>(`${this.path}/options`);
  }

  add(data: NewWorkplace) {
    return request<{ message: string; id: number }>(this.path, 'POST', data);
  }

  getForEdit(id: number) {
    return request<NewWorkplace & { id: number }>(`${this.path}/${id}`);
  }

  edit(id: number, data: Partial<NewWorkplace>) {
    return request<{ message: string; id: number }>(`${this.path}/${id}`, 'PATCH', data);
  }
}

export const workplaceApi = new WorkplaceApi('/workplaces');
