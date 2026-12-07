import { BaseApi } from './crud.api.ts';

export interface Workplace {
  id: number;
  'Статус': string;
  'Тариф': number;
  'Материнская плата': string;
  'Оперативная память': string;
  'Процессор': string;
  'Мышь': string;
  'Клавиатура': string;
}

class WorkplaceApi extends BaseApi<Workplace> {}

export const workplaceApi = new WorkplaceApi('/workplaces');