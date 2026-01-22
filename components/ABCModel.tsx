
import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Database, BarChart, Percent } from 'lucide-react';
import ExcelImport from './ExcelImport';
import { BarChart as ReBarChart, Bar as ReBar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ModelType } from '../types';

interface Activity {
  id: string;
  name: string;
  driver: string;
  actualCost: number;
  simMultiplier: number; 
}

interface Product {
  id: string;
  name: string;
  usagePercentages: Record<string, number>; 
}

interface Props {
  onNavigate?: (to: ModelType) => void;
}

const ABCModel: React.FC<Props> = ({ onNavigate }) => {
  // 初始作业中心
  const [activities, setActivities] = useState<Activity[]>([
    { id: '1', name: '技术研发', driver: '研发工时', actualCost: 120000, simMultiplier: 1.0 },
    { id: '2', name: '设备加工', driver: '机时', actualCost: 80000, simMultiplier: 1.0 },
    { id: '3', name: '质量检验', driver: '检验次数', actualCost: 40000, simMultiplier: 1.0 },
  ]);

  // 初始产品
  const [products, setProducts] = useState<Product[]>([
    { id: 'p1', name: '旗舰款产品', usagePercentages: { '1': 60, '2': 40, '3': 30 } },
    { id: 'p2', name: '普及款产品', usagePercentages: { '1': 40, '2': 60, '3': 70 } },
  ]);

  // 计算分配结果
  const productAnalysis = useMemo(() => {
    return products.map(p => {
      let actualAllocated = 0;
      let simAllocated = 0;

      activities.forEach(a => {
        const share = (p.usagePercentages[a.id] || 0) / 100;
        actualAllocated += a.actualCost * share;
        simAllocated += (a.actualCost * a.simMultiplier) * share;
      });

      return {
        name: p.name,
        实际总分摊: Math.round(actualAllocated),
        模拟总分摊: Math.round(simAllocated),
        差异: Math.round(simAllocated - actualAllocated)
      };
    });
  }, [activities, products]);

  // 作业项操作
  const addActivity = () => {
    const newId = Date.now().toString();
    setActivities([...activities, { 
      id: newId, 
      name: '新作业中心', 
      driver: '动因名称', 
      actualCost: 0, 
      simMultiplier: 1.0 
    }]);
  };

  const removeActivity = (id: string) => {
    setActivities(activities.filter(a => a.id !== id));
    setProducts(products.map(p => {
      const newUsage = { ...p.usagePercentages };
      delete newUsage[id];
      return { ...p, usagePercentages: newUsage };
    }));
  };

  const updateActivity = (id: string, field: keyof Activity, value: any) => {
    setActivities(activities.map(a => a.id === id ? { ...a, [field]: value } : a));
  };

  const addProduct = () => {
    setProducts([...products, { 
      id: Date.now().toString(), 
      name: '新产品', 
      usagePercentages: {} 
    }]);
  };

  const handleImport = (values: number[]) => {
    const newActivities = [...activities];
    for (let i = 0; i < Math.min(newActivities.length, values.length / 2); i++) {
      newActivities[i].actualCost = values[i * 2];
      newActivities[i].simMultiplier = values[i * 2 + 1];
    }
    setActivities(newActivities);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10">
      <div className="lg:col-span-8 space-y-6">
        {/* 作业中心配置区 */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2 dark:text-white">
              <Database className="w-5 h-5 text-blue-600" /> 作业中心与模拟系数
            </h3>
            <div className="flex gap-2">
              <ExcelImport 
                templateName="作业配置数据" 
                fields={['实际成本', '模拟系数']} 
                sampleData="120000, 0.9, 80000, 1.1" 
                onImport={handleImport} 
              />
              <button onClick={addActivity} className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-bold shadow-lg shadow-blue-600/20">
                <Plus className="w-4 h-4" /> 添加作业
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100 dark:border-slate-800">
                  <th className="pb-3 pl-2">作业名称</th>
                  <th className="pb-3">成本动因</th>
                  <th className="pb-3">实际总额 (¥)</th>
                  <th className="pb-3 text-blue-600">模拟系数 (×)</th>
                  <th className="pb-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {activities.map((act) => (
                  <tr key={act.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pl-2">
                      <input value={act.name} onChange={(e) => updateActivity(act.id, 'name', e.target.value)} className="bg-transparent border-b border-transparent focus:border-blue-500 outline-none w-full font-medium dark:text-slate-200" />
                    </td>
                    <td className="py-3">
                      <input value={act.driver} onChange={(e) => updateActivity(act.id, 'driver', e.target.value)} className="bg-transparent border-b border-transparent focus:border-blue-500 outline-none w-full text-slate-500" />
                    </td>
                    <td className="py-3">
                      <input type="number" value={act.actualCost} onChange={(e) => updateActivity(act.id, 'actualCost', Number(e.target.value))} className="bg-transparent border-b border-transparent focus:border-blue-500 outline-none w-28 font-mono font-bold text-slate-700 dark:text-slate-300" />
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <input type="number" step="0.05" value={act.simMultiplier} onChange={(e) => updateActivity(act.id, 'simMultiplier', Number(e.target.value))} className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded border border-blue-200 dark:border-blue-800 w-16 font-mono font-bold outline-none" />
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <button onClick={() => removeActivity(act.id)} className="text-slate-300 hover:text-rose-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 结果对比图表 */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold flex items-center gap-2 dark:text-white">
              <BarChart className="w-5 h-5 text-blue-600" /> 成本分摊对比分析
            </h3>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart data={productAnalysis} barGap={12}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                />
                <ReBar dataKey="实际总分摊" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                <ReBar dataKey="模拟总分摊" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 space-y-6">
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl flex flex-col h-fit max-h-[850px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold flex items-center gap-2 text-blue-400">
              <Percent className="w-5 h-5" /> 产品作业消耗占比 (%)
            </h3>
            <button onClick={addProduct} className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors">
              <Plus className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
            {products.map((p, pIdx) => (
              <div key={p.id} className="p-4 rounded-xl bg-white/5 border border-white/10 group">
                <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                    <input 
                      value={p.name} 
                      onChange={(e) => {
                        const newProds = [...products];
                        newProds[pIdx].name = e.target.value;
                        setProducts(newProds);
                      }}
                      className="bg-transparent font-bold text-blue-300 outline-none border-none w-2/3"
                    />
                </div>
                <div className="space-y-4">
                  {activities.map(a => {
                    const currentVal = p.usagePercentages[a.id] || 0;
                    return (
                      <div key={a.id} className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                          <span>{a.name}</span>
                          <span className="text-blue-400">{currentVal}%</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <input 
                            type="range" min="0" max="100" value={currentVal} 
                            onChange={(e) => {
                              const newProds = [...products];
                              newProds[pIdx].usagePercentages[a.id] = Number(e.target.value);
                              setProducts(newProds);
                            }}
                            className="flex-1 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ABCModel;
