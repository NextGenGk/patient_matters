'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/app/contexts/LanguageContext';

export const useTranslation = (text: string) => {
  const { currentLocale } = useLanguage();
  const [translatedText, setTranslatedText] = useState(text);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const performTranslation = async () => {
      // For English locale, always return original text - no translation needed
      if (currentLocale === 'en' || !text) {
        setTranslatedText(text);
        return;
      }

      let cancelled = false;
      setIsLoading(true);
      try {
        const { translateWithDedupe } = await import('../lib/translations');
        const result = await translateWithDedupe(text, currentLocale);
        if (!cancelled) {
          setTranslatedText(result || text);
        }
      } catch {
        if (!cancelled) setTranslatedText(text);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    performTranslation();
  }, [text, currentLocale]);

  return { text: translatedText, isLoading };
};

export const useObjectTranslation = <T extends Record<string, any>>(obj: T) => {
  const { translateObject, currentLocale } = useLanguage();
  const [translatedObj, setTranslatedObj] = useState(obj);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const performTranslation = async () => {
      if (currentLocale === 'en') {
        setTranslatedObj(obj);
        return;
      }

      setIsLoading(true);
      try {
        const result = await translateObject(obj);
        setTranslatedObj(result);
      } catch (error) {
        console.error('Object translation failed:', error);
        setTranslatedObj(obj);
      } finally {
        setIsLoading(false);
      }
    };

    performTranslation();
  }, [obj, currentLocale, translateObject]);

  return { data: translatedObj, isLoading };
};
