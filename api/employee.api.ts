import { BaseApi } from './crud.api.ts';

export interface Employee {
  id: number;
  'Фамилия': string;
  'Имя': string;
  'Отчество': string;
  'Оклад': number;
  'Должность': string;
  'Город': string;
  'Улица': string;
  'Дом': string;
  'Квартира': string | null;
  'Дата увольнения': string | null;
}

class EmployeeApi extends BaseApi<Employee> {}

export const employeeApi = new EmployeeApi('/employees');