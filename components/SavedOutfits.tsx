import React from 'react';

interface SavedOutfitsProps {
  savedOutfits: string[];
  onSelectOutfit: (url: string) => void;
}

export const SavedOutfits: React.FC<SavedOutfitsProps> = ({ savedOutfits, onSelectOutfit }) => {
  return (
    <aside className="w-full lg:w-56 flex-shrink-0 bg-slate-800 border border-slate-700 rounded-lg p-4 flex flex-col">
      <div className="flex-shrink-0">
        <h2 className="text-xl font-bold mb-1">Trang phục được lưu</h2>
        <p className="text-xs text-slate-400 mb-4">Các trang phục sẽ tự động bị xóa sau 10 ngày.</p>
      </div>
      {savedOutfits.length === 0 ? (
        <div className="flex-grow flex items-center justify-center text-slate-500 text-center">
          <p>Lưu các trang phục đã tách để sử dụng lại sau.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 overflow-y-auto pr-2 flex-grow">
          {savedOutfits.map((outfit, index) => (
            <div 
              key={index} 
              className="cursor-pointer rounded-md overflow-hidden border-2 border-transparent hover:border-indigo-500 focus:outline-none focus:border-indigo-500 transition-all group" 
              onClick={() => onSelectOutfit(outfit)}
              tabIndex={0}
              onKeyPress={(e) => { if (e.key === 'Enter') onSelectOutfit(outfit); }}
              aria-label={`Saved outfit ${index + 1}`}
            >
              <img 
                src={outfit} 
                alt={`Saved outfit ${index + 1}`} 
                className="w-full h-full object-cover aspect-square group-hover:scale-105 transition-transform duration-300" 
              />
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};