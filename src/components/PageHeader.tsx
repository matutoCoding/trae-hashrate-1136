import { ReactNode } from 'react';
import { Plus } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}

export default function PageHeader({ title, subtitle, actionLabel, onAction, icon }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-lg bg-amber-gradient flex items-center justify-center text-white shadow-soft">
              {icon}
            </div>
          )}
          <h1 className="text-2xl font-semibold font-display text-charcoal-700">{title}</h1>
        </div>
        {subtitle && <p className="text-charcoal-400 text-sm mt-1 ml-[52px]">{subtitle}</p>}
      </div>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-2 px-5 py-2.5 bg-amber-gradient text-white rounded-lg font-medium text-sm hover:shadow-amber transition-shadow duration-200"
        >
          <Plus className="w-4 h-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
