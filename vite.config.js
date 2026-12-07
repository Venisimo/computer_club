const pages = { 
    '/registration': 'registration', 
    '/login': 'login', 
    '/set-data': 'set-data', 
    '/analytics': 'analytics',
    '/': 'data-view' 
};

export default {
  root: 'frontend',
  plugins: [{
    name: 'page-routes',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        
        const name = pages[req.url.split('?')[0]];

        if (name) {
            req.url = `/pages/${name}.html`;
        }
        next();
      });
    }
  }],
  server: {
    proxy: { '/api': 'http://localhost:3000' },
    fs: { allow: ['..'] }
  }
}