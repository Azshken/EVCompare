import { ViteReactSSG } from 'vite-react-ssg'
import { routes } from './routes'
import './styles/app.css'
import './styles/carselect.css'
import './styles/blog.css'

export const createRoot = ViteReactSSG(
  { routes },
  () => {
    // Providers are applied inside each route's Root wrapper.
  },
)
