import { BaseApi } from './crud.api.ts';
import { request } from './http.ts';

export interface Client {
  id: number;
  name: string;
  surname: string;
  patronymic: string | null;
}

export interface ClientForm {
  surname: string;
  name: string;
  patronymic: string | null;
}

class ClientApi extends BaseApi<Client> {
  // свой профиль после регистрации (страница set-data)
  createProfile(data: Omit<Client, 'id'>) {
    return request<{ message: string; client: Client }>(`${this.path}/profile`, 'POST', data);
  }

  // добавление клиента сотрудником
  add(data: ClientForm) {
    return request<{ message: string; id: number }>(this.path, 'POST', data);
  }

  getForEdit(id: number) {
    return request<ClientForm & { id: number }>(`${this.path}/${id}`);
  }

  edit(id: number, data: Partial<ClientForm>) {
    return request<{ message: string; id: number }>(`${this.path}/${id}`, 'PATCH', data);
  }
}

export const clientApi = new ClientApi('/clients');
