
import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Settings, 
  GraduationCap, 
  ArrowDown
} from 'lucide-react';
import { ModelType } from '../types';

interface KPI {
  id: string;
  name: string;
  target: number;
  actual: number;
  unit: string;
}

interface BSCModelProps {
  onNavigate?: (to: ModelType) => void;
}

const BSCModel: React.FC<BSCModelProps> = ({ onNavigate }) => {
  const [kpis, setKpis] = useState<Record<string, KPI[]>>({
    '财务维度': [
      { id: 'f1', name: 'ROE', target: 20, actual: 18.5, unit: '%' },
      { id: 'f2', name: '净利润增长', target: 15, actual: 12, unit: '%' },
    ],
    '客户维度': [
      { id: 'c1', name: '客户满意度', target: 95, actual: 92, unit: '%' },
      { id: 'c2', name: '市场占有率', target: 10, actual: 8.5, unit: '%' },
    ],
    '内部流程': [
      { id: 'p1', name: '数字化覆盖率', target: 80, actual: 75, unit: '%' },
      { id: 'p2', name: '订单交付周期', target: 5, actual: 5.5, unit: '天' },
    ],
    '学习成长': [
      { id: 'l1', name: '关键岗位储备率', target: 100, actual: 85, unit: '%' },
      { id: 'l2', name: '培训达标率', target: 98, actual: 95, unit: '%' },
    ]
  });

  const icons: Record<string, any> = {
    '财务维度': <ShieldCheck className="text-emerald-500" />,
    '客户维度': <Users className="text-blue-500" />,
    '内部流程': <Settings className="text-amber-500" />,
    '学习成长': <GraduationCap className="text-purple-500" />,
  };

  const updateKPI = (dim: string, id: string, field: 'actual' | 'target', value: number) => {
    setKpis({
      ...kpis,
      [dim]: kpis[dim].map(k => k.id === id ? { ...k, [field]: value } : k)
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 mx-auto w-full">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden transition-colors">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">企业战略地图：实际 vs 目标跟踪</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                通过四大维度的因果链条，实时监控 KPI 实际达成情况与战略目标的偏差。
              </p>
            </div>

            <div className="flex flex-col items-center gap-6">
              {(Object.entries(kpis) as [string, KPI[]][]).map(([dim, list], idx) => (
                <React.Fragment key={dim}>
                  <div className="w-full p-6 rounded-2xl border-2 bg-slate-50 dark:bg-slate-800/20 border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-400 transition-all">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">{icons[dim]}</div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{dim}</h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {list.map((k) => {
                        const progress = Math.min((k.actual / k.target) * 100, 100);
                        return (
                          <div key={k.id} className="space-y-3">
                            <div className="flex justify-between items-end">
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{k.name}</span>
                              <span className="text-xs font-mono text-slate-500">
                                {k.actual}{k.unit} / <span className="text-slate-400">{k.target}{k.unit}</span>
                              </span>
                            </div>
                            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex relative">
                              <div 
                                className={`h-full rounded-full transition-all duration-1000 ${progress >= 90 ? 'bg-emerald-500' : progress >= 70 ? 'bg-blue-500' : 'bg-rose-500'}`}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                            <div className="flex gap-4 pt-1">
                              <div className="flex-1">
                                <input 
                                  type="number" 
                                  value={k.actual} 
                                  onChange={(e) => updateKPI(dim, k.id, 'actual', Number(e.target.value))}
                                  className="w-full text-xs font-bold px-2 py-1.5 border dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {idx < Object.entries(kpis).length - 1 && (
                    <ArrowDown className="w-6 h-6 text-slate-300 animate-pulse" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BSCModel;
