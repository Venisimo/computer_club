import { BaseApi } from './crud.api.ts';
import { request } from './http.ts';

export interface Employee {
  id: number;
  'Фамилия': string;
  'Имя': string;
  'Отчество': string | null;
  'Оклад': number;
  'Должность': string;
  'Город': string;
  'Улица': string;
  'Дом': string;
  'Квартира': string | null;
  'Дата увольнения': string | null;
}

export interface EmployeeForm {
  surname: string;
  name: string;
  patronymic: string | null;
  salary: number;
  position: number;
  city: string;
  street: string;
  house: string;
  apartment: string | null;
  dismissalDate: string | null;
}

class EmployeeApi extends BaseApi<Employee> {
  add(data: EmployeeForm) {
    return request<{ message: string; id: number }>(this.path, 'POST', data);
  }

  getForEdit(id: number) {
    return request<EmployeeForm & { id: number }>(`${this.path}/${id}`);
  }

  edit(id: number, data: Partial<EmployeeForm>) {
    return request<{ message: string; id: number }>(`${this.path}/${id}`, 'PATCH', data);
  }
}

export const employeeApi = new EmployeeApi('/employees');
