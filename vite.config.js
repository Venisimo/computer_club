const pages = {
    '/registration': 'registration',
    '/login': 'login',
    '/set-data': 'set-data',
    '/analytics': 'analytics',
    '/documents': 'documents',
    '/settings': 'settings',
    '/user-guide': 'user-guide',
    '/about': 'about',
    '/': 'data-view'
};

export default {
    root: 'frontend',
    plugins: [{
        name: 'page-routes',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                const path = req.url.split('?')[0];
                const name = pages[path];
                if (name) req.url = `/pages/${name}.html`;
                next();
            });
        }
    }],
    server: {
        proxy: { '/api': 'http://localhost:3000' },
        fs: { allow: ['..'] }
    }
};
