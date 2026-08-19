import React from 'react';
import { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  colorTheme?: 'blue' | 'emerald' | 'amber' | 'purple';
}

export const StatCard: React.FC<Props> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  colorTheme = 'blue',
}) => {
  const getThemeClasses = () => {
    switch (colorTheme) {
      case 'emerald':
        return {
          iconBg: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
          accent: 'hover:border-emerald-300',
        };
      case 'amber':
        return {
          iconBg: 'bg-amber-50 text-amber-600 border border-amber-100',
          accent: 'hover:border-amber-300',
        };
      case 'purple':
        return {
          iconBg: 'bg-purple-50 text-purple-600 border border-purple-100',
          accent: 'hover:border-purple-300',
        };
      default:
        return {
          iconBg: 'bg-blue-50 text-blue-600 border border-blue-100',
          accent: 'hover:border-blue-300',
        };
    }
  };

  const theme = getThemeClasses();

  return (
    <div
      id={`stat-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
      className={`bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs transition-all duration-200 hover:shadow-md ${theme.accent} flex flex-col justify-between`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl shrink-0 ${theme.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        {subtitle && <span className="text-slate-500">{subtitle}</span>}
        {trend && (
          <span
            className={`font-semibold inline-flex items-center gap-1 ${
              trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
    </div>
  );
};
