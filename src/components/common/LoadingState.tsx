import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = "Getting everything ready..." }: { message?: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] w-full animate-in fade-in duration-700">
      <div className="relative group">
        <div className="absolute inset-0 bg-blue-100 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity animate-pulse scale-150" />
        <Loader2 className="w-16 h-16 text-blue-600 animate-spin relative z-10" />
      </div>
      <div className="mt-8 text-center space-y-2">
        <p className="text-gray-900 font-black text-xl tracking-tight uppercase">{message}</p>
        <p className="text-gray-400 font-bold text-xs uppercase tracking-[0.2em] animate-pulse">StockSense Intelligent Sync</p>
      </div>
    </div>
  );
}
