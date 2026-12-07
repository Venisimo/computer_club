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

export interface Option { id: number; name: string; }

export interface EmployeeOptions {
  positions: Option[];
  cities: Option[];
  streets: Option[];
}

export interface EmployeeForm {
  surname: string;
  name: string;
  patronymic: string | null;
  salary: number;
  position: number;
  city: number;
  street: number;
  house: string;
  apartment: string | null;
  dismissalDate: string | null;
}

class EmployeeApi extends BaseApi<Employee> {
  options() {
    return request<EmployeeOptions>(`${this.path}/options`);
  }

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
