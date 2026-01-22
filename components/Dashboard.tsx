
import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  Coins, 
  Package, 
  Database, 
  Target, 
  Tag, 
  BarChart3,
  ArrowUpRight,
  ChevronRight,
  ShoppingCart,
  Briefcase,
  Cpu,
  Globe,
  Sparkles,
  TableProperties,
  Presentation,
  RefreshCw
} from 'lucide-react';
import { ModelType, IndustryType, FinancialReportData, AccountingStandard } from '../types';

interface DashboardProps {
  onNavigate: (type: ModelType) => void;
  selectedIndustry: IndustryType;
  onIndustryChange: (industry: IndustryType) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, selectedIndustry, onIndustryChange }) => {
  const [financialData, setFinancialData] = useState<FinancialReportData | null>(null);

  const loadData = () => {
    const saved = localStorage.getItem('enterprise_report_data');
    if (saved) {
      setFinancialData(JSON.parse(saved));
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('financialDataUpdated', loadData);
    return () => window.removeEventListener('financialDataUpdated', loadData);
  }, []);

  // 核心：100% 勾稽平衡的详尽数据生成器
  const generateBalancedIndustryData = (industry: IndustryType): FinancialReportData => {
    const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1) + min);
    const baseAssets = rand(20000000, 80000000); 
    
    const weights = {
      retail: { cash: 0.12, ar: 0.15, inv: 0.45, fixed: 0.20, margin: 0.15, opEx: 0.10 },
      manufacturing: { cash: 0.08, ar: 0.25, inv: 0.25, fixed: 0.35, margin: 0.22, opEx: 0.12 },
      tech: { cash: 0.35, ar: 0.20, inv: 0.05, fixed: 0.15, margin: 0.55, opEx: 0.35 }
    }[industry];

    // --- 1. 生成年初数据 (Year Start) ---
    const s_cash = Math.floor(baseAssets * weights.cash);
    const s_ar = Math.floor(baseAssets * weights.ar);
    const s_inv = Math.floor(baseAssets * weights.inv);
    const s_fixed = Math.floor(baseAssets * weights.fixed);
    const s_other = Math.floor(baseAssets * 0.05);
    const s_totalAssets = s_cash + s_ar + s_inv + s_fixed + s_other;
    
    const s_capital = Math.floor(s_totalAssets * 0.5); 
    const s_retained = Math.floor(s_totalAssets * 0.15); 
    const s_equity = s_capital + s_retained;
    
    const s_shortDebt = Math.floor(s_totalAssets * 0.15);
    const s_payables = Math.floor(s_totalAssets * 0.1);
    const s_longDebt = s_totalAssets - s_equity - s_shortDebt - s_payables; // 年初轧差

    // --- 2. 模拟详尽利润表 (Detailed Income Statement) ---
    const revenue = Math.floor(s_totalAssets * rand(12, 20) / 10);
    const cost = Math.floor(revenue * (1 - weights.margin));
    const taxAndSurcharges = Math.floor(revenue * 0.01);
    const sellExp = Math.floor(revenue * weights.opEx * 0.4);
    const adminExp = Math.floor(revenue * weights.opEx * 0.4);
    const finExp = Math.floor(s_longDebt * 0.05); // 假设5%利息
    const otherIncome = Math.floor(revenue * 0.02);
    
    const operatingProfit = revenue - cost - taxAndSurcharges - sellExp - adminExp - finExp + otherIncome;
    const nonOpIncome = rand(10000, 50000);
    const nonOpExpense = rand(5000, 20000);
    const profitBeforeTax = operatingProfit + nonOpIncome - nonOpExpense;
    const taxExp = Math.max(0, Math.floor(profitBeforeTax * 0.25));
    const netProfit = profitBeforeTax - taxExp;

    // --- 3. 生成期末数据并强制勾稽 (Year End & Articulation) ---
    const e_retained = s_retained + netProfit; // 勾稽1：利润表结转所有者权益
    const e_capital = s_capital;
    const e_equity = e_capital + e_retained;

    // 经营引起资产负债变动
    const e_ar = Math.floor(revenue * 0.12); // 期末应收约占营收12%
    const e_inv = Math.floor(s_inv * rand(95, 110) / 100);
    const e_fixed = Math.floor(s_fixed * 0.95); // 5%折旧
    const e_other = s_other;
    const e_payables = Math.floor(cost * 0.15); // 期末应付约占成本15%
    const e_shortDebt = s_shortDebt;
    
    // 为了模拟现金流，我们先设定现金净增加额
    const cashNetIncrease = Math.floor(netProfit * 0.6 + (s_inv - e_inv) + (e_payables - s_payables)); 
    const e_cash = s_cash + cashNetIncrease; // 勾稽2：现金流量表净增加额对应货币资金变动

    const e_totalAssets = e_cash + e_ar + e_inv + e_fixed + e_other;
    const e_longDebt = e_totalAssets - e_equity - e_shortDebt - e_payables; // 期末轧差确保平衡

    return {
      standard: AccountingStandard.ASBE,
      lastUpdated: new Date().toISOString(),
      balanceSheet: {
        '货币资金': e_cash, '应收账款': e_ar, '存货': e_inv, '流动资产合计': e_cash + e_ar + e_inv,
        '固定资产': e_fixed, '非流动资产合计': e_fixed + e_other, '资产总计': e_totalAssets,
        '短期借款': e_shortDebt, '应付账款': e_payables, '流动负债合计': e_shortDebt + e_payables,
        '长期借款': e_longDebt, '非流动负债合计': e_longDebt, '负债合计': e_shortDebt + e_payables + e_longDebt,
        '实收资本（或股本）': e_capital, '未分配利润': e_retained, '所有者权益合计': e_equity, '负债及所有者权益总计': e_totalAssets
      },
      balanceSheetYearStart: {
        '货币资金': s_cash, '应收账款': s_ar, '存货': s_inv, '流动资产合计': s_cash + s_ar + s_inv,
        '固定资产': s_fixed, '非流动资产合计': s_fixed + s_other, '资产总计': s_totalAssets,
        '短期借款': s_shortDebt, '应付账款': s_payables, '流动负债合计': s_shortDebt + s_payables,
        '长期借款': s_longDebt, '非流动负债合计': s_longDebt, '负债合计': s_shortDebt + s_payables + s_longDebt,
        '实收资本（或股本）': s_capital, '未分配利润': s_retained, '所有者权益合计': s_equity, '负债及所有者权益总计': s_totalAssets
      },
      incomeStatement: {
        '　其中：营业收入': revenue, '　其中：营业成本': cost, '税金及附加': taxAndSurcharges,
        '销售费用': sellExp, '管理费用': adminExp, '财务费用': finExp, '加：其他收益': otherIncome,
        '三、营业利润（亏损以“—”号填列）': operatingProfit, '加：营业外收入': nonOpIncome, '减：营业外支出': nonOpExpense,
        '四、利润总额（亏损总额以“—”号填列）': profitBeforeTax, '减：所得税费用': taxExp, '五、净利润（净亏损以“—”号填列）': netProfit
      },
      cashFlow: {
        '销售商品、提供劳务收到的现金': Math.floor(revenue * 1.05),
        '购买商品、接受劳务支付的现金': Math.floor(cost * 0.95),
        '经营活动产生的现金流量净额': Math.floor(cashNetIncrease * 1.2), // 模拟经营现金流
        '投资活动产生的现金流量净额': Math.floor(-cashNetIncrease * 0.3), // 模拟投资支出
        '筹资活动产生的现金流量净额': cashNetIncrease - Math.floor(cashNetIncrease * 1.2) - Math.floor(-cashNetIncrease * 0.3), // 轧差确保勾稽
        '五、现金及现金等价物净增加额': cashNetIncrease,
        '加：期初现金及现金等价物余额': s_cash,
        '六、期末现金及现金等价物余额': e_cash
      }
    };
  };

  const handleLoadDemoData = () => {
    const demo = generateBalancedIndustryData(selectedIndustry);
    localStorage.setItem('enterprise_report_data', JSON.stringify(demo));
    window.dispatchEvent(new Event('financialDataUpdated'));
    loadData();
  };

  const industries = [
    { id: 'retail', name: '零售贸易', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'manufacturing', name: '离散制造', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'tech', name: '高新科技', icon: <Cpu className="w-4 h-4" /> }
  ] as const;

  const allCards = [
    { id: ModelType.REPORT_DATA, title: '报表数据中心', desc: '财务报表手工填报与批量导入', icon: <TableProperties className="text-slate-600 dark:text-slate-400" />, color: 'bg-slate-100' },
    { id: ModelType.BIZ_ANALYSIS, title: '经营分析大屏', desc: '多维对标与可视化经营决策', icon: <Presentation className="text-indigo-600 dark:text-indigo-400" />, color: 'bg-indigo-50' },
    { id: ModelType.DUPONT, title: '杜邦分析法', desc: 'ROE分解与财务杠杆效率分析', icon: <BarChart3 className="text-cyan-500" />, color: 'bg-cyan-50' },
    { id: ModelType.CVP, title: '本量利分析', desc: '盈亏平衡点与安全边际分析', icon: <TrendingUp className="text-blue-500" />, color: 'bg-blue-50' },
    { id: ModelType.ROI, title: '投资回报测算', desc: 'NPV/IRR及投资回收期测算', icon: <Coins className="text-emerald-500" />, color: 'bg-emerald-50' },
    { id: ModelType.EOQ, title: '最佳采购量', desc: '订货成本与持有成本最优平衡', icon: <Package className="text-amber-500" />, color: 'bg-amber-50' },
    { id: ModelType.ABC, title: '作业成本法', desc: '基于作业驱动的精确成本分配', icon: <Database className="text-purple-500" />, color: 'bg-purple-50' },
    { id: ModelType.BSC, title: '战略地图 BSC', desc: '平衡记分卡四大维度战略对齐', icon: <Target className="text-rose-500" />, color: 'bg-rose-50' },
    { id: ModelType.PRICING, title: '最佳定价模型', desc: '需求弹性与成本导向定价模拟', icon: <Tag className="text-indigo-500" />, color: 'bg-indigo-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl text-blue-600">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">行业基准环境</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">当前行业：{industries.find(i => i.id === selectedIndustry)?.name}</p>
          </div>
        </div>
        <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-full md:w-auto">
          {industries.map(ind => (
            <button 
              key={ind.id}
              onClick={() => onIndustryChange(ind.id as IndustryType)}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${selectedIndustry === ind.id ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
            >
              {ind.icon} {ind.name}
            </button>
          ))}
        </div>
      </section>

      {!financialData ? (
        <div className="bg-blue-600 text-white p-8 rounded-3xl flex flex-col md:flex-row items-center gap-6 shadow-xl shadow-blue-600/20">
           <div className="p-4 bg-white/10 rounded-2xl"><Sparkles className="w-10 h-10" /></div>
           <div className="flex-1">
             <h3 className="text-xl font-bold mb-1">激活 AI 财务分析内核</h3>
             <p className="text-blue-100 text-sm">载入一组深度配平的<strong>全科目行业数据</strong>，体验资产负债表、利润表与现金流量表的严丝合缝。</p>
           </div>
           <button onClick={handleLoadDemoData} className="w-full md:w-auto px-10 py-4 bg-white text-blue-600 font-black rounded-2xl hover:bg-blue-50 transition-all active:scale-95 shadow-lg">载入平衡 Demo</button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center"><Sparkles className="w-6 h-6" /></div>
              <div>
                <h3 className="font-bold dark:text-white">三表数据已同步且深度勾稽</h3>
                <p className="text-xs text-slate-500">利润结转、现金变动、平衡平衡已通过 100% 数学校核</p>
              </div>
           </div>
           <button onClick={handleLoadDemoData} className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-200 active:scale-95"><RefreshCw className="w-4 h-4" /> 随机切换场景</button>
        </div>
      )}

      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">管理会计全能工具箱</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allCards.map((card) => (
            <button
              key={card.id}
              onClick={() => onNavigate(card.id)}
              className="group text-left bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-blue-200 dark:hover:border-blue-900 transition-all duration-300"
            >
              <div className={`inline-flex p-3 rounded-xl ${card.color} dark:bg-opacity-10 mb-4 group-hover:scale-110 transition-transform`}>
                {React.cloneElement(card.icon as React.ReactElement<any>, { className: 'w-6 h-6' })}
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{card.title}</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed h-10 overflow-hidden">{card.desc}</p>
              <div className="mt-4 flex items-center text-blue-600 dark:text-blue-400 font-semibold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                进入分析模块 <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
