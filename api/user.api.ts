import { BaseApi } from './crud.api.ts';
import { request } from './http.ts';

export interface User {
  id?: number;
  login: string;
  password?: string;
  email?: string;
  name?: string | null;
  surname?: string | null;
  patronymic?: string | null;
  client_id?: number | null;
  employee_id?: number | null;
  role?: string;
}

export interface UpdateProfileData {
  login: string;
  name: string;
  surname: string;
  patronymic: string | null;
  currentPassword?: string;
  newPassword?: string;
}

class UserApi extends BaseApi<User> {
  login(data: Pick<User, 'login' | 'password'>) {
    return request<User>('/users/auth', 'POST', data);
  }

  me() {
    return request<User>('/users/me');
  }

  updateProfile(data: UpdateProfileData) {
    return request<{ message: string; login: string; name: string; surname: string; patronymic: string | null }>('/users/profile', 'PATCH', data);
  }

  logout() {
    return request<{ message: string }>('/users/logout', 'POST');
  }
}

export const userApi = new UserApi('/users');
