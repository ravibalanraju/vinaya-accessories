import { Link } from 'react-router-dom'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

function NotFound() {
  useDocumentTitle('Not found')

  return (
    <div className="empty-panel">
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist in the Vinaya storefront.</p>
      <Link className="button" to="/">
        Return home
      </Link>
    </div>
  )
}

export default NotFound
