
import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Settings2, Activity } from 'lucide-react';
import ExcelImport from './ExcelImport';
import { ModelType } from '../types';

interface Props {
  onNavigate?: (to: ModelType) => void;
}

const ROIModel: React.FC<Props> = ({ onNavigate }) => {
  const [actualInvest, setActualInvest] = useState(1000000);
  const [actualFlow, setActualFlow] = useState(300000);
  const [actualRate, setActualRate] = useState(8);
  const [actualYears, setActualYears] = useState(5);

  const [simInvest, setSimInvest] = useState(800000);
  const [simFlow, setSimFlow] = useState(280000);
  const [simRate, setSimRate] = useState(8);
  const [simYears, setSimYears] = useState(5);

  const calculateROI = (inv: number, flow: number, rate: number, years: number) => {
    let npv = -inv;
    const flows = [{ year: 0, actualFlow: -inv, cumulative: -inv }];
    for (let i = 1; i <= years; i++) {
      const discounted = flow / Math.pow(1 + rate / 100, i);
      npv += discounted;
      flows.push({ year: i, actualFlow: flow, cumulative: flows[i - 1].cumulative + flow });
    }
    const simpleROI = ((flow * years - inv) / inv) * 100;
    const payback = inv / flow;
    return { npv, simpleROI, payback, flows };
  };

  const actualRes = calculateROI(actualInvest, actualFlow, actualRate, actualYears);
  const simRes = calculateROI(simInvest, simFlow, simRate, simYears);

  const comparisonData = useMemo(() => {
    const data = [];
    const maxYears = Math.max(actualYears, simYears);
    for (let i = 0; i <= maxYears; i++) {
      data.push({
        year: `第${i}年`,
        实际累计: actualRes.flows[i]?.cumulative || null,
        模拟累计: simRes.flows[i]?.cumulative || null,
      });
    }
    return data;
  }, [actualRes, simRes, actualYears, simYears]);

  const handleImport = (values: number[]) => {
    setActualInvest(values[0]);
    setActualFlow(values[1]);
    setActualRate(values[2]);
    setActualYears(values[3]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2 dark:text-white"><div className="w-1.5 h-6 bg-emerald-600 rounded-full" />实际投资数据</h3>
            <ExcelImport templateName="投资回报数据" fields={['初始投资', '年现金流', '折现率', '年限']} sampleData="1000000, 300000, 8, 5" onImport={handleImport} />
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">初始投资</label><input type="number" value={actualInvest} onChange={(e) => setActualInvest(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" /></div>
              <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">年度现金流</label><input type="number" value={actualFlow} onChange={(e) => setActualFlow(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">折现率 (%)</label><input type="number" value={actualRate} onChange={(e) => setActualRate(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" /></div>
              <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">年限</label><input type="number" value={actualYears} onChange={(e) => setActualYears(Number(e.target.value))} className="w-full px-3 py-1.5 border border-slate-200 dark:border-slate-800 dark:bg-slate-950 dark:text-white rounded-lg text-sm" /></div>
            </div>
          </div>
        </div>
        <div className="bg-emerald-900 text-white p-6 rounded-2xl border border-emerald-800 shadow-xl h-fit">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-6"><Settings2 className="w-5 h-5 text-emerald-400" />模拟优化方案</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-[10px] font-bold text-emerald-300 uppercase mb-1">模拟投资</label><input type="number" value={simInvest} onChange={(e) => setSimInvest(Number(e.target.value))} className="w-full px-3 py-1.5 bg-emerald-800/50 border border-emerald-700 rounded-lg text-sm text-white" /></div>
              <div><label className="block text-[10px] font-bold text-emerald-300 uppercase mb-1">模拟现金流</label><input type="number" value={simFlow} onChange={(e) => setSimFlow(Number(e.target.value))} className="w-full px-3 py-1.5 bg-emerald-800/50 border border-emerald-700 rounded-lg text-sm text-white" /></div>
            </div>
          </div>
        </div>
      </div>
      <div className="lg:col-span-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"><div className="text-[10px] font-bold text-slate-400 mb-1">NPV 差异 (拟-实)</div><div className={`text-2xl font-black ${simRes.npv > actualRes.npv ? 'text-emerald-500' : 'text-rose-500'}`}>¥{((simRes.npv - actualRes.npv) / 10000).toFixed(1)}w</div></div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"><div className="text-[10px] font-bold text-slate-400 mb-1">回收期变动 (拟)</div><div className="text-2xl font-black text-slate-900 dark:text-white">{simRes.payback.toFixed(2)} 年</div></div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"><div className="text-[10px] font-bold text-slate-400 mb-1">模拟 ROI 表现</div><div className="text-2xl font-black text-blue-600">{simRes.simpleROI.toFixed(1)}%</div></div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2 dark:text-white"><Activity className="w-5 h-5 text-emerald-600" />累计现金流：实际支出 vs 模拟方案</h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Legend verticalAlign="top" align="right" height={36} />
                <Line type="monotone" dataKey="实际累计" stroke="#cbd5e1" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="模拟累计" stroke="#10b981" strokeWidth={4} dot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ROIModel;
