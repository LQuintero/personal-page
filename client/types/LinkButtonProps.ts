import type { ReactNode } from 'react';

export interface LinkButtonProps {
  id?: string;
  icon?: ReactNode;
  uri: string;
  label?: string;
  /** Accessible name for icon-only links. */
  ariaLabel?: string;
  openInNewTab?: boolean;
}
