import { BaseApi } from './crud.api.ts';
import { request } from './http.ts';

export interface User {
  login: string;
  password: string;
  email: string;
}

class UserApi extends BaseApi<User> {
  login(data: Pick<User, 'login' | 'password'>) {
    return request<User>('/users/auth', 'POST', data);
  }

  me() {
    return request<User>('/users/me');
  }
  
  logout() {
    return request<{ message: string }>('/users/logout', 'POST');
  }

}

export const userApi = new UserApi('/users');