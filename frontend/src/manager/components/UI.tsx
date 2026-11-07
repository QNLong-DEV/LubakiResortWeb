import React from 'react';
import { Icon } from './Icon';

export function Button({ 
  children, 
  tone = 'primary', 
  onClick, 
  icon,
  disabled,
  type = 'button'
}: { 
  children: React.ReactNode; 
  tone?: 'primary' | 'secondary' | 'danger' | 'ghost'; 
  onClick?: (e?: React.MouseEvent) => void; 
  icon?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}) {
  return (
    <button className={`btn ${tone}`} onClick={onClick} disabled={disabled} type={type}>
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

export function Pagination({
  current = 1,
  total = 0,
  pageSize = 5,
  onChange
}: {
  current?: number;
  total?: number;
  pageSize?: number;
  onChange?: (page: number) => void;
}) {
  const totalPages = Math.ceil(total / pageSize) || 1;
  const start = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(current * pageSize, total);

  return (
    <div className="pagination">
      <span>Hiển thị {start}–{end} trong {total} mục</span>
      <div>
        <button 
          type="button"
          onClick={() => onChange?.(Math.max(1, current - 1))}
          disabled={current <= 1}
        >
          ‹
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
          <button
            key={p}
            type="button"
            className={current === p ? 'on' : ''}
            onClick={() => onChange?.(p)}
          >
            {p}
          </button>
        ))}
        <button 
          type="button"
          onClick={() => onChange?.(Math.min(totalPages, current + 1))}
          disabled={current >= totalPages}
        >
          ›
        </button>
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
