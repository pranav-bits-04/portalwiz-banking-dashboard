/**
 * Angular Pipes Equivalent Formatters
 */

export const CurrencyPipe = {
  transform: (amount: number | undefined | null, currency = 'INR'): string => {
    if (amount === undefined || amount === null || isNaN(amount)) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency === 'INR' ? 'INR' : 'USD',
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(amount);
  },
};

export const DatePipe = {
  transform: (dateString: string | Date | undefined | null, format: 'short' | 'medium' | 'full' = 'medium'): string => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';

    if (format === 'short') {
      return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    if (format === 'full') {
      return date.toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    }
    return date.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  },
};

export const TruncatePipe = {
  transform: (text: string | undefined | null, limit = 30, trail = '...'): string => {
    if (!text) return '';
    return text.length > limit ? text.substring(0, limit) + trail : text;
  },
};
