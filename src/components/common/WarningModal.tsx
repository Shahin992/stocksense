import Modal from './Modal';
import { AlertTriangle, Trash2, HelpCircle } from 'lucide-react';

interface WarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  type?: 'danger' | 'warning' | 'info';
  confirmText?: string;
  isLoading?: boolean;
}

export default function WarningModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'warning',
  confirmText = 'Confirm Action',
  isLoading = false
}: WarningModalProps) {
  const Icon = type === 'danger' ? Trash2 : type === 'warning' ? AlertTriangle : HelpCircle;
  const colorClass = type === 'danger' ? 'bg-red-50 text-red-600' : type === 'warning' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600';
  const buttonClass = type === 'danger' ? 'bg-red-600 hover:bg-red-700' : type === 'warning' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="">
      <div className="text-center py-6 px-2">
        <div className={`mx-auto w-24 h-24 rounded-3xl flex items-center justify-center mb-8 shadow-xl shadow-gray-100 ${colorClass}`}>
          <Icon className="w-12 h-12" />
        </div>
        
        <div className="space-y-4">
          <h3 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">{title}</h3>
          <div className="bg-gray-50/50 p-4 rounded-2xl">
            <p className="text-sm text-gray-500 font-bold tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">{message}</p>
          </div>
        </div>
        
        <div className="mt-12 flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-5 bg-gray-100 text-gray-500 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-200 transition-all border-none"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 py-5 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 disabled:opacity-50 border-none ${buttonClass}`}
            disabled={isLoading}
          >
            {isLoading ? 'Syncing...' : confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
