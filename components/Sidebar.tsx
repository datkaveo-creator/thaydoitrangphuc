import React, { useState } from 'react';
import { Accordion } from './Accordion';
import type { CustomizationState } from '../types';
import { SIDEBAR_OPTIONS } from '../constants';
import { PortraitIcon } from './icons/PortraitIcon';
import { LandscapeIcon } from './icons/LandscapeIcon';


interface SidebarProps {
  customizations: CustomizationState;
  setCustomizations: React.Dispatch<React.SetStateAction<CustomizationState>>;
}

export const Sidebar: React.FC<SidebarProps> = ({ customizations, setCustomizations }) => {
  const [openAccordion, setOpenAccordion] = useState<string | null>(SIDEBAR_OPTIONS[0].title);

  const handleToggle = (title: string) => {
    setOpenAccordion(openAccordion === title ? null : title);
  };

  const handleCustomizationChange = (sectionTitle: string, value: string) => {
    setCustomizations(prev => ({ ...prev, [sectionTitle]: value }));
  };

  const ICONS: Record<string, Record<string, React.FC<React.SVGProps<SVGSVGElement>>>> = {};

  return (
    <aside className="w-full lg:w-80 flex-shrink-0 bg-slate-800 border border-slate-700 rounded-lg p-4 space-y-4">
      <h2 className="text-xl font-bold">Tùy chỉnh Nâng cao</h2>
      
      <div>
        <label htmlFor="custom-prompt" className="block text-sm font-medium text-slate-300 mb-1">Lời nhắc tùy chỉnh</label>
        <textarea
          id="custom-prompt"
          rows={3}
          className="w-full bg-slate-900 border border-slate-600 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-slate-500"
          placeholder="Thêm các yêu cầu chi tiết khác để AI tinh chỉnh hình ảnh."
          value={customizations['Lời nhắc tùy chỉnh'] || ''}
          onChange={(e) => handleCustomizationChange('Lời nhắc tùy chỉnh', e.target.value)}
        />
      </div>

      {SIDEBAR_OPTIONS.map((section) => (
        <Accordion
          key={section.title}
          title={section.title}
          isOpen={openAccordion === section.title}
          onToggle={() => handleToggle(section.title)}
        >
          {section.type === 'buttons' ? (
            <div className="grid grid-cols-2 gap-2 p-2">
              {section.options.map(opt => (
                <button
                  key={opt}
                  onClick={() => handleCustomizationChange(section.title, opt)}
                  className={`px-3 py-2 text-sm rounded-md transition-colors ${customizations[section.title] === opt ? 'bg-indigo-600 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-200'}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {section.options.map(opt => {
                const Icon = ICONS[section.title]?.[opt];
                return (
                  <button
                    key={opt}
                    onClick={() => handleCustomizationChange(section.title, opt)}
                    className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${Icon ? 'flex items-center' : ''} ${customizations[section.title] === opt ? 'bg-indigo-600 text-white' : 'text-slate-200 hover:bg-slate-600'}`}
                  >
                    {Icon && <Icon className="w-5 h-5 mr-3" />}
                    {opt}
                  </button>
                );
              })}
            </div>
          )}
        </Accordion>
      ))}
    </aside>
  );
};