import React, { useState } from 'react';
import {
  Filter,
  RotateCcw,
  Check,
  ChevronDown,
  Layers,
  Monitor,
  ShoppingCart,
  Code2,
  Palette,
  Smartphone,
  Cpu,
  Sparkles,
  TrendingUp,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';

export interface CategoryOption {
  label: string;
  count: number;
  icon: React.ElementType;
}

export interface TechOption {
  name: string;
  count: number;
}

export interface TypeOption {
  name: string;
  count: number;
  icon?: React.ElementType;
}

interface CatalogFilterSidebarProps {
  categoriesList: CategoryOption[];
  techOptions: TechOption[];
  typeOptions: TypeOption[];
  selectedCategory: string;
  selectedTechs: string[];
  selectedTypes: string[];
  onSelectCategory: (category: string) => void;
  onToggleTech: (tech: string) => void;
  onToggleType: (type: string) => void;
  onClearFilters: () => void;
  totalResultsCount?: number;
  isMobile?: boolean;
  onCloseMobile?: () => void;
}

export const CatalogFilterSidebar: React.FC<CatalogFilterSidebarProps> = ({
  categoriesList,
  techOptions,
  typeOptions,
  selectedCategory,
  selectedTechs,
  selectedTypes,
  onSelectCategory,
  onToggleTech,
  onToggleType,
  onClearFilters,
  totalResultsCount,
  isMobile = false,
  onCloseMobile,
}) => {
  type SectionKey = 'category' | 'technology' | 'projectType';
  // Single active accordion section (only one section can be open at a time)
  const [activeSection, setActiveSection] = useState<SectionKey | null>('category');

  const toggleSection = (section: SectionKey) => {
    setActiveSection((current) => (current === section ? null : section));
  };

  const activeFiltersCount =
    (selectedCategory !== 'All Projects' ? 1 : 0) +
    selectedTechs.length +
    selectedTypes.length;

  const getTypeIcon = (typeName: string) => {
    switch (typeName.toLowerCase()) {
      case 'featured':
        return Sparkles;
      case 'popular':
        return TrendingUp;
      case 'recent':
        return Clock;
      default:
        return SlidersHorizontal;
    }
  };

  return (
    <div
      className={`relative select-none text-left ${
        isMobile
          ? 'space-y-4 pb-3'
          : 'rounded bg-[#181818] border border-[#262626] p-3.5 sm:p-4 space-y-4 transition-colors'
      }`}
    >
      {/* 1. SIDEBAR HEADER: Icon, Title & Active Filter Counter */}
      <div className="relative z-10 flex items-center justify-between pb-3 border-b border-[#262626]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded border border-[#363636] bg-[#1E1E1E] text-[#EEEEEE] flex items-center justify-center">
            <Filter className="w-3 h-3" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-[11px] font-mono font-medium text-[#EEEEEE] tracking-wider uppercase">
                Filters
              </h3>
              {activeFiltersCount > 0 && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#EEEEEE] text-[#121212]">
                  {activeFiltersCount} Active
                </span>
              )}
            </div>
            <p className="text-[9px] text-[#71717A] font-mono">Single option refine</p>
          </div>
        </div>

        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={onClearFilters}
            className="group/reset inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold text-[#A1A1AA] hover:text-white bg-[#121212] hover:bg-[#222222] border border-[#262626] transition-all duration-200 cursor-pointer"
            title="Reset all filters"
          >
            <RotateCcw className="w-2.5 h-2.5 text-[#EEEEEE] group-hover/reset:-rotate-180 transition-transform duration-500" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* =================================================================== */}
      {/* 2. CATEGORY SECTION (Single Option Expandable)                      */}
      {/* =================================================================== */}
      <div className="relative z-10 space-y-1.5">
        <button
          type="button"
          onClick={() => toggleSection('category')}
          className="w-full flex items-center justify-between py-1 group/header cursor-pointer text-left transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#EEEEEE]" />
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C9C9C9] group-hover/header:text-white transition-colors">
              Category
            </h4>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-mono text-[#EEEEEE] font-semibold truncate max-w-[100px] px-1.5 py-0.5 rounded bg-[#121212] border border-[#363636]">
              {selectedCategory}
            </span>
            <ChevronDown
              className={`w-3 h-3 text-[#8D8D8D] group-hover/header:text-white transition-transform duration-300 ${
                activeSection === 'category' ? 'rotate-180 text-[#EEEEEE]' : 'rotate-0'
              }`}
            />
          </div>
        </button>

        {activeSection === 'category' && (
          <div className="space-y-0.5 pt-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
            {categoriesList.map((cat) => {
              const Icon = cat.icon || Layers;
              const isSelected = selectedCategory === cat.label;

              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat.label);
                    if (isMobile && onCloseMobile) onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-[11px] transition-all duration-200 group/cat cursor-pointer ${
                    isSelected
                      ? 'bg-[#EEEEEE] text-[#121212] font-semibold border border-[#EEEEEE] translate-x-0.5'
                      : 'text-[#8D8D8D] hover:text-white hover:bg-[#121212] hover:translate-x-0.5 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon
                      className={`w-3 h-3 shrink-0 transition-transform duration-200 ${
                        isSelected
                          ? 'text-[#121212] scale-110'
                          : 'text-[#8D8D8D] group-hover/cat:text-white group-hover/cat:scale-110'
                      }`}
                    />
                    <span className="truncate">{cat.label}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-1.5">
                    {isSelected && (
                      <span className="w-1 h-1 rounded-full bg-[#121212]" />
                    )}
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded transition-colors ${
                        isSelected
                          ? 'bg-[#121212]/15 text-[#121212] font-bold'
                          : 'bg-[#121212] text-[#8D8D8D] group-hover/cat:text-[#EEEEEE]'
                      }`}
                    >
                      {cat.count}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 3. TECHNOLOGY SECTION (Single Option Expandable Radio)              */}
      {/* =================================================================== */}
      <div className="relative z-10 space-y-1.5 pt-3 border-t border-[#262626]">
        <button
          type="button"
          onClick={() => toggleSection('technology')}
          className="w-full flex items-center justify-between py-1 group/header cursor-pointer text-left transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A1A1AA]" />
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C9C9C9] group-hover/header:text-white transition-colors">
              Technology
            </h4>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-mono text-[#EEEEEE] font-semibold truncate max-w-[100px] px-1.5 py-0.5 rounded bg-[#121212] border border-[#363636]">
              {selectedTechs.length > 0 ? selectedTechs[0] : 'All'}
            </span>
            <ChevronDown
              className={`w-3 h-3 text-[#8D8D8D] group-hover/header:text-white transition-transform duration-300 ${
                activeSection === 'technology' ? 'rotate-180 text-[#EEEEEE]' : 'rotate-0'
              }`}
            />
          </div>
        </button>

        {activeSection === 'technology' && (
          <div className="space-y-0.5 pt-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
            {/* All Technologies Option */}
            <div
              onClick={() => {
                if (selectedTechs.length > 0) onToggleTech(selectedTechs[0]);
              }}
              className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-[11px] transition-all duration-200 group/tech cursor-pointer active:scale-[0.98] border ${
                selectedTechs.length === 0
                  ? 'bg-[#121212] border-[#EEEEEE]/50 text-white'
                  : 'border-transparent hover:bg-[#121212] text-[#8D8D8D] hover:text-[#EEEEEE]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all duration-200 shrink-0 ${
                    selectedTechs.length === 0
                      ? 'border-[#EEEEEE] bg-[#262626]'
                      : 'border-[#363636] bg-[#121212] group-hover/tech:border-[#8D8D8D]'
                  }`}
                >
                  {selectedTechs.length === 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EEEEEE] animate-in zoom-in-50 duration-150" />
                  )}
                </div>
                <span className={`truncate text-[11px] ${selectedTechs.length === 0 ? 'font-bold text-white' : 'font-normal'}`}>
                  All Technologies
                </span>
              </div>
              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${selectedTechs.length === 0 ? 'bg-[#EEEEEE] text-[#121212] font-bold' : 'text-[#71717A]'}`}>
                {categoriesList[0]?.count ?? 0}
              </span>
            </div>

            {/* Individual Tech Single Options */}
            {techOptions.map((t) => {
              const isChecked = selectedTechs.includes(t.name);

              return (
                <div
                  key={t.name}
                  onClick={() => onToggleTech(t.name)}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-[11px] transition-all duration-200 group/tech cursor-pointer active:scale-[0.98] border ${
                    isChecked
                      ? 'bg-[#121212] border-[#EEEEEE]/50 text-white'
                      : 'border-transparent hover:bg-[#121212] text-[#8D8D8D] hover:text-[#EEEEEE]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all duration-200 shrink-0 ${
                        isChecked
                          ? 'border-[#EEEEEE] bg-[#262626]'
                          : 'border-[#363636] bg-[#121212] group-hover/tech:border-[#8D8D8D]'
                      }`}
                    >
                      {isChecked && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#EEEEEE] animate-in zoom-in-50 duration-150" />
                      )}
                    </div>

                    <span
                      className={`truncate text-[11px] ${
                        isChecked
                          ? 'font-bold text-white'
                          : 'font-normal group-hover/tech:text-[#EEEEEE]'
                      }`}
                    >
                      {t.name}
                    </span>
                  </div>

                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded transition-colors ${
                      isChecked
                        ? 'bg-[#EEEEEE] text-[#121212] font-bold'
                        : 'text-[#71717A] group-hover/tech:text-[#C9C9C9]'
                    }`}
                  >
                    {t.count}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 4. PROJECT TYPE SECTION (Single Option Expandable Radio)            */}
      {/* =================================================================== */}
      <div className="relative z-10 space-y-1.5 pt-3 border-t border-[#262626]">
        <button
          type="button"
          onClick={() => toggleSection('projectType')}
          className="w-full flex items-center justify-between py-1 group/header cursor-pointer text-left transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#71717A]" />
            <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C9C9C9] group-hover/header:text-white transition-colors">
              Project Type
            </h4>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-mono text-[#EEEEEE] font-semibold truncate max-w-[100px] px-1.5 py-0.5 rounded bg-[#121212] border border-[#363636]">
              {selectedTypes.length > 0 ? selectedTypes[0] : 'All'}
            </span>
            <ChevronDown
              className={`w-3 h-3 text-[#8D8D8D] group-hover/header:text-white transition-transform duration-300 ${
                activeSection === 'projectType' ? 'rotate-180 text-[#EEEEEE]' : 'rotate-0'
              }`}
            />
          </div>
        </button>

        {activeSection === 'projectType' && (
          <div className="space-y-0.5 pt-0.5 animate-in fade-in slide-in-from-top-1 duration-200">
            {/* All Types Option */}
            <div
              onClick={() => {
                if (selectedTypes.length > 0) onToggleType(selectedTypes[0]);
              }}
              className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-[11px] transition-all duration-200 group/type cursor-pointer active:scale-[0.98] border ${
                selectedTypes.length === 0
                  ? 'bg-[#121212] border-[#EEEEEE]/50 text-white'
                  : 'border-transparent hover:bg-[#121212] text-[#8D8D8D] hover:text-[#EEEEEE]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all duration-200 shrink-0 ${
                    selectedTypes.length === 0
                      ? 'border-[#EEEEEE] bg-[#262626]'
                      : 'border-[#363636] bg-[#121212] group-hover/type:border-[#8D8D8D]'
                  }`}
                >
                  {selectedTypes.length === 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#EEEEEE] animate-in zoom-in-50 duration-150" />
                  )}
                </div>
                <SlidersHorizontal className={`w-3 h-3 shrink-0 ${selectedTypes.length === 0 ? 'text-[#EEEEEE]' : 'text-[#8D8D8D]'}`} />
                <span className={`truncate text-[11px] ${selectedTypes.length === 0 ? 'font-bold text-white' : 'font-normal'}`}>
                  All Types
                </span>
              </div>
              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${selectedTypes.length === 0 ? 'bg-[#EEEEEE] text-[#121212] font-bold' : 'text-[#71717A]'}`}>
                {categoriesList[0]?.count ?? 0}
              </span>
            </div>

            {/* Individual Project Type Single Options */}
            {typeOptions.map((type) => {
              const isChecked = selectedTypes.includes(type.name);
              const Icon = getTypeIcon(type.name);

              return (
                <div
                  key={type.name}
                  onClick={() => onToggleType(type.name)}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-[11px] transition-all duration-200 group/type cursor-pointer active:scale-[0.98] border ${
                    isChecked
                      ? 'bg-[#121212] border-[#EEEEEE]/50 text-white'
                      : 'border-transparent hover:bg-[#121212] text-[#8D8D8D] hover:text-[#EEEEEE]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all duration-200 shrink-0 ${
                        isChecked
                          ? 'border-[#EEEEEE] bg-[#262626]'
                          : 'border-[#363636] bg-[#121212] group-hover/type:border-[#8D8D8D]'
                      }`}
                    >
                      {isChecked && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#EEEEEE] animate-in zoom-in-50 duration-150" />
                      )}
                    </div>

                    <Icon
                      className={`w-3 h-3 shrink-0 transition-colors ${
                        isChecked ? 'text-[#EEEEEE]' : 'text-[#8D8D8D] group-hover/type:text-[#C9C9C9]'
                      }`}
                    />

                    <span
                      className={`truncate text-[11px] ${
                        isChecked
                          ? 'font-bold text-white'
                          : 'font-normal group-hover/type:text-[#EEEEEE]'
                      }`}
                    >
                      {type.name}
                    </span>
                  </div>

                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded transition-colors ${
                      isChecked
                        ? 'bg-[#EEEEEE] text-[#121212] font-bold'
                        : 'text-[#71717A] group-hover/type:text-[#C9C9C9]'
                    }`}
                  >
                    {type.count}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 5. BOTTOM CLEAR FILTERS CTA BUTTON                                 */}
      {/* =================================================================== */}
      <div className="relative z-10 pt-1">
        <button
          type="button"
          onClick={onClearFilters}
          className="w-full py-2 px-3 rounded text-[11px] font-mono font-bold text-[#C9C9C9] hover:text-white bg-[#121212] hover:bg-[#222222] border border-[#262626] hover:border-[#363636] shadow-sm transition-all duration-200 flex items-center justify-center gap-1.5 group/clear active:scale-[0.98] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3 text-[#EEEEEE] group-hover/clear:-rotate-180 transition-transform duration-500" />
          <span>Clear Filters</span>
          {activeFiltersCount > 0 && (
            <span className="w-4 h-4 rounded bg-[#EEEEEE] text-[#121212] text-[9px] flex items-center justify-center font-mono font-bold">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
