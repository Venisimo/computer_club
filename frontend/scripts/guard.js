import { userApi } from '../../api/user.api.ts';

export async function guard(page) {
    try {
        const me = await userApi.me();
        const incomplete = me.client_id == null && me.employee_id == null;

        if (page === 'home' && incomplete) {
            window.location.replace('/set-data');
        } else if (page === 'set-data' && !incomplete) {
            window.location.replace('/');
        }
    } catch {
        window.location.replace('/login');
    }
}

export async function applyRoles() {
    const me = await userApi.me();
    document.querySelectorAll('[data-roles]').forEach(el => {
        if (!el.dataset.roles.split(' ').includes(me.role)) el.remove();
    });
}

export async function redirectIfLoggedIn() {
    try {
        const me = await userApi.me();
        const incomplete = me.client_id == null && me.employee_id == null;
        
        window.location.replace(incomplete ? '/set-data' : '/');
    } catch (e) {
        console.error('guard:', e);
        // if (e.status === 401) window.location.href = '/login';
    }
}