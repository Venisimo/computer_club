let container = null;

function getContainer() {
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.append(container);
    }
    return container;
}

export function showToast(message, type = 'success', duration = 3500) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');

    const icon = document.createElement('i');
    icon.dataset.lucide = type === 'error' ? 'circle-alert' : 'circle-check';

    const text = document.createElement('span');
    text.textContent = message;

    toast.append(icon, text);
    getContainer().append(toast);
    window.lucide?.createIcons();

    const remove = () => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 250);
    };

    toast.addEventListener('click', remove);
    setTimeout(remove, duration);
}
