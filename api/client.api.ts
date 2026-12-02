import { BaseApi } from './crud.api.ts';

export interface Client {
  id: number;
  name: string;
  surname: string;
  patronymic: string;
}

class ClientApi extends BaseApi<Client> {
}

export const clientApi = new ClientApi('/clients');