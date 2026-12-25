import { useEffect, useRef } from 'react'

/** Modal on the native dialog element, which handles focus and Escape. */
export default function Sheet({ label, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={label}
      style={{ margin: 'auto' }}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
    >
      {children}
    </dialog>
  )
}
