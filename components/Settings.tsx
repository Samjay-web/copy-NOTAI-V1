
import React from 'react';
import { 
  Settings as SettingsIcon, 
  Monitor, 
  ShieldCheck
} from 'lucide-react';
import { ThemeType } from '../types';

interface SettingsProps {
  theme: ThemeType;
  onThemeChange: (t: ThemeType) => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  theme,
  onThemeChange
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <h2 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
        <SettingsIcon className="w-8 h-8 text-blue-600" /> 系统设置
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 外观与偏好 */}
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-3 mb-10">
            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <SettingsIcon className="w-5 h-5 text-slate-500" />
            </div>
            <h3 className="text-xl font-bold dark:text-white">外观与偏好</h3>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl">
                    <Monitor className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold dark:text-white text-sm">视觉主题</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Interface Theme</div>
                  </div>
                </div>
                <div className="flex bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
                  <button onClick={() => onThemeChange('light')} className={`px-3 py-2 rounded-lg text-[10px] font-bold transition-all ${theme === 'light' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>明亮</button>
                  <button onClick={() => onThemeChange('system')} className={`px-3 py-2 rounded-lg text-[10px] font-bold transition-all ${theme === 'system' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>系统</button>
                  <button onClick={() => onThemeChange('dark')} className={`px-3 py-2 rounded-lg text-[10px] font-bold transition-all ${theme === 'dark' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}>暗黑</button>
                </div>
              </div>
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 mb-2">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-xs font-bold">数据隐私保障</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">数据仅存于本地 LocalStorage。</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
