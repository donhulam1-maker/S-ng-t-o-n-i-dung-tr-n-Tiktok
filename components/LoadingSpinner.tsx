
import React from 'react';
import { LotusIcon } from './icons';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 py-16">
      <LotusIcon className="w-16 h-16 text-emerald-600 animate-spin" />
      <p className="text-stone-600 text-lg">Đang gieo duyên sáng tạo...</p>
    </div>
  );
};

export default LoadingSpinner;
