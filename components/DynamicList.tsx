import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface DynamicListProps {
  items: string[];
  setItems: (items: string[]) => void;
  placeholder: string;
  buttonLabel: string;
  icon?: React.ReactNode;
  colorTheme: 'blue' | 'red';
}

export const DynamicList: React.FC<DynamicListProps> = ({ 
  items, 
  setItems, 
  placeholder, 
  buttonLabel, 
  colorTheme 
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    if (inputValue.trim()) {
      setItems([...items, inputValue.trim()]);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleRemove = (index: number) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const themeClasses = colorTheme === 'blue' 
    ? { 
        button: 'bg-teal-600 hover:bg-teal-700 text-white', 
        tag: 'bg-teal-50 text-teal-700 border-teal-200' 
      }
    : { 
        button: 'bg-rose-500 hover:bg-rose-600 text-white', 
        tag: 'bg-rose-50 text-rose-700 border-rose-200' 
      };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
        />
        <button
          type="button"
          onClick={handleAdd}
          className={`${themeClasses.button} px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors`}
        >
          <Plus size={18} />
          <span className="hidden sm:inline">{buttonLabel}</span>
        </button>
      </div>

      {items.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {items.map((item, index) => (
            <span
              key={index}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm border ${themeClasses.tag}`}
            >
              {item}
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="hover:bg-black/10 rounded-full p-0.5 transition-colors"
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};