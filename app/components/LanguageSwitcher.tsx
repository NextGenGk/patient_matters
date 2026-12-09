'use client';

import React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Globe } from 'lucide-react';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { Select, SelectContent, SelectItem } from '@/app/components/CustomSelect';
import { cn } from '@/lib/utils';

const languageNames: Record<string, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  hi: 'Hindi',
  zh: '中文',
  ar: 'العربية',
  pt: 'Português',
  ja: '日本語',
  bn: 'বাংলা',
  te: 'తెలుగు',
  mr: 'मराठी',
  ta: 'தமிழ்',
  gu: 'ગુજરાતી',
};

export const LanguageSwitcher: React.FC = () => {
  const { currentLocale, setLocale, availableLocales, isTranslating } = useLanguage();

  return (
    <div className="relative inline-flex shrink-0">
      <Select value={currentLocale} onValueChange={setLocale} disabled={isTranslating}>
        <SelectPrimitive.Trigger
          aria-label="Change language"
          title={languageNames[currentLocale] || currentLocale.toUpperCase()}
          className={cn(
            'h-9 w-9 min-w-[36px] min-h-[36px] rounded-full border border-sage-200 bg-sage-50/70 text-forest-700',
            'inline-flex items-center justify-center outline-none transition-all duration-300',
            'hover:bg-sage-100 focus:ring-4 focus:ring-forest-500/10 focus:border-forest-500',
            'disabled:cursor-not-allowed disabled:opacity-50'
          )}
        >
          <Globe className="w-4 h-4 text-forest-600" />
        </SelectPrimitive.Trigger>
        <SelectContent align="end">
          {availableLocales.map((locale) => (
            <SelectItem key={locale} value={locale}>
              {languageNames[locale] || locale.toUpperCase()}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isTranslating && (
        <div className="absolute -right-1 -top-1 pointer-events-none">
          <div className="animate-spin h-3.5 w-3.5 border-2 border-forest-500 border-t-transparent rounded-full bg-white" />
        </div>
      )}
    </div>
  );
};
