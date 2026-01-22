
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, 
  Settings2,
  ArrowUpRight,
  ArrowDownRight,
  Calculator,
  Layers,
  RefreshCw,
  Equal,
  X,
  Target
} from 'lucide-react';
import { FinancialReportData, ModelType } from '../types';

interface Props {
  onNavigate?: (to: ModelType) => void;
}

const DuPontModel: React.FC<Props> = ({ onNavigate }) => {
  // 1. 实绩数据状态 (从存储加载)
  const [actualData, setActualData] = useState({
    netProfit: 1500000,
    revenue: 8000000,
    totalAssets: 6000000,
    totalEquity: 3000000
  });

  // 2. 模拟调整比例 (百分比变动)
  const [simAdjust, setSimAdjust] = useState({
    netProfitRate: 0,
    revenueRate: 0,
    assetsRate: 0,
    equityRate: 0
  });

  // 加载报表中心数据
  const loadReportData = () => {
    const saved = localStorage.getItem('enterprise_report_data');
    if (saved) {
      const data: FinancialReportData = JSON.parse(saved);
      const is = data.incomeStatement || {};
      const bs = data.balanceSheet || {};
      
      // 严格匹配标准化科目键名
      setActualData({
        netProfit: is['五、净利润（净亏损以“—”号填列）'] || 1500000,
        revenue: is['　其中：营业收入'] || is['一、营业总收入'] || 8000000,
        totalAssets: bs['资产总计'] || 6000000,
        totalEquity: bs['所有者权益合计'] || 3000000
      });
    }
  };

  useEffect(() => {
    loadReportData();
    window.addEventListener('financialDataUpdated', loadReportData);
    return () => window.removeEventListener('financialDataUpdated', loadReportData);
  }, []);

  // 3. 计算引擎
  const calcMetrics = (data: typeof actualData) => {
    const margin = data.revenue > 0 ? data.netProfit / data.revenue : 0;
    const turnover = data.totalAssets > 0 ? data.revenue / data.totalAssets : 0;
    const multiplier = data.totalEquity > 0 ? data.totalAssets / data.totalEquity : 0;
    const roa = margin * turnover;
    const roe = roa * multiplier;
    return { ...data, margin, turnover, multiplier, roa, roe };
  };

  const actual = useMemo(() => calcMetrics(actualData), [actualData]);

  const simulated = useMemo(() => {
    const simRaw = {
      netProfit: actualData.netProfit * (1 + simAdjust.netProfitRate / 100),
      revenue: actualData.revenue * (1 + simAdjust.revenueRate / 100),
      totalAssets: actualData.totalAssets * (1 + simAdjust.assetsRate / 100),
      totalEquity: actualData.totalEquity * (1 + simAdjust.equityRate / 100)
    };
    return calcMetrics(simRaw);
  }, [actualData, simAdjust]);

  // 4. 树状图节点组件
  const TreeNode = ({ title, formula, valueActual, valueSim, unit = '', isPercentage = false, type = 'default' }: any) => {
    const format = (val: number) => isPercentage ? (val * 100).toFixed(2) + '%' : val.toLocaleString(undefined, { maximumFractionDigits: 2 }) + unit;
    const diff = valueSim - valueActual;
    const isPositive = diff >= 0;

    const colors = {
      roe: 'border-blue-500 bg-blue-50/30 dark:bg-blue-900/10',
      roa: 'border-emerald-500 bg-emerald-50/30 dark:bg-emerald-900/10',
      leverage: 'border-amber-500 bg-amber-50/30 dark:bg-amber-900/10',
      default: 'border-slate-200 bg-white dark:bg-slate-950 dark:border-slate-800'
    }[type as 'roe' | 'roa' | 'leverage' | 'default'] || 'default';

    return (
      <div className={`p-5 rounded-[24px] border-2 shadow-sm min-w-[220px] transition-all hover:shadow-md ${colors} group relative`}>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</span>
          <Calculator className="w-3 h-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
        </div>
        
        {formula && (
          <div className="text-[9px] font-bold text-blue-600/60 dark:text-blue-400/60 mb-3 font-mono italic">
            {formula}
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex justify-between items-end">
            <span className="text-[10px] text-slate-500 font-medium">当前实绩</span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300 font-mono">{format(valueActual)}</span>
          </div>
          <div className="flex justify-between items-end border-t border-slate-100 dark:border-slate-800 pt-1.5">
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold">模拟测算</span>
            <span className="text-sm font-black text-blue-700 dark:text-blue-300 font-mono">{format(valueSim)}</span>
          </div>
          
          <div className={`flex items-center justify-end gap-1 text-[10px] font-black mt-1 ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
            {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {isPercentage ? (Math.abs(diff) * 100).toFixed(2) + '%' : Math.abs(diff).toLocaleString()}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* 顶部标题栏 */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl shadow-xl shadow-blue-600/20">
            <Layers className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
              杜邦财务分析模型 
              <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded uppercase tracking-tighter ml-2">ROE Decomposition</span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">透视股东权益报酬率构成，通过公式连结盈利、营运与财务杠杆</p>
          </div>
        </div>
        <button 
          onClick={loadReportData}
          className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all border border-slate-200 dark:border-slate-700 active:scale-95"
        >
          <RefreshCw className="w-3.5 h-3.5" /> 刷新实绩
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* 左侧：杜邦树状图 */}
        <div className="lg:col-span-8 p-10 bg-slate-50 dark:bg-slate-900/40 rounded-[48px] border border-slate-100 dark:border-slate-800 relative">
          <div className="flex flex-col items-center">
            
            {/* Level 1: ROE */}
            <div className="z-10">
              <TreeNode 
                title="净资产收益率 (ROE)" 
                formula="ROE = ROA × 权益乘数"
                valueActual={actual.roe} 
                valueSim={simulated.roe} 
                isPercentage={true} 
                type="roe"
              />
            </div>

            <div className="w-full flex justify-center gap-20 mt-4 relative">
               {/* 逻辑连线 */}
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-12 bg-slate-200 dark:bg-slate-800" />
               <div className="absolute top-12 left-1/4 right-1/4 h-px bg-slate-200 dark:bg-slate-800" />

               {/* Level 2 Left: ROA */}
               <div className="flex flex-col items-center mt-12">
                  <TreeNode 
                    title="资产净利率 (ROA)" 
                    formula="ROA = 销售净利率 × 资产周转率"
                    valueActual={actual.roa} 
                    valueSim={simulated.roa} 
                    isPercentage={true} 
                    type="roa"
                  />
                  
                  <div className="w-full flex justify-center gap-10 mt-12 relative">
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-px h-12 bg-slate-200 dark:bg-slate-800" />
                    <div className="absolute top-0 left-1/4 right-1/4 h-px bg-slate-200 dark:bg-slate-800" />

                    {/* Level 3: ROA Decomposition */}
                    <div className="mt-8">
                       <TreeNode 
                        title="销售净利率" 
                        formula="净利润 / 营业收入"
                        valueActual={actual.margin} 
                        valueSim={simulated.margin} 
                        isPercentage={true} 
                      />
                    </div>
                    <div className="mt-8">
                       <TreeNode 
                        title="资产周转率" 
                        formula="营业收入 / 总资产"
                        valueActual={actual.turnover} 
                        valueSim={simulated.turnover} 
                        unit="次"
                      />
                    </div>
                  </div>
               </div>

               {/* Level 2 Right: Leverage */}
               <div className="flex flex-col items-center mt-12">
                  <TreeNode 
                    title="权益乘数 (Leverage)" 
                    formula="总资产 / 净资产"
                    valueActual={actual.multiplier} 
                    valueSim={simulated.multiplier} 
                    unit="x"
                    type="leverage"
                  />
                  <div className="mt-8 text-center px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-[9px] font-black text-slate-400 uppercase tracking-widest border border-slate-200 dark:border-slate-700">
                    财务杠杆效应
                  </div>
               </div>
            </div>

            {/* 底部数学关系提示 */}
            <div className="mt-16 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center gap-6">
               <div className="flex items-center gap-2">
                 <span className="text-[10px] font-bold text-slate-400 uppercase">层级逻辑:</span>
                 <div className="flex items-center gap-2 text-xs font-black text-blue-600">
                   ROE <Equal className="w-3 h-3 text-slate-300" /> (净利/收入) <X className="w-3 h-3 text-slate-300" /> (收入/资产) <X className="w-3 h-3 text-slate-300" /> (资产/权益)
                 </div>
               </div>
            </div>
          </div>
        </div>

        {/* 右侧：模拟策略面板 */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          <div className="bg-slate-900 text-white p-8 rounded-[40px] shadow-2xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Settings2 className="w-20 h-20" />
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-blue-500/20 rounded-xl">
                  <Target className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">模拟决策引擎</h3>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Strategy Simulation</p>
                </div>
              </div>

              <div className="space-y-10">
                {/* 1. 净利润变动 */}
                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                     <label className="text-xs font-bold text-slate-400">净利润目标变动</label>
                     <span className={`text-sm font-black font-mono ${simAdjust.netProfitRate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                       {simAdjust.netProfitRate > 0 ? '+' : ''}{simAdjust.netProfitRate}%
                     </span>
                   </div>
                   <input 
                     type="range" min="-50" max="50" step="1"
                     value={simAdjust.netProfitRate}
                     onChange={(e) => setSimAdjust({...simAdjust, netProfitRate: Number(e.target.value)})}
                     className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                   />
                </div>

                {/* 2. 营收规模变动 */}
                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                     <label className="text-xs font-bold text-slate-400">营收扩张/收缩</label>
                     <span className={`text-sm font-black font-mono ${simAdjust.revenueRate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                       {simAdjust.revenueRate > 0 ? '+' : ''}{simAdjust.revenueRate}%
                     </span>
                   </div>
                   <input 
                     type="range" min="-50" max="50" step="1"
                     value={simAdjust.revenueRate}
                     onChange={(e) => setSimAdjust({...simAdjust, revenueRate: Number(e.target.value)})}
                     className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                   />
                </div>

                {/* 3. 资产优化 */}
                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                     <label className="text-xs font-bold text-slate-400">资产规模变动</label>
                     <span className={`text-sm font-black font-mono ${simAdjust.assetsRate <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                       {simAdjust.assetsRate > 0 ? '+' : ''}{simAdjust.assetsRate}%
                     </span>
                   </div>
                   <input 
                     type="range" min="-30" max="30" step="1"
                     value={simAdjust.assetsRate}
                     onChange={(e) => setSimAdjust({...simAdjust, assetsRate: Number(e.target.value)})}
                     className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                   />
                </div>

                {/* 4. 权益变动 */}
                <div className="space-y-4">
                   <div className="flex justify-between items-center">
                     <label className="text-xs font-bold text-slate-400">权益资本调整</label>
                     <span className="text-sm font-black font-mono text-slate-200">
                       {simAdjust.equityRate > 0 ? '+' : ''}{simAdjust.equityRate}%
                     </span>
                   </div>
                   <input 
                     type="range" min="-20" max="20" step="1"
                     value={simAdjust.equityRate}
                     onChange={(e) => setSimAdjust({...simAdjust, equityRate: Number(e.target.value)})}
                     className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                   />
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-white/5 flex gap-4">
                <button 
                  onClick={() => setSimAdjust({ netProfitRate: 0, revenueRate: 0, assetsRate: 0, equityRate: 0 })}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-xs font-bold transition-all"
                >
                  重置参数
                </button>
                <div className="flex-1 p-3 bg-blue-600/20 rounded-2xl border border-blue-500/30 flex items-center justify-center gap-2">
                   <div className="text-[10px] font-black text-blue-400 uppercase">ROE 预演: {(simulated.roe * 100).toFixed(1)}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DuPontModel;
