import { useState, useRef, useEffect } from 'react';
import { Send, Bot, Paperclip } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Input, IconButton, Typography } from '@maxhub/max-ui';
import { cn } from '../lib/utils';
import { useMaxBridge } from '../hooks/useMaxBridge';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const formatMessageDate = (date: Date) => {
  if (isToday(date)) return 'Сегодня';
  if (isYesterday(date)) return 'Вчера';
  return format(date, 'd MMMM', { locale: ru });
};

export default function ChatView() {
  const { hapticFeedback } = useMaxBridge();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Здравствуйте! Я ваш виртуальный помощник по вопросам ЖКХ. Чем могу помочь?',
      sender: 'bot',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // Yesterday
    },
    {
      id: '2',
      text: 'Напоминаю, что до 25 числа необходимо передать показания счетчиков воды.',
      sender: 'bot',
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // Today
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    hapticFeedback('light');
    
    const newUserMsg: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');

    // Simulate bot response
    setTimeout(() => {
      hapticFeedback('medium');
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Понял вас. Сейчас проверю информацию по вашему лицевому счету...',
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
    }, 1000);
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const dateStr = formatMessageDate(message.timestamp);
    if (!groups[dateStr]) {
      groups[dateStr] = [];
    }
    groups[dateStr].push(message);
    return groups;
  }, {} as Record<string, Message[]>);

  return (
    <div className="flex flex-col flex-1 bg-slate-50 dark:bg-slate-950 relative transition-colors">
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-4">
        {Object.entries(groupedMessages).map(([dateStr, msgs]: [string, Message[]]) => (
          <div key={dateStr} className="space-y-4">
            <div className="flex justify-center">
              <span className="bg-slate-200/50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs font-medium px-3 py-1 rounded-full transition-colors">
                {dateStr}
              </span>
            </div>
            {msgs.map((msg, index) => {
              const isBot = msg.sender === 'bot';
              const showAvatar = isBot && (index === 0 || msgs[index - 1].sender !== 'bot');
              
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex w-full",
                    isBot ? "justify-start" : "justify-end"
                  )}
                >
                  {isBot && (
                    <div className="w-8 flex-shrink-0 mr-2">
                      {showAvatar && (
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center transition-colors">
                          <Bot className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div
                    className={cn(
                      "max-w-[75%] px-4 py-2.5 rounded-2xl shadow-sm transition-colors",
                      isBot 
                        ? "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-100 dark:border-slate-800" 
                        : "bg-indigo-600 dark:bg-indigo-500 text-white rounded-tr-none"
                    )}
                  >
                    <Typography.Body variant="medium" className="leading-relaxed">
                      {msg.text}
                    </Typography.Body>
                    <div 
                      className={cn(
                        "text-[10px] mt-1 text-right opacity-70",
                        isBot ? "text-slate-400 dark:text-slate-500" : "text-indigo-100 dark:text-indigo-50"
                      )}
                    >
                      {format(msg.timestamp, 'HH:mm')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex-none p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors">
        <div className="flex items-center gap-2">
          <IconButton mode="secondary" size="large" className="flex-shrink-0">
            <Paperclip className="w-5 h-5" />
          </IconButton>
          <Input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Написать сообщение..."
            className="flex-1"
          />
          <IconButton 
            mode="primary"
            size="large"
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="flex-shrink-0"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
