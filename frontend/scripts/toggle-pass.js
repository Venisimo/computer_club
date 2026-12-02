document.querySelectorAll('.toggle-password').forEach(button => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.target);

        const isPassword = input.type === 'password';

        input.type = isPassword ? 'text' : 'password';

        button.innerHTML = `<i data-lucide="${isPassword ? 'eye-closed' : 'eye'}"></i>`;

        lucide.createIcons();
    });
});