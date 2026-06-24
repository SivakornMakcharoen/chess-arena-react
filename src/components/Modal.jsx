export default function Modal({ show, children }) {
  if (!show) return null
  return (
    <div className="modal-overlay">
      <div className="modal">{children}</div>
    </div>
  )
}
