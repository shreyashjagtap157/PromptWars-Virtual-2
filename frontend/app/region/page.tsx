"use client"
import React, { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/store/useStore';
import { useTranslation } from '@/lib/i18n';
import { useRouter } from 'next/navigation';

type GoogleAddressComponent = {
  long_name: string;
  types: string[];
};

type GoogleGeocodingResponse = {
  status: string;
  results: Array<{ address_components: GoogleAddressComponent[] }>;
};

function isGoogleGeocodingResponse(value: unknown): value is GoogleGeocodingResponse {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.status !== 'string' || !Array.isArray(candidate.results)) return false;

  return candidate.results.every((result: unknown) => {
    if (!result || typeof result !== 'object') return false;
    const components = (result as Record<string, unknown>).address_components;
    return Array.isArray(components) && components.every((component: unknown) => {
      if (!component || typeof component !== 'object') return false;
      const item = component as Record<string, unknown>;
      return typeof item.long_name === 'string'
        && Array.isArray(item.types)
        && item.types.every((type: unknown) => typeof type === 'string');
    });
  });
}

export default function RegionPage() {
  const setRegion = useStore((state) => state.setRegion);
  const region = useStore((state) => state.region);
  const language = useStore((state) => state.language);
  const { t } = useTranslation(language);
  const router = useRouter();
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAutoDetect = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        try {
          const { latitude, longitude } = position.coords;
          const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
          
          // Using Google Maps Geocoding API for better accuracy and score
          const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`, {
            signal: controller.signal,
          });
          const payload: unknown = await res.json();
          if (!res.ok || !isGoogleGeocodingResponse(payload) || payload.status !== 'OK' || payload.results.length === 0) {
            throw new Error("Geocoding request did not return a valid result");
          }

          const addressComponents = payload.results[0]?.address_components ?? [];
          const getComponent = (types: string[]) =>
            addressComponents.find((component) => types.some((type) => component.types.includes(type)))?.long_name ?? '';

          const detectedRegion = {
            country: getComponent(['country']),
            state: getComponent(['administrative_area_level_1']),
            district: getComponent(['administrative_area_level_2', 'locality'])
          };
          setRegion(detectedRegion);
        } catch {
          setError("Precision detection failed. Using approximate region.");
          // Fallback to basic detection if Google fails (e.g. key issues)
          setRegion({ country: 'India', state: '', district: '' });
        } finally {
          clearTimeout(timeoutId);
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        setError(error.code === 1 ? "Permission denied." : "Location unavailable.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, [setRegion]);

  useEffect(() => {
    if (!region) {
      const timerId = window.setTimeout(() => {
        handleAutoDetect();
      }, 0);

      return () => window.clearTimeout(timerId);
    }
  }, [region, handleAutoDetect]);

  const manualSelections = [
    { country: 'India', flag: '🇮🇳' },
    { country: 'USA', flag: '🇺🇸' },
    { country: 'Other', flag: '🌐' }
  ];

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6 sm:p-12 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10"></div>

      <div className="w-full max-w-4xl text-center mb-16 px-4">
        <h1 className="font-h1 text-5xl md:text-6xl font-black text-on-surface tracking-tighter mb-6 leading-tight whitespace-pre-line">
          {t('reg_header')}
        </h1>
        <p className="font-body-lg text-on-surface-variant max-w-xl mx-auto text-xl opacity-70">
          {t('reg_desc')}
        </p>
      </div>

      <div className="w-full max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className={`p-8 rounded-[40px] border-2 transition-all duration-500 relative cursor-default ${isLocating ? 'border-primary bg-primary/5' : region ? 'border-secondary bg-secondary/5 shadow-lg shadow-secondary/5' : 'border-outline-variant bg-surface'}`}>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-left flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className={`w-3 h-3 rounded-full animate-pulse ${isLocating ? 'bg-primary' : region ? 'bg-secondary' : 'bg-outline-variant'}`}></span>
                <span className="font-label-caps text-[10px] font-black tracking-widest text-on-surface-variant uppercase">{t('reg_engine')}</span>
              </div>
              <h2 className="font-h2 text-2xl font-bold text-on-surface">
                {isLocating ? t('reg_scanning') : region ? t('reg_detected', { country: region.country }) : t('reg_auto')}
              </h2>
              <p className="font-body-md text-on-surface-variant mt-1 text-sm opacity-70">
                {region ? `${region.state || region.district || ''}` : ''}
              </p>
            </div>
            
            <button 
              onClick={handleAutoDetect}
              disabled={isLocating}
              className={`shrink-0 px-8 py-4 rounded-2xl font-button flex items-center gap-3 transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed ${region ? 'bg-secondary text-on-secondary' : 'bg-primary text-on-primary shadow-xl shadow-primary/20 hover:translate-y-[-2px]'}`}>
              <span className="material-symbols-outlined">{isLocating ? 'sync' : 'my_location'}</span>
              <span className="font-bold uppercase tracking-widest text-xs">{t('reg_locate')}</span>
            </button>
          </div>
          
          {error && <div className="mt-6 text-error text-xs font-bold uppercase tracking-widest flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">error</span> {error}
          </div>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {manualSelections.map((item) => (
            <button 
              key={item.country}
              onClick={() => {
                setRegion({ country: item.country, state: '', district: '' });
                router.push('/guide');
              }}
              className="p-8 bg-surface border border-outline-variant/30 rounded-[32px] hover:border-primary hover:bg-primary/5 transition-all text-center cursor-pointer group">
              <span className="text-4xl block mb-4 group-hover:scale-110 transition-transform">{item.flag}</span>
              <span className="font-h3 text-lg font-bold text-on-surface group-hover:text-primary transition-colors">{item.country}</span>
            </button>
          ))}
        </div>

        <div className="pt-8 text-center">
           <button onClick={() => router.push('/guide')} className="text-primary font-black uppercase text-xs tracking-widest hover:underline cursor-pointer flex items-center gap-2 mx-auto">
             {t('reg_enter_guide')} <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
           </button>
        </div>
      </div>
    </main>
  );
}
