import React, { useState } from 'react';
import { Download, AlertTriangle, ChevronRight, CheckCircle2, Home, Receipt, CreditCard } from 'lucide-react';
import { Button, Typography } from '@maxhub/max-ui';
import { cn } from '../lib/utils';
import { useMaxBridge } from '../hooks/useMaxBridge';
import { Property } from '../App';

interface Bill {
  id: string;
  propertyId: string;
  month: string;
  amount: number;
  status: 'paid' | 'unpaid' | 'overdue';
  dueDate: string;
  paymentDate?: string;
}

const BILLS: Bill[] = [
  { id: '1', propertyId: '1', month: 'Март 2026', amount: 4850.00, status: 'unpaid', dueDate: '10.04.2026' },
  { id: '2', propertyId: '1', month: 'Февраль 2026', amount: 4500.50, status: 'paid', dueDate: '10.03.2026', paymentDate: '10.03.2026' },
  { id: '3', propertyId: '1', month: 'Январь 2026', amount: 4200.00, status: 'paid', dueDate: '10.02.2026', paymentDate: '12.02.2026' },
  { id: '4', propertyId: '1', month: 'Декабрь 2025', amount: 4800.20, status: 'paid', dueDate: '10.01.2026', paymentDate: '15.01.2026' },
  { id: '5', propertyId: '2', month: 'Март 2026', amount: 3200.00, status: 'unpaid', dueDate: '10.04.2026' },
  { id: '6', propertyId: '2', month: 'Февраль 2026', amount: 3150.00, status: 'paid', dueDate: '10.03.2026', paymentDate: '10.03.2026' },
];

export default function DocumentsView({ propertyId, properties }: { propertyId: string, properties: Property[] }) {
  const { hapticFeedback, showPopup } = useMaxBridge();
  const [activeDoc, setActiveDoc] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');

  const handlePay = (doc: Bill) => {
    hapticFeedback('medium');
    showPopup({
      title: 'Оплата ЕПД',
      message: `Переход к оплате счета за ${doc.month} на сумму ${doc.amount} ₽`,
    });
  };

  const handleDownloadBill = (e: React.MouseEvent) => {
    e.stopPropagation();
    hapticFeedback('light');
    showPopup({
      title: 'Скачивание',
      message: 'Квитанция сохранена в загрузки',
    });
  };

  const handleDownloadReceipt = (e: React.MouseEvent) => {
    e.stopPropagation();
    hapticFeedback('light');
    showPopup({
      title: 'Скачивание',
      message: 'Чек об оплате сохранен в загрузки',
    });
  };

  const propertyDocs = propertyId === 'all' ? BILLS : BILLS.filter(d => d.propertyId === propertyId);
  const filteredDocs = propertyDocs.filter(d => {
    if (filter === 'unpaid') return d.status === 'unpaid' || d.status === 'overdue';
    if (filter === 'paid') return d.status === 'paid';
    return true;
  });

  const hasOverdue = propertyDocs.some(d => d.status === 'overdue');

  return (
    <div className="p-4 space-y-4 pb-20">
      {hasOverdue && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-100 dark:border-red-800/50 rounded-2xl p-4 flex items-start gap-3 transition-colors">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <Typography.Body variant="small" className="text-red-900 dark:text-red-100 leading-relaxed">
            У вас есть неоплаченная задолженность. Пожалуйста, погасите долг во избежание начисления пеней.
          </Typography.Body>
        </div>
      )}

      <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-xl">
        <button 
          onClick={() => { hapticFeedback('light'); setFilter('all'); }}
          className={cn("flex-1 py-1.5 text-sm font-medium rounded-lg transition-colors", filter === 'all' ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400")}
        >
          Все
        </button>
        <button 
          onClick={() => { hapticFeedback('light'); setFilter('unpaid'); }}
          className={cn("flex-1 py-1.5 text-sm font-medium rounded-lg transition-colors", filter === 'unpaid' ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400")}
        >
          К оплате
        </button>
        <button 
          onClick={() => { hapticFeedback('light'); setFilter('paid'); }}
          className={cn("flex-1 py-1.5 text-sm font-medium rounded-lg transition-colors", filter === 'paid' ? "bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400")}
        >
          Оплаченные
        </button>
      </div>

      <div className="space-y-4">
        {filteredDocs.length === 0 && (
          <div className="text-center py-10 text-slate-500 dark:text-slate-400">
            Нет счетов в этой категории
          </div>
        )}
        {filteredDocs.map((doc) => {
          const isExpanded = activeDoc === doc.id;
          const isPaid = doc.status === 'paid';
          
          return (
            <div
              key={doc.id}
              className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden transition-colors"
            >
              <div 
                onClick={() => {
                  hapticFeedback('light');
                  setActiveDoc(isExpanded ? null : doc.id);
                }}
                className="p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-colors",
                  isPaid ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" : "bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400"
                )}>
                  <Receipt className="w-6 h-6" />
                </div>
                
                <div className="flex-1 min-w-0">
                  {propertyId === 'all' && (
                    <div className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 mb-0.5 flex items-center gap-1">
                      <Home className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{properties.find(p => p.id === doc.propertyId)?.name || 'Неизвестный объект'}</span>
                    </div>
                  )}
                  <Typography.Headline variant="small-strong" className="text-slate-900 dark:text-slate-100 truncate block">Счет за {doc.month}</Typography.Headline>
                  <div className="flex items-center gap-2 mt-0.5">
                    {isPaid ? (
                      <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Оплачено {doc.paymentDate}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-orange-600 dark:text-orange-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> К оплате до {doc.dueDate}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right flex-shrink-0 flex items-center gap-3">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {doc.amount.toLocaleString('ru-RU')} ₽
                  </div>
                  <ChevronRight className={cn(
                    "w-5 h-5 text-slate-400 dark:text-slate-500 transition-transform",
                    isExpanded && "rotate-90"
                  )} />
                </div>
              </div>

              {isExpanded && (
                <div
                  className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 p-4 space-y-4 transition-colors"
                >
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-slate-500 dark:text-slate-400 mb-1">Содержание жилого помещения</div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">1 250.00 ₽</div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400 mb-1">Отопление</div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">1 800.00 ₽</div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400 mb-1">Водоснабжение</div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">950.00 ₽</div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400 mb-1">Электроэнергия</div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">850.00 ₽</div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    {!isPaid && (
                      <Button
                        mode="primary"
                        size="large"
                        onClick={() => handlePay(doc)}
                        className="w-full"
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Оплатить {doc.amount.toLocaleString('ru-RU')} ₽
                      </Button>
                    )}
                    <div className="flex gap-2">
                      <Button
                        mode="secondary"
                        size="large"
                        onClick={handleDownloadBill}
                        className="flex-1"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Квитанция
                      </Button>
                      {isPaid && (
                        <Button
                          mode="secondary"
                          size="large"
                          onClick={handleDownloadReceipt}
                          className="flex-1"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Чек
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
