import React from 'react';
import { Icon } from './Icon';

export function Button({ 
  children, 
  tone = 'primary', 
  onClick, 
  icon 
}: { 
  children: React.ReactNode; 
  tone?: 'primary' | 'secondary' | 'danger' | 'ghost'; 
  onClick?: () => void; 
  icon?: string;
}) {
  return (
    <button className={`btn ${tone}`} onClick={onClick}>
      {icon && <Icon name={icon} size={16}/>} {children}
    </button>
  );
}

export function Badge({ children, tone = 'gray' }: { children: React.ReactNode; tone?: string }) { 
  return <span className={`badge ${tone}`}>{children}</span>;
}

export function Search({ 
  placeholder = 'Tìm kiếm...', 
  value, 
  onChange 
}: { 
  placeholder?: string; 
  value?: string; 
  onChange?: (v: string) => void;
}) {
  return (
    <label className="search">
      <Icon name="search" size={17}/>
      <input 
        value={value} 
        onChange={e => onChange?.(e.target.value)} 
        placeholder={placeholder}
      />
    </label>
  );
}

export function Select({ children }: { children: React.ReactNode }) { 
  return <select>{children}</select>;
}

export function Pagination() {
  return (
    <div className="pagination">
      <span>Hiển thị 1–5 trong 48 mục</span>
      <div>
        <button>‹</button>
        <button className="on">1</button>
        <button>2</button>
        <button>3</button>
        <button>›</button>
      </div>
    </div>
  );
}

export function ListPage({
  title,
  subtitle,
  action,
  onAction,
  children
}: {
  title: string;
  subtitle: string;
  action?: string;
  onAction?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="stack">
      <div className="page-heading">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {action && <Button icon="plus" onClick={onAction}>{action}</Button>}
      </div>
      {children}
    </div>
  );
}
