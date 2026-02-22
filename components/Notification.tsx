import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';
import { NotificationType } from '../types';

interface NotificationProps {
  message: string;
  type: NotificationType;
  isVisible: boolean;
  onClose: () => void;
}

export const Notification: React.FC<NotificationProps> = ({ message, type, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const styles = {
    success: 'bg-teal-600 text-white',
    error: 'bg-rose-600 text-white',
    info: 'bg-slate-700 text-white'
  };

  const icons = {
    success: <CheckCircle size={20} />,
    error: <AlertCircle size={20} />,
    info: <Info size={20} />
  };

  return (
    <div className={`fixed bottom-6 right-6 md:right-10 z-[100] flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl transition-all transform animate-slideUp ${styles[type]}`}>
      {icons[type]}
      <span className="font-medium">{message}</span>
    </div>
  );
};