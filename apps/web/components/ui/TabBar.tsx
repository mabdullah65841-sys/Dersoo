import React from 'react';

interface Tab {
  id: string;
  label: string;
  badge?: number;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
}

export function TabBar({ tabs, activeTab, onChange }: TabBarProps) {
  return (
    <div className="flex border-b border-slate-200 gap-6">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`pb-3 text-sm font-bold transition-all border-b-2 cursor-pointer relative ${
            activeTab === tab.id
              ? 'border-slate-900 text-slate-900 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-655'
          }`}
        >
          {tab.label}
          {tab.badge !== undefined && tab.badge > 0 && (
            <span className="ml-1.5 px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-bold rounded-full">
              {tab.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export default TabBar;
