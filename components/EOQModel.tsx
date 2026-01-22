
import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Package, Settings2, BarChart3 } from 'lucide-react';
import ExcelImport from './ExcelImport';
import { ModelType } from '../types';

interface Props {
  onNavigate?: (to: ModelType) => void;
}

const EOQModel: React.FC<Props> = ({ onNavigate }) => {
  // 实际采购数据
  const [actDemand, setActDemand] = useState(12000);
  const [actOrderCost, setActOrderCost] = useState(500);
  const [actHoldingCost, setActHoldingCost] = useState(2);

  // 模拟优化参数
  const [simDemand, setSimDemand] = useState(12000);
  const [simOrderCost, setSimOrderCost] = useState(400); 
  const [simHoldingCost, setSimHoldingCost] = useState(1.5); 

  const calculateEOQ = (D: number, S: number, H: number) => {
    const eoq = Math.sqrt((2 * D * S) / H);
    const totalOrders = D / eoq;
    const cycleTime = 365 / totalOrders;
    const totalCost = (D / eoq) * S + (eoq / 2) * H;
    return { eoq: Math.round(eoq), totalOrders, cycleTime, totalCost };
  };

  const actual = calculateEOQ(actDemand, actOrderCost, actHoldingCost);
  const simulated = calculateEOQ(simDemand, simOrderCost, simHoldingCost);

  const costComparisonData = useMemo(() => {
    const data = [];
    const maxEOQ = Math.max(actual.eoq, simulated.eoq);
    const step = Math.floor(maxEOQ / 10);
    for (let q = step; q <= maxEOQ * 2; q += step) {
      data.push({
        quantity: q,
        实际总成本: (actDemand / q) * actOrderCost + (q / 2) * actHoldingCost,
        模拟总成本: (simDemand / q) * simOrderCost + (q / 2) * simHoldingCost,
      });
    }
    return data;
  }, [actual, simulated, actDemand, actOrderCost, actHoldingCost, simDemand, simOrderCost, simHoldingCost]);

  const handleImport = (values: number[]) => {
    setActDemand(values[0]);
    setActOrderCost(values[1]);
    setActHoldingCost(values[2]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <Package className="w-4 h-4" /> 实际库存数据 (当前)
            </h3>
            <ExcelImport 
              templateName="库存实际数据"
              fields={['年需求量', '订货成本', '持有成本']}
              sampleData="12000, 500, 2"
              onImport={handleImport}
            />
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">年需求总量 (D)</label>
              <input type="number" value={actDemand} onChange={(e) => setActDemand(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">单次订货成本 (S)</label>
                <input type="number" value={actOrderCost} onChange={(e) => setActOrderCost(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">单位持有成本 (H)</label>
                <input type="number" value={actHoldingCost} onChange={(e) => setActHoldingCost(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl h-fit">
          <h3 className="text-sm font-bold flex items-center gap-2 mb-6">
            <Settings2 className="w-4 h-4 text-blue-400" /> 模拟库存优化
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">模拟年需求</label>
              <input type="number" value={simDemand} onChange={(e) => setSimDemand(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">模拟订货成本</label>
                <input type="number" value={simOrderCost} onChange={(e) => setSimOrderCost(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">模拟持有成本</label>
                <input type="number" value={simHoldingCost} onChange={(e) => setSimHoldingCost(Number(e.target.value))} className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="text-[10px] font-bold text-slate-400 mb-1">EOQ 变动</div>
            <div className="text-xl font-black text-blue-600 dark:text-blue-400">
              {actual.eoq} → {simulated.eoq}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">优化后订货量变化 {((simulated.eoq - actual.eoq) / actual.eoq * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="text-[10px] font-bold text-slate-400 mb-1">库存总成本节省</div>
            <div className="text-xl font-black text-emerald-500">
              ¥{(actual.totalCost - simulated.totalCost).toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">年化成本降幅 {((actual.totalCost - simulated.totalCost) / actual.totalCost * 100).toFixed(1)}%</div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <div className="text-[10px] font-bold text-slate-400 mb-1">周转效率提升</div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {simulated.totalOrders.toFixed(1)} <span className="text-xs font-normal">次/年</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">原频率 {actual.totalOrders.toFixed(1)} 次/年</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2 dark:text-white">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" /> 库存总成本曲线：实际方案 vs 模拟优化
          </h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={costComparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="quantity" axisLine={false} tickLine={false} label={{ value: '订货量 (Q)', position: 'insideBottom', offset: -5 }} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="top" align="right" height={36} />
                <Line type="monotone" dataKey="实际总成本" stroke="#cbd5e1" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                <Line type="monotone" dataKey="模拟总成本" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EOQModel;
