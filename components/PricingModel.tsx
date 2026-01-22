
import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Tag, Settings2, TrendingUp } from 'lucide-react';
import ExcelImport from './ExcelImport';
import { ModelType } from '../types';

interface Props {
  onNavigate?: (to: ModelType) => void;
}

const PricingModel: React.FC<Props> = ({ onNavigate }) => {
  // 实际定价数据
  const [actPrice, setActPrice] = useState(100);
  const [actCost, setActCost] = useState(60);
  const [actElasticity, setActElasticity] = useState(1.5);

  // 模拟定价策略
  const [simCost, setSimCost] = useState(55); 
  const [simElasticity, setSimElasticity] = useState(1.8); 

  const solveOptimal = (cost: number, elasticity: number, reference: number) => {
    let bestP = cost;
    let maxP = -Infinity;
    for (let p = cost; p <= reference * 3; p += 1) {
      const volume = 1000 * Math.pow(p / reference, -elasticity);
      const profit = (p - cost) * volume;
      if (profit > maxP) {
        maxP = profit;
        bestP = p;
      }
    }
    return { bestP, maxP };
  };

  const actualOpt = solveOptimal(actCost, actElasticity, actPrice);
  const simulatedOpt = solveOptimal(simCost, simElasticity, actPrice);

  const chartData = useMemo(() => {
    const data = [];
    const minP = Math.min(actCost, simCost);
    const maxP = Math.max(actualOpt.bestP, simulatedOpt.bestP) * 1.5;
    const step = Math.ceil((maxP - minP) / 20);

    for (let p = minP; p <= maxP; p += step) {
      const actVolume = 1000 * Math.pow(p / actPrice, -actElasticity);
      const simVolume = 1000 * Math.pow(p / actPrice, -simElasticity);
      data.push({
        price: p,
        当前利润: (p - actCost) * actVolume,
        模拟利润: (p - simCost) * simVolume,
      });
    }
    return data;
  }, [actCost, actElasticity, actPrice, simCost, simElasticity, actualOpt.bestP, simulatedOpt.bestP]);

  const handleImport = (values: number[]) => {
    setActPrice(values[0]);
    setActCost(values[1]);
    setActElasticity(values[2]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <Tag className="w-4 h-4" /> 实际定价基准
            </h3>
            <ExcelImport 
              templateName="定价实际数据"
              fields={['当前售价', '单位成本', '价格弹性']}
              sampleData="100, 60, 1.5"
              onImport={handleImport}
            />
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">当前售价</label>
                <input type="number" value={actPrice} onChange={(e) => setActPrice(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">单位成本</label>
                <input type="number" value={actCost} onChange={(e) => setActCost(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">价格弹性系数</label>
              <input type="number" step="0.1" value={actElasticity} onChange={(e) => setActElasticity(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl h-fit">
          <h3 className="text-sm font-bold flex items-center gap-2 mb-6 text-blue-400">
            <Settings2 className="w-4 h-4" /> 模拟定价策略
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">模拟成本</label>
                <input type="number" value={simCost} onChange={(e) => setSimCost(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">模拟弹性</label>
                <input type="number" step="0.1" value={simElasticity} onChange={(e) => setSimElasticity(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-blue-500 shadow-sm relative transition-colors">
            <div className="text-[10px] font-bold text-blue-600 uppercase mb-1">当前最优定价</div>
            <div className="text-3xl font-black text-slate-900 dark:text-white">¥{actualOpt.bestP}</div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-emerald-500 shadow-sm relative transition-colors">
            <div className="text-[10px] font-bold text-emerald-600 uppercase mb-1">模拟最优定价</div>
            <div className="text-3xl font-black text-emerald-600">¥{simulatedOpt.bestP}</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <h3 className="text-lg font-bold mb-8 flex items-center gap-2 dark:text-white">
            <TrendingUp className="w-5 h-5 text-blue-600" /> 利润空间模拟：当前基准 vs 模拟策略
          </h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="price" axisLine={false} tickLine={false} label={{ value: '售价 (¥)', position: 'insideBottom', offset: -5 }} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="top" align="right" height={36} />
                <Area type="monotone" dataKey="当前利润" stroke="#cbd5e1" fill="#cbd5e1" fillOpacity={0.1} />
                <Area type="monotone" dataKey="模拟利润" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingModel;
