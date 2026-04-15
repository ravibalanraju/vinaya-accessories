import { useEffect } from 'react'

function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Vinaya accessories` : 'Vinaya accessories'
  }, [title])
}

export default useDocumentTitle
