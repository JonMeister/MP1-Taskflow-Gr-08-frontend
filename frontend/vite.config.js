import { defineConfig } from 'vite'

export default defineConfig({
  // Configure build to handle multiple HTML files
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        // Public views to generate as standalone HTML files
        landing: 'src/views/landing.html',
        login: 'src/views/login.html',
        register: 'src/views/register.html',
        dashboard: 'src/views/dashboard.html',
        forgot: 'src/views/forgot-password.html',
        reset: 'src/views/reset-password.html',
        aboutus: 'src/views/aboutus.html',
        profile: 'src/views/profile.html',
        profileEdit: 'src/views/profile-edit.html',
        signup: 'src/views/signup.html'
      }
    }
  },
  // Plugin to handle custom routing
  plugins: [
    {
      name: 'custom-routes',
      configureServer(server) {
        // Redirect /login to login page
        server.middlewares.use('/login', (req, res, next) => {
          if (req.method === 'GET') {
            req.url = '/src/views/login.html'
          }
          next()
        })
        
        // Redirect /register to register page  
        server.middlewares.use('/register', (req, res, next) => {
          if (req.method === 'GET') {
            req.url = '/src/views/register.html'
          }
          next()
        })

        // Redirect about routes to aboutus page
        const aboutRoutes = ['/aboutus', '/about-us', '/about']
        aboutRoutes.forEach((route) => {
          server.middlewares.use(route, (req, res, next) => {
            if (req.method === 'GET') {
              req.url = '/src/views/aboutus.html'
            }
            next()
          })
        })
      }
    }
  ]
})
