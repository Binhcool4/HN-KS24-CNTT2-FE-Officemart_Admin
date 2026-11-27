export default function Toast({ message, onClose }) {
  if (!message) return null;

  return (
    <div data-testid="toast" className="toast-notification" role="status" aria-live="polite">
      <span>{message}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Đóng thông báo">
        &times;
      </button>
    </div>
  );
}
