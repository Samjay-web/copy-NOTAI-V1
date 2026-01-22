
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Settings2, BarChart3 } from 'lucide-react';
import ExcelImport from './ExcelImport';
import { ModelType } from '../types';

interface Props {
  onNavigate?: (to: ModelType) => void;
}

const CVPModel: React.FC<Props> = ({ onNavigate }) => {
  const [actualPrice, setActualPrice] = useState(100);
  const [actualUnitCost, setActualUnitCost] = useState(60);
  const [actualFixedCost, setActualFixedCost] = useState(200000);
  const [actualSales, setActualSales] = useState(6000);

  const [simPrice, setSimPrice] = useState(110);
  const [simUnitCost, setSimUnitCost] = useState(55);
  const [simFixedCost, setSimFixedCost] = useState(220000);
  const [simSales, setSimSales] = useState(6500);

  const calculateMetrics = (p: number, v: number, f: number, q: number) => {
    const contributionMargin = p - v;
    const cmRatio = contributionMargin / p;
    const breakevenVolume = Math.ceil(f / contributionMargin);
    const profit = q * contributionMargin - f;
    const revenue = p * q;
    return { contributionMargin, cmRatio, breakevenVolume, profit, revenue };
  };

  const actualMetrics = calculateMetrics(actualPrice, actualUnitCost, actualFixedCost, actualSales);
  const simMetrics = calculateMetrics(simPrice, simUnitCost, simFixedCost, simSales);

  const chartData = [
    { name: '营业收入', 实际: actualMetrics.revenue, 模拟: simMetrics.revenue },
    { name: '边际贡献', 实际: actualMetrics.contributionMargin * actualSales, 模拟: simMetrics.contributionMargin * simSales },
    { name: '固定成本', 实际: actualFixedCost, 模拟: simFixedCost },
    { name: '营业利润', 实际: actualMetrics.profit, 模拟: simMetrics.profit },
  ];

  const handleImport = (values: number[]) => {
    setActualPrice(values[0]);
    setActualUnitCost(values[1]);
    setActualFixedCost(values[2]);
    setActualSales(values[3]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2 dark:text-white">
              <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
              实际经营数据
            </h3>
            <ExcelImport templateName="实际经营数据" fields={['单价', '变动成本', '固定成本', '实际销量']} sampleData="100, 60, 200000, 6000" onImport={handleImport} />
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">单价 (P)</label>
                <input type="number" value={actualPrice} onChange={(e) => setActualPrice(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">单位变动 (V)</label>
                <input type="number" value={actualUnitCost} onChange={(e) => setActualUnitCost(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">固定成本 (F)</label>
                <input type="number" value={actualFixedCost} onChange={(e) => setActualFixedCost(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">实际销量 (Q)</label>
                <input type="number" value={actualSales} onChange={(e) => setActualSales(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl h-fit">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-6"><Settings2 className="w-5 h-5 text-blue-400" /> 模拟测算参数</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">模拟单价</label><input type="number" value={simPrice} onChange={(e) => setSimPrice(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" /></div>
              <div><label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">模拟单位成本</label><input type="number" value={simUnitCost} onChange={(e) => setSimUnitCost(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">模拟固定成本</label><input type="number" value={simFixedCost} onChange={(e) => setSimFixedCost(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" /></div>
              <div><label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">模拟销量</label><input type="number" value={simSales} onChange={(e) => setSimSales(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">保本点差异</div>
            <div className={`text-xl font-black ${simMetrics.breakevenVolume < actualMetrics.breakevenVolume ? 'text-emerald-500' : 'text-rose-500'}`}>{simMetrics.breakevenVolume - actualMetrics.breakevenVolume > 0 ? '+' : ''}{simMetrics.breakevenVolume - actualMetrics.breakevenVolume}</div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">模拟利润增量</div>
            <div className={`text-xl font-black ${simMetrics.profit > actualMetrics.profit ? 'text-emerald-500' : 'text-rose-500'}`}>¥{((simMetrics.profit - actualMetrics.profit) / 10000).toFixed(1)}w</div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">模拟边际贡献率</div>
            <div className="text-xl font-black text-blue-600">{(simMetrics.cmRatio * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
             <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">安全边际率(拟)</div>
             <div className="text-xl font-black text-slate-900 dark:text-white">{(((simSales - simMetrics.breakevenVolume) / simSales) * 100).toFixed(1)}%</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold flex items-center gap-2 dark:text-white"><BarChart3 className="w-5 h-5 text-blue-600" /> 实际 vs 模拟：关键经营指标对比</h3>
          </div>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="top" align="right" height={36} />
                <Bar dataKey="实际" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="模拟" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVPModel;
