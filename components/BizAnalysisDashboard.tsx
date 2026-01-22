
import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { 
  Presentation, Zap, TrendingUp, ShieldAlert, ArrowUpRight, ArrowDownRight,
  BarChart3, ScanSearch, Lightbulb, ArrowRightLeft
} from 'lucide-react';
import { IndustryType, FinancialReportData, ModelType } from '../types';

interface BizAnalysisDashboardProps {
  industry: IndustryType;
  onNavigate?: (to: ModelType) => void;
}

const INDUSTRY_BENCHMARKS: Record<IndustryType, any> = {
  retail: { netMargin: 5.2, roe: 12.0, currentRatio: 1.5, assetTurnover: 2.2, debtRatio: 55 },
  manufacturing: { netMargin: 8.5, roe: 15.0, currentRatio: 1.2, assetTurnover: 0.8, debtRatio: 45 },
  tech: { netMargin: 18.0, roe: 22.0, currentRatio: 2.5, assetTurnover: 0.5, debtRatio: 25 }
};

const BizAnalysisDashboard: React.FC<BizAnalysisDashboardProps> = ({ 
  industry, onNavigate 
}) => {
  const [realData, setRealData] = useState<FinancialReportData | null>(null);

  useEffect(() => {
    const loadData = () => {
      const saved = localStorage.getItem('enterprise_report_data');
      if (saved) setRealData(JSON.parse(saved));
    };
    loadData();
    window.addEventListener('financialDataUpdated', loadData);
    return () => window.removeEventListener('financialDataUpdated', loadData);
  }, []);

  const stats = useMemo(() => {
    if (!realData) return null;
    const is = realData.incomeStatement || {};
    const bs = realData.balanceSheet || {};
    const bsStart = realData.balanceSheetYearStart || {};

    // 匹配报表中心标准化键名
    const rev = is['　其中：营业收入'] || is['一、营业总收入'] || 0;
    const net = is['五、净利润（净亏损以“—”号填列）'] || 0;
    
    const astEnd = bs['资产总计'] || 1;
    const astStart = bsStart['资产总计'] || astEnd;
    const eqEnd = bs['所有者权益合计'] || 1;
    const eqStart = bsStart['所有者权益合计'] || eqEnd;
    const liabEnd = bs['负债合计'] || 0;
    const liabStart = bsStart['负债合计'] || 0;

    return {
      current: {
        netMargin: rev > 0 ? (net / rev) * 100 : 0,
        roe: ((eqEnd + eqStart) / 2) > 0 ? (net / ((eqEnd + eqStart) / 2)) * 100 : 0,
        assetTurnover: rev / ((astEnd + astStart) / 2),
        debtRatio: (liabEnd / astEnd) * 100,
        totalAssets: astEnd,
        totalEquity: eqEnd,
        totalLiabilities: liabEnd
      },
      yearStart: {
        totalAssets: astStart,
        totalEquity: eqStart,
        totalLiabilities: liabStart,
        debtRatio: (liabStart / (astStart || 1)) * 100
      },
      growth: {
        assetGrowth: ((astEnd - astStart) / (astStart || 1)) * 100,
        equityGrowth: ((eqEnd - eqStart) / (eqStart || 1)) * 100
      }
    };
  }, [realData]);

  const benchmark = INDUSTRY_BENCHMARKS[industry];

  const radarData = [
    { subject: '盈利能力', A: (stats?.current.netMargin || 0) * 2, B: benchmark.netMargin * 2 },
    { subject: '资产增长', A: Math.max(0, (stats?.growth.assetGrowth || 0) + 50), B: 60 },
    { subject: '权益增长', A: Math.max(0, (stats?.growth.equityGrowth || 0) + 50), B: 60 },
    { subject: '负债管控', A: 100 - (stats?.current.debtRatio || 0), B: 100 - benchmark.debtRatio },
    { subject: 'ROA表现', A: ((stats?.current.assetTurnover || 0) * (stats?.current.netMargin || 0)) * 5, B: (benchmark.assetTurnover * benchmark.netMargin) * 5 },
  ];

  const growthChartData = [
    { name: '资产总计', 年初: stats?.yearStart.totalAssets, 期末: stats?.current.totalAssets },
    { name: '负债合计', 年初: stats?.yearStart.totalLiabilities, 期末: stats?.current.totalLiabilities },
    { name: '所有者权益', 年初: stats?.yearStart.totalEquity, 期末: stats?.current.totalEquity },
  ];

  if (!stats) return (
    <div className="p-20 flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-[40px] border border-dashed border-slate-300 dark:border-slate-700">
      <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full mb-4">
        <Presentation className="w-10 h-10 text-slate-400" />
      </div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">看板暂无数据</h3>
      <p className="text-slate-500 text-sm mb-6">请先前往“报表数据中心”同步企业报表数据</p>
      <button 
        onClick={() => onNavigate?.(ModelType.REPORT_DATA)}
        className="px-8 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
      >
        去填报数据
      </button>
    </div>
  );

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg"><Presentation className="w-6 h-6" /></div>
          <div>
            <h2 className="text-2xl font-black dark:text-white">期末经营分析大屏</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">当前对标行业基准：{industry.toUpperCase()}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '平均ROE', val: stats.current.roe, unit: '%', icon: <TrendingUp />, diff: stats.growth.equityGrowth, diffLabel: '权益增长' },
          { label: '销售净利率', val: stats.current.netMargin, unit: '%', icon: <Zap />, diff: stats.current.netMargin - benchmark.netMargin, diffLabel: '超行业' },
          { label: '资产规模', val: stats.current.totalAssets / 10000, unit: '万', icon: <BarChart3 />, diff: stats.growth.assetGrowth, diffLabel: '较年初' },
          { label: '资产负债率', val: stats.current.debtRatio, unit: '%', icon: <ShieldAlert />, diff: stats.yearStart.debtRatio - stats.current.debtRatio, diffLabel: '杠杆优化' }
        ].map((card, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{card.label}</span>
              <div className="text-blue-500">{card.icon}</div>
            </div>
            <div className="text-2xl font-black dark:text-white">{card.val.toFixed(1)}{card.unit}</div>
            <div className={`mt-2 flex items-center gap-1 text-[10px] font-black ${card.diff >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {card.diff >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {Math.abs(card.diff).toFixed(1)}% {card.diffLabel}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm h-[400px]">
              <h3 className="font-black text-sm mb-6 flex items-center gap-2 dark:text-white"><ScanSearch className="w-5 h-5 text-blue-500" /> 增长与效率雷达</h3>
              <ResponsiveContainer width="100%" height="80%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Radar name="本期表现" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  <Radar name="行业均值" dataKey="B" stroke="#cbd5e1" fill="#cbd5e1" fillOpacity={0.2} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm h-[400px]">
              <h3 className="font-black text-sm mb-6 flex items-center gap-2 dark:text-white"><ArrowRightLeft className="w-5 h-5 text-emerald-500" /> 规模变动对比 (较年初)</h3>
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={growthChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" />
                  <Bar dataKey="年初" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="期末" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-[40px] shadow-2xl border border-white/5">
             <div className="flex items-center gap-3 mb-6"><BarChart3 className="w-5 h-5 text-blue-400" /> <h4 className="font-bold">资产增长潜能分析</h4></div>
             <div className="space-y-6">
                <div>
                   <div className="text-[10px] text-slate-500 font-black uppercase mb-2">资产年化增长率</div>
                   <div className="text-3xl font-black text-blue-400">{stats.growth.assetGrowth.toFixed(1)}%</div>
                   <p className="text-[10px] text-slate-500 mt-1">行业平均增长目标通常设定在 8% - 12%</p>
                </div>
                <div className="pt-6 border-t border-white/10">
                   <div className="text-[10px] text-slate-500 font-black uppercase mb-2">权益资本积累效率</div>
                   <div className="text-3xl font-black text-emerald-400">{stats.growth.equityGrowth.toFixed(1)}%</div>
                   <p className="text-[10px] text-slate-500 mt-1">反映了内生增长能力的强弱</p>
                </div>
             </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800">
             <div className="flex items-center gap-2 mb-4"><Lightbulb className="w-5 h-5 text-amber-500" /> <h4 className="font-bold text-sm dark:text-white">财务改善建议</h4></div>
             <ul className="space-y-4">
               {[
                 { t: '提升资产效率', d: '当前周转率低于预期，需清理积压存货或闲置资产。' },
                 { t: '优化资本结构', d: '关注资产负债率变动，建议维持在行业健康水平。' },
                 { t: '强化盈利质量', d: '对比销售净利率，寻找成本节约空间以提升利润。' }
               ].map((item, i) => (
                 <li key={i} className="text-xs group cursor-pointer">
                   <div className="font-bold group-hover:text-blue-600 dark:text-slate-300 dark:group-hover:text-blue-400 transition-colors">{item.t}</div>
                   <div className="text-slate-500 dark:text-slate-400 mt-0.5">{item.d}</div>
                 </li>
               ))}
             </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BizAnalysisDashboard;
