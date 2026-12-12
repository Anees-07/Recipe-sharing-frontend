import { useEffect } from 'react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
  const icon = type === 'success' ? '✓' : '✕';

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-3 ${bgColor} text-white px-5 py-3 rounded-xl shadow-lg animate-fade-in max-w-sm`}
      role="alert"
    >
      <span className="font-bold text-lg">{icon}</span>
      <span className="text-sm font-medium">{message}</span>
      <button
        onClick={onClose}
        className="ml-auto text-white/80 hover:text-white font-bold leading-none"
        aria-label="Close"
      >
        ×
      </button>
    </div>
  );
};

export default Toast;
