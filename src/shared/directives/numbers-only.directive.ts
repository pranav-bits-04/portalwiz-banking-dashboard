/**
 * Angular Custom Directive Equivalent
 * Restricts input strictly to numeric characters and cleans whitespace
 */

import React from 'react';

export const NumbersOnlyDirective = {
  sanitize: (val: string): string => {
    return val.replace(/\D/g, '');
  },

  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow: backspace, delete, tab, escape, enter, arrows
    if (
      ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(
        e.key
      ) ||
      // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
      (e.ctrlKey === true || e.metaKey === true)
    ) {
      return;
    }
    // Ensure that it is a number and stop the keypress if not
    if ((e.shiftKey || (e.key < '0' || e.key > '9')) && e.key !== 'Backspace') {
      e.preventDefault();
    }
  },
};
