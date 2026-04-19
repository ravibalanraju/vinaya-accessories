import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { isOwnerAdmin } from '../utils/owner.js'

function AdminRoute({ children }) {
  const location = useLocation()
  const userInfo = useSelector((state) => state.user.userInfo)

  if (!userInfo) {
    return (
      <Navigate
        replace
        to={`/auth?redirect=${encodeURIComponent(location.pathname)}`}
      />
    )
  }

  if (!isOwnerAdmin(userInfo)) {
    return (
      <div className="page">
        <div className="empty-panel">
          <h1>Owner access only</h1>
          <p>
            This admin studio is reserved for the store owner account. Sign in
            with the owner email to manage the catalog.
          </p>
        </div>
      </div>
    )
  }

  return children
}

export default AdminRoute
