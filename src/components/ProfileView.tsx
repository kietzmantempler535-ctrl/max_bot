import { useState } from 'react';
import { Plus, MapPin, Home, Trash2, CreditCard, Smartphone, Wallet } from 'lucide-react';
import { Button, Input, Typography, IconButton } from '@maxhub/max-ui';
import { useMaxBridge } from '../hooks/useMaxBridge';
import { Property, PaymentMethod, PaymentType } from '../App';

export default function ProfileView({ 
  properties, 
  setProperties,
  paymentMethods,
  setPaymentMethods
}: { 
  properties: Property[], 
  setProperties: (p: Property[]) => void,
  paymentMethods: PaymentMethod[],
  setPaymentMethods: (p: PaymentMethod[]) => void
}) {
  const { hapticFeedback } = useMaxBridge();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  
  const [payType, setPayType] = useState<PaymentType>('card');
  const [payName, setPayName] = useState('');

  const handleAdd = () => {
    if (!name.trim() || !address.trim()) return;
    hapticFeedback('medium');
    setProperties([...properties, { id: Date.now().toString(), name: name.trim(), address: address.trim() }]);
    setName('');
    setAddress('');
  };

  const handleDelete = (id: string) => {
    hapticFeedback('light');
    setProperties(properties.filter(p => p.id !== id));
  };

  const handleAddPayment = () => {
    if (!payName.trim() && payType === 'card') return;
    hapticFeedback('medium');
    
    let finalName = payName.trim();
    if (payType === 'mirpay') finalName = 'Mir Pay';
    else if (payType === 'sbp' && !finalName) finalName = 'СБП';
    else if (payType === 'card') finalName = `•••• ${finalName.slice(-4)}`;

    setPaymentMethods([...paymentMethods, { id: Date.now().toString(), type: payType, name: finalName }]);
    setPayName('');
  };

  const handleDeletePayment = (id: string) => {
    hapticFeedback('light');
    setPaymentMethods(paymentMethods.filter(p => p.id !== id));
  };

  const getPaymentIcon = (type: PaymentType) => {
    switch (type) {
      case 'card': return <CreditCard className="w-5 h-5 text-indigo-500" />;
      case 'sbp': return <Smartphone className="w-5 h-5 text-emerald-500" />;
      case 'mirpay': return <Wallet className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="p-4 space-y-6 pb-20 overflow-y-auto">
      <div className="space-y-4">
        <Typography.Headline variant="medium-strong" className="text-slate-900 dark:text-slate-100">Мои объекты</Typography.Headline>
        {properties.map(p => (
          <div key={p.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between transition-colors">
            <div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Home className="w-4 h-4 text-indigo-500" />
                {p.name}
              </div>
              <div className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1.5">
                <MapPin className="w-3 h-3 flex-shrink-0" /> 
                <span className="truncate max-w-[200px]">{p.address}</span>
              </div>
            </div>
            <IconButton mode="secondary" onClick={() => handleDelete(p.id)}>
              <Trash2 className="w-4 h-4 text-red-500" />
            </IconButton>
          </div>
        ))}
        {properties.length === 0 && (
          <div className="text-center py-8 text-slate-500 dark:text-slate-400">
            Нет добавленных объектов
          </div>
        )}
      </div>

      <div className="space-y-4 bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
        <Typography.Headline variant="small-strong" className="text-slate-900 dark:text-slate-100">Добавить новый объект</Typography.Headline>
        <div className="space-y-3">
          <Input 
            placeholder="Название (например, Дача)" 
            value={name} 
            onChange={e => setName(e.target.value)} 
          />
          <Input 
            placeholder="Адрес" 
            value={address} 
            onChange={e => setAddress(e.target.value)} 
          />
          <Button 
            mode="primary" 
            size="large"
            className="w-full" 
            onClick={handleAdd} 
            disabled={!name.trim() || !address.trim()}
          >
            <Plus className="w-5 h-5 mr-2" /> Добавить
          </Button>
        </div>
      </div>

      {/* Payment Methods Section */}
      <div className="space-y-4 pt-4">
        <Typography.Headline variant="medium-strong" className="text-slate-900 dark:text-slate-100">Способы оплаты</Typography.Headline>
        
        <div className="space-y-3">
          {paymentMethods.map(p => (
            <div key={p.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center flex-shrink-0">
                  {getPaymentIcon(p.type)}
                </div>
                <Typography.Headline variant="small-strong" className="text-slate-900 dark:text-slate-100">
                  {p.name}
                </Typography.Headline>
              </div>
              <IconButton mode="secondary" onClick={() => handleDeletePayment(p.id)}>
                <Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" />
              </IconButton>
            </div>
          ))}

          {paymentMethods.length === 0 && (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
              Нет добавленных способов оплаты
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 space-y-4 transition-colors">
          <Typography.Headline variant="small-strong" className="text-slate-900 dark:text-slate-100">Добавить способ оплаты</Typography.Headline>
          <div className="space-y-3">
            <select 
              value={payType}
              onChange={(e) => {
                setPayType(e.target.value as PaymentType);
                setPayName('');
              }}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            >
              <option value="card">Банковская карта</option>
              <option value="sbp">СБП (Система быстрых платежей)</option>
              <option value="mirpay">Mir Pay</option>
            </select>
            
            {payType === 'card' && (
              <Input 
                placeholder="Номер карты (последние 4 цифры)" 
                value={payName} 
                onChange={e => setPayName(e.target.value.replace(/\D/g, '').slice(0, 4))} 
                inputMode="numeric"
              />
            )}
            {payType === 'sbp' && (
              <Input 
                placeholder="Название банка (например, Сбербанк)" 
                value={payName} 
                onChange={e => setPayName(e.target.value)} 
              />
            )}
            
            <Button 
              mode="primary" 
              size="large"
              className="w-full" 
              onClick={handleAddPayment} 
              disabled={payType === 'card' && payName.length < 4}
            >
              <Plus className="w-5 h-5 mr-2" /> Добавить способ оплаты
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
