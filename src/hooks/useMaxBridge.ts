import { useEffect, useState } from 'react';

export function useMaxBridge() {
  const [isReady, setIsReady] = useState(false);
  const [startParam, setStartParam] = useState<string | null>(null);

  useEffect(() => {
    // Simulate MAX Bridge initialization
    setIsReady(true);
    
    // Simulate getting startParam from URL (e.g. ?startParam=meters)
    const urlParams = new URLSearchParams(window.location.search);
    const param = urlParams.get('startParam');
    if (param) {
      setStartParam(param);
    }
  }, []);

  const hapticFeedback = (type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        switch (type) {
          case 'light': navigator.vibrate(10); break;
          case 'medium': navigator.vibrate(20); break;
          case 'heavy': navigator.vibrate(30); break;
          case 'success': navigator.vibrate([10, 50, 20]); break;
          case 'warning': navigator.vibrate([20, 50, 20]); break;
          case 'error': navigator.vibrate([30, 50, 30, 50, 30]); break;
        }
      }
    } catch (e) {
      console.warn('Haptic feedback failed:', e);
    }
  };

  const showPopup = (params: { title: string; message: string; buttons?: any[] }) => {
    console.log('Popup:', params.title, params.message);
    // In a real app, this would trigger a custom modal state
  };

  return { isReady, startParam, hapticFeedback, showPopup };
}
