
import React, { ReactNode } from 'react';
import { ChevronDownIcon } from './icons/ChevronDownIcon';

interface AccordionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export const Accordion: React.FC<AccordionProps> = ({ title, isOpen, onToggle, children }) => {
  return (
    <div className="border-b border-slate-700">
      <button
        onClick={onToggle}
        className="w-full flex justify-between items-center py-3 px-2 text-left font-medium hover:bg-slate-700/50 rounded-md"
      >
        <span>{title}</span>
        <ChevronDownIcon
          className={`w-5 h-5 transition-transform duration-300 ${isOpen ? 'transform rotate-180' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-96' : 'max-h-0'
        }`}
      >
        <div className="py-2">{children}</div>
      </div>
    </div>
  );
};
