import { ReactNode } from 'react';
import './panel-card.css';

interface PanelCardProps {
  title: string;
  /** Beside the title, at the other end of the bar. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** A white card under a dark title bar. */
export function PanelCard({ title, aside, className = '', children }: Readonly<PanelCardProps>) {
  return (
    <div className={`panel-card ${className}`}>
      <div className="panel-card-bar">
        <h3>{title}</h3>
        {aside}
      </div>
      {children}
    </div>
  );
}
