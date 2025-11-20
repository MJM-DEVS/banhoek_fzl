import React from 'react';
import { formatCurrency } from '../utils/calculation';

interface StickyMobileFooterProps {
  totalGrant: number;
}

export const StickyMobileFooter: React.FC<StickyMobileFooterProps> = ({ totalGrant }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-brand-dark/90 backdrop-blur-xl border-t border-white/5 pb-safe pt-3 px-4 md:hidden z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.3)] safe-area-pb">
       <div className="flex items-center justify-between max-w-md mx-auto mb-2">
          <div className="flex flex-col">
             <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Ihr Anspruch</span>
             <span className="text-xl font-bold text-white leading-tight tracking-tight">{formatCurrency(totalGrant)}</span>
          </div>
          
          <div className="flex items-center bg-white/10 rounded-lg px-3 py-1.5 border border-white/5">
             <div className="w-1.5 h-1.5 rounded-full bg-green-400 mr-2 shadow-[0_0_8px_rgba(74,222,128,0.5)]"></div>
             <span className="text-xs font-medium text-gray-200">Steuerfrei</span>
          </div>
       </div>
       {/* Add a little spacer for safe area on iPhones without using safe-area-inset CSS if needed, usually padding-bottom handles it */}
       <div className="h-1"></div> 
    </div>
  );
};