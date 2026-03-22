/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { MessageSquare, Droplets, Receipt, Sun, Moon, ChevronDown, User } from 'lucide-react';
import { MaxUI, Typography } from '@maxhub/max-ui';
import { useMaxBridge } from './hooks/useMaxBridge';
import ChatView from './components/ChatView';
import MetersView from './components/MetersView';
import DocumentsView from './components/DocumentsView';
import ProfileView from './components/ProfileView';
import { cn } from './lib/utils';

export type Tab = 'chat' | 'meters' | 'documents' | 'profile';

export interface Property {
  id: string;
  name: string;
  address: string;
}

export type PaymentType = 'card' | 'sbp' | 'mirpay';

export interface PaymentMethod {
  id: string;
  type: PaymentType;
  name: string;
}

const INITIAL_PROPERTIES: Property[] = [
  { id: '1', name: 'Основная квартира', address: 'ул. Пушкина, д. 10, кв. 45' },
  { id: '2', name: 'Квартира родителей', address: 'пр. Ленина, д. 25, кв. 12' },
];

const INITIAL_PAYMENT_METHODS: PaymentMethod[] = [
  { id: '1', type: 'card', name: '•••• 4242' },
  { id: '2', type: 'sbp', name: 'СБП (Т-Банк)' },
];

export default function App() {
  const { isReady, startParam, hapticFeedback } = useMaxBridge();
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(INITIAL_PAYMENT_METHODS);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('all');

  useEffect(() => {
    if (startParam) {
      if (['chat', 'meters', 'history', 'documents'].includes(startParam)) {
        setActiveTab(startParam as Tab);
      }
    }
  }, [startParam]);

  const handleTabChange = (tab: Tab) => {
    hapticFeedback('light');
    setActiveTab(tab);
  };

  const toggleTheme = () => {
    hapticFeedback('light');
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const tabs = [
    { id: 'chat', icon: MessageSquare, label: 'Чат' },
    { id: 'meters', icon: Droplets, label: 'Счетчики' },
    { id: 'documents', icon: Receipt, label: 'Счета' },
    { id: 'profile', icon: User, label: 'Профиль' },
  ] as const;

  if (!isReady) return null;

  return (
    <MaxUI colorScheme={theme} platform="ios">
      <div className={cn("fixed inset-0 flex flex-col overflow-hidden font-sans transition-colors", theme === 'dark' ? 'dark bg-slate-950 text-slate-50' : 'bg-slate-50 text-slate-900')}>
        <header className="bg-white dark:bg-slate-900 px-4 py-3 pt-safe shadow-sm z-10 flex items-center justify-between transition-colors flex-shrink-0">
          <div className="flex flex-col flex-1 min-w-0 mr-4">
            {activeTab === 'profile' ? (
              <Typography.Headline variant="medium-strong" className="text-slate-800 dark:text-slate-100 truncate">
                Профиль
              </Typography.Headline>
            ) : (
              <div className="relative inline-block max-w-full">
                <select 
                  value={selectedPropertyId}
                  onChange={(e) => {
                    hapticFeedback('light');
                    setSelectedPropertyId(e.target.value);
                  }}
                  className="appearance-none bg-transparent text-lg font-bold text-slate-800 dark:text-slate-100 pr-6 focus:outline-none cursor-pointer w-full truncate"
                >
                  <option value="all">Все объекты</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <ChevronDown className="w-5 h-5 text-slate-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <main className="flex-1 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors">
          {activeTab === 'chat' && <ChatView />}
          {activeTab === 'meters' && <div className="flex-1 overflow-y-auto"><MetersView propertyId={selectedPropertyId} properties={properties} /></div>}
          {activeTab === 'documents' && <div className="flex-1 overflow-y-auto"><DocumentsView propertyId={selectedPropertyId} properties={properties} /></div>}
          {activeTab === 'profile' && <div className="flex-1 overflow-y-auto"><ProfileView properties={properties} setProperties={setProperties} paymentMethods={paymentMethods} setPaymentMethods={setPaymentMethods} /></div>}
        </main>

        <nav className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 py-2 pb-safe z-10 transition-colors flex-shrink-0">
          <div className="flex justify-around items-center">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    "flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-colors",
                    isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                  )}
                >
                  <Icon className={cn("w-6 h-6 mb-1", isActive && "fill-indigo-50 dark:fill-indigo-900/50")} />
                  <span className="text-[10px] font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </MaxUI>
  );
}

