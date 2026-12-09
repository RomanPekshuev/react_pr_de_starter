export default function Notification({ notice, onClose }) {
  if (!notice) {
    return null;
  }

  return (
    <div className={`alert alert-${notice.type}`}>
      {notice.text}
      <button
        onClick={onClose}
        style={{
          float: "right",
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: "1rem",
        }}
      >
        ✕
      </button>
    </div>
  );
}