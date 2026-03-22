import { useState } from 'react';
import { Droplets, Zap, Flame, CheckCircle2, AlertCircle, TrendingDown, TrendingUp, Home } from 'lucide-react';
import { Button, Input, Typography } from '@maxhub/max-ui';
import { cn } from '../lib/utils';
import { useMaxBridge } from '../hooks/useMaxBridge';
import { Property } from '../App';

interface Meter {
  id: string;
  propertyId: string;
  type: 'water_cold' | 'water_hot' | 'electricity' | 'gas';
  name: string;
  number: string;
  lastReading: number;
  lastDate: string;
  unit: string;
  avgConsumption: number;
}

const METERS: Meter[] = [
  { id: '1', propertyId: '1', type: 'water_cold', name: 'Холодная вода', number: '№ 12345678', lastReading: 145.2, lastDate: '20.02.2026', unit: 'м³', avgConsumption: 4.5 },
  { id: '2', propertyId: '1', type: 'water_hot', name: 'Горячая вода', number: '№ 87654321', lastReading: 89.5, lastDate: '20.02.2026', unit: 'м³', avgConsumption: 3.2 },
  { id: '3', propertyId: '1', type: 'electricity', name: 'Электроэнергия', number: '№ 55443322', lastReading: 12540, lastDate: '20.02.2026', unit: 'кВт⋅ч', avgConsumption: 150 },
  { id: '4', propertyId: '2', type: 'water_cold', name: 'Холодная вода', number: '№ 11223344', lastReading: 320.1, lastDate: '20.02.2026', unit: 'м³', avgConsumption: 5.1 },
  { id: '5', propertyId: '2', type: 'water_hot', name: 'Горячая вода', number: '№ 44332211', lastReading: 110.0, lastDate: '20.02.2026', unit: 'м³', avgConsumption: 2.8 },
];

export default function MetersView({ propertyId, properties }: { propertyId: string, properties: Property[] }) {
  const { hapticFeedback, showPopup } = useMaxBridge();
  const [readings, setReadings] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});

  const handleInputChange = (id: string, value: string) => {
    // Only allow numbers and one decimal point
    if (/^\d*\.?\d*$/.test(value)) {
      setReadings(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleSubmit = (meter: Meter) => {
    const val = parseFloat(readings[meter.id]);
    if (isNaN(val)) return;

    if (val < meter.lastReading) {
      hapticFeedback('error');
      showPopup({
        title: 'Ошибка',
        message: 'Новое показание не может быть меньше предыдущего.',
      });
      return;
    }

    const consumption = parseFloat((val - meter.lastReading).toFixed(1));

    if (consumption > meter.avgConsumption * 1.5) {
      hapticFeedback('warning');
      showPopup({
        title: 'Внимание',
        message: `Расход составил ${consumption} ${meter.unit}. Это на ${(consumption - meter.avgConsumption).toFixed(1)} больше среднего. Вы уверены?`,
      });
    } else {
      hapticFeedback('success');
    }

    setSubmitted(prev => ({ ...prev, [meter.id]: true }));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'water_cold': return <Droplets className="w-6 h-6 text-blue-500" />;
      case 'water_hot': return <Flame className="w-6 h-6 text-red-500" />;
      case 'electricity': return <Zap className="w-6 h-6 text-yellow-500" />;
      default: return <Droplets className="w-6 h-6 text-slate-500" />;
    }
  };

  return (
    <div className="p-4 space-y-4 pb-20">
      <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800/50 rounded-2xl p-4 flex items-start gap-3 transition-colors">
        <AlertCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
        <Typography.Body variant="small" className="text-indigo-900 dark:text-indigo-100 leading-relaxed">
          Показания принимаются с 15 по 25 число каждого месяца. Пожалуйста, вносите данные своевременно.
        </Typography.Body>
      </div>

      <div className="space-y-4">
        {METERS.filter(m => propertyId === 'all' || m.propertyId === propertyId).length === 0 && (
          <div className="text-center py-10 text-slate-500 dark:text-slate-400">
            Нет доступных счетчиков
          </div>
        )}
        {METERS.filter(m => propertyId === 'all' || m.propertyId === propertyId).map((meter, index) => {
          const isSubmitted = submitted[meter.id];
          const currentVal = readings[meter.id] || '';
          const consumption = currentVal ? parseFloat((parseFloat(currentVal) - meter.lastReading).toFixed(1)) : 0;
          const diff = consumption - meter.avgConsumption;
          
          return (
            <div
              key={meter.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center transition-colors">
                  {getIcon(meter.type)}
                </div>
                <div>
                  {propertyId === 'all' && (
                    <div className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 mb-0.5 flex items-center gap-1">
                      <Home className="w-3 h-3" />
                      {properties.find(p => p.id === meter.propertyId)?.name || 'Неизвестный объект'}
                    </div>
                  )}
                  <Typography.Headline variant="small-strong" className="text-slate-900 dark:text-slate-100 block">{meter.name}</Typography.Headline>
                  <Typography.Body variant="small" className="text-slate-500 dark:text-slate-400 block">{meter.number}</Typography.Body>
                </div>
              </div>

              <div className="flex justify-between items-center mb-4 text-sm">
                <span className="text-slate-500 dark:text-slate-400">Пред. показание:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {meter.lastReading} {meter.unit} <span className="text-xs text-slate-400 dark:text-slate-500 font-normal">({meter.lastDate})</span>
                </span>
              </div>

              {isSubmitted ? (
                <div className="flex items-center justify-center gap-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 py-3 rounded-xl font-medium text-sm transition-colors">
                  <CheckCircle2 className="w-5 h-5" />
                  Показания переданы
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        type="text"
                        inputMode="decimal"
                        value={currentVal}
                        onChange={(e) => handleInputChange(meter.id, e.target.value)}
                        placeholder="0.0"
                        className="w-full text-lg font-medium"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 font-medium pointer-events-none">
                        {meter.unit}
                      </span>
                    </div>
                    <Button
                      mode="primary"
                      size="large"
                      onClick={() => handleSubmit(meter)}
                      disabled={!currentVal || isNaN(parseFloat(currentVal))}
                    >
                      Отправить
                    </Button>
                  </div>
                  
                  {currentVal && !isNaN(parseFloat(currentVal)) && parseFloat(currentVal) >= meter.lastReading && (
                    <div 
                      className="flex items-center justify-between text-sm pt-2 border-t border-slate-100 dark:border-slate-800 transition-colors"
                    >
                      <span className="text-slate-500 dark:text-slate-400">Расход: <span className="font-medium text-slate-900 dark:text-slate-100">{consumption} {meter.unit}</span></span>
                      
                      <div className={cn(
                        "flex items-center gap-1 text-xs font-medium",
                        diff > 0 ? "text-orange-500" : "text-emerald-500"
                      )}>
                        {diff > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(diff).toFixed(1)} {meter.unit} к среднему
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
