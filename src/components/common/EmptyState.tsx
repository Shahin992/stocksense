import { PackageOpen, type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  message?: string;
  Icon?: LucideIcon;
  action?: React.ReactNode;
}

export default function EmptyState({ 
  title = "No Data Found", 
  message = "There's nothing here yet. Start by adding some data.", 
  Icon = PackageOpen,
  action
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-dashed border-gray-300">
      <div className="bg-gray-50 p-4 rounded-full mb-4">
        <Icon className="w-12 h-12 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-gray-500 text-center max-w-xs mb-6">{message}</p>
      {action}
    </div>
  );
}
