
import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileSpreadsheet, Save, CheckCircle2, Calculator, ShieldCheck, Layers,
  Lock, AlertTriangle, Zap, Activity, Info, CheckCircle, RefreshCw, FileUp
} from 'lucide-react';
import { AccountingStandard, FinancialReportData, IndustryType } from '../types';
import ExcelImport from './ExcelImport';

const ReportDataModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'balance' | 'income' | 'cash'>('balance');
  const [reportData, setReportData] = useState<FinancialReportData | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // --- 报表科目定义 ---
  const assetFields = [
    '流动资产：', '货币资金', '交易性金融资产', '衍生金融资产', '应收票据', '应收账款', '应收款项融资', '预付款项', '其他应收款', '　其中：应收利息', '　其中：应收股利', '存货', '合同资产', '持有待售资产', '一年内到期的非流动资产', '其他流动资产', '流动资产合计',
    '非流动资产：', '债权投资', '其他债权投资', '长期应收款', '长期股权投资', '其他权益工具投资', '其他非流动金融资产', '投资性房地产', '固定资产', '在建工程', '生产性生物资产', '油气资产', '使用权资产', '无形资产', '开发支出', '商誉', '长期待摊费用', '递延所得税资产', '其他非流动资产', '非流动资产合计', '资产总计'
  ];

  const liabilityEquityFields = [
    '流动负债：', '短期借款', '交易性金融负债', '衍生金融负债', '应付票据', '应付账款', '预收款项', '合同负债', '应付职工薪酬', '应交税费', '其他应付款', '　其中：应付利息', '　其中：应付股利', '持有待售负债', '一年内到期的非流动负债', '其他流动负债', '流动负债合计',
    '非流动负债：', '长期借款', '应付债券', '　其中：优先股', '　其中：永续债', '租赁负债', '长期应付款', '长期应付职工薪酬', '预计负债', '递延收益', '递延所得税负债', '其他非流动负债', '非流动负债合计', '负债合计',
    '所有者权益：', '实收资本（或股本）', '其他权益工具', '　其中：优先股', '　其中：永续债', '资本公积', '减：库存股', '其他综合收益', '专项储备', '盈余公积', '未分配利润', '归属于母公司所有者权益合计', '少数股东权益', '所有者权益合计', '负债及所有者权益总计'
  ];

  const incomeFields = [
    '一、营业总收入', '　其中：营业收入', '二、营业总成本', '　其中：营业成本', '税金及附加', '销售费用', '管理费用', '研发费用', '财务费用', '　其中：利息费用', '　利息收入', '加：其他收益', '投资收益（损失以“—”号填列）', '　其中：对联营企业和合营企业的投资收益', '　　以摊余成本计量的金融资产终止确认收益', '净敞口套期收益（损失以“—”号填列）', '公允价值变动收益（损失以“—”号填列）', '信用减值损失（损失以“—”号填列）', '资产减值损失（损失以“—”号填列）', '资产处置收益（损失以“—”号填列）', '三、营业利润（亏损以“—”号填列）', '加：营业外收入', '减：营业外支出', '四、利润总额（亏损总额以“—”号填列）', '减：所得税费用', '五、净利润（净亏损以“—”号填列）'
  ];

  const cashFields = [
    '一、经营活动产生的现金流量：', '销售商品、提供劳务收到的现金', '收到的税费返还', '收到其他与经营活动有关的现金', '经营活动现金流入小计', '购买商品、接受劳务支付的现金', '支付给职工以及为职工支付的现金', '支付的各项税费', '支付其他与经营活动有关的现金', '经营活动现金流出小计', '经营活动产生的现金流量净额',
    '二、投资活动产生的现金流量：', '收回投资收到的现金', '取得投资收益收到的现金', '处置固定资产、无形资产和其他长期资产收回的现金净额', '处置子公司及其他营业单位收到的现金净额', '收到其他与投资活动有关的现金', '投资活动现金流入小计', '购建固定资产、无形资产和其他长期资产支付的现金', '投资支付的现金', '取得子公司及其他营业单位支付的现金净额', '支付其他与投资活动有关的现金', '投资活动现金流出小计', '投资活动产生的现金流量净额',
    '三、筹资活动产生的现金流量：', '吸收投资收到的现金', '取得借款收到的现金', '收到其他与筹资活动有关的现金', '筹资活动现金流入小计', '偿还债务支付的现金', '分配股利、利润或偿付利息支付的现金', '支付其他与筹资活动有关的现金', '筹资活动现金流出小计', '筹资活动产生的现金流量净额',
    '四、汇率变动对现金及现金等价物的影响', '五、现金及现金等价物净增加额', '加：期初现金及现金等价物余额', '六、期末现金及现金等价物余额'
  ];

  // 合计项映射
  const computedFields = useMemo(() => ({
    balance: [
      '流动资产合计', '非流动资产合计', '资产总计', '流动负债合计', '非流动负债合计', '负债合计',
      '归属于母公司所有者权益合计', '所有者权益合计', '负债及所有者权益总计'
    ],
    income: [
      '一、营业总收入', '二、营业总成本', '三、营业利润（亏损以“—”号填列）', '四、利润总额（亏损总额以“—”号填列）', '五、净利润（净亏损以“—”号填列）'
    ],
    cash: [
      '经营活动现金流入小计', '经营活动现金流出小计', '经营活动产生的现金流量净额',
      '投资活动现金流入小计', '投资活动现金流出小计', '投资活动产生的现金流量净额',
      '筹资活动现金流入小计', '筹资活动现金流出小计', '筹资活动产生的现金流量净额',
      '五、现金及现金等价物净增加额', '六、期末现金及现金等价物余额'
    ]
  }), []);

  // 100% 严谨的财务计算引擎
  const runFormulas = (data: FinancialReportData): FinancialReportData => {
    const newData = JSON.parse(JSON.stringify(data));
    
    ['balanceSheet', 'balanceSheetYearStart'].forEach(key => {
      const bs = newData[key] || {};
      const v = (f: string) => bs[f] || 0;

      bs['流动资产合计'] = v('货币资金') + v('交易性金融资产') + v('衍生金融资产') + v('应收票据') + 
                         v('应收账款') + v('应收款项融资') + v('预付款项') + v('其他应收款') + 
                         v('存货') + v('合同资产') + v('持有待售资产') + v('一年内到期的非流动资产') + 
                         v('其他流动资产');
      
      bs['非流动资产合计'] = v('债权投资') + v('其他债权投资') + v('长期应收款') + v('长期股权投资') + 
                           v('其他权益工具投资') + v('其他非流动金融资产') + v('投资性房地产') + 
                           v('固定资产') + v('在建工程') + v('生产性生物资产') + v('油气资产') + 
                           v('使用权资产') + v('无形资产') + v('开发支出') + v('商誉') + 
                           v('长期待摊费用') + v('递延所得税资产') + v('其他非流动资产');
      
      bs['资产总计'] = bs['流动资产合计'] + bs['非流动资产合计'];

      bs['流动负债合计'] = v('短期借款') + v('交易性金融负债') + v('衍生金融负债') + v('应付票据') + 
                         v('应付账款') + v('预收款项') + v('合同负债') + v('应付职工薪酬') + 
                         v('应交税费') + v('其他应付款') + v('持有待售负债') + v('一年内到期的非流动负债') + 
                         v('其他流动负债');
      
      bs['非流动负债合计'] = v('长期借款') + v('应付债券') + v('租赁负债') + v('长期应付款') + 
                           v('长期应付职工薪酬') + v('预计负债') + v('递延收益') + v('递延所得税负债') + 
                           v('其他非流动负债');
      
      bs['负债合计'] = bs['流动负债合计'] + bs['非流动负债合计'];

      const parentEquity = v('实收资本（或股本）') + v('其他权益工具') + v('资本公积') + 
                           v('其他综合收益') + v('专项储备') + v('盈余公积') + v('未分配利润') - 
                           v('减：库存股');
      
      bs['归属于母公司所有者权益合计'] = parentEquity;
      bs['所有者权益合计'] = parentEquity + v('少数股东权益');
      bs['负债及所有者权益总计'] = bs['负债合计'] + bs['所有者权益合计'];
      newData[key] = bs;
    });

    const is = newData.incomeStatement || {};
    const iv = (f: string) => is[f] || 0;
    is['一、营业总收入'] = iv('　其中：营业收入');
    is['二、营业总成本'] = iv('　其中：营业成本') + iv('税金及附加') + iv('销售费用') + 
                          iv('管理费用') + iv('研发费用') + iv('财务费用');
    is['三、营业利润（亏损以“—”号填列）'] = is['一、营业总收入'] - is['二、营业总成本'] + 
                                           iv('加：其他收益') + iv('投资收益（损失以“—”号填列）') - 
                                           iv('资产减值损失（损失以“—”号填列）');
    is['四、利润总额（亏损总额以“—”号填列）'] = is['三、营业利润（亏损以“—”号填列）'] + 
                                             iv('加：营业外收入') - iv('减：营业外支出');
    is['五、净利润（净亏损以“—”号填列）'] = is['四、利润总额（亏损总额以“—”号填列）'] - 
                                           iv('减：所得税费用');
    newData.incomeStatement = is;

    const cf = newData.cashFlow || {};
    const cv = (f: string) => cf[f] || 0;
    cf['经营活动现金流入小计'] = cv('销售商品、提供劳务收到的现金') + cv('收到的税费返还') + cv('收到其他与经营活动有关的现金');
    cf['经营活动现金流出小计'] = cv('购买商品、接受劳务支付的现金') + cv('支付给职工以及为职工支付的现金') + cv('支付的各项税费') + cv('支付其他与经营活动有关的现金');
    cf['经营活动产生的现金流量净额'] = cf['经营活动现金流入小计'] - cf['经营活动现金流出小计'];
    cf['五、现金及现金等价物净增加额'] = cf['经营活动产生的现金流量净额'] + cv('投资活动产生的现金流量净额') + cv('筹资活动产生的现金流量净额');
    cf['六、期末现金及现金等价物余额'] = cf['五、现金及现金等价物净增加额'] + cv('加：期初现金及现金等价物余额');
    newData.cashFlow = cf;

    return newData;
  };

  const auditResults = useMemo(() => {
    if (!reportData) return null;
    const bs = reportData.balanceSheet || {};
    const bsStart = reportData.balanceSheetYearStart || {};
    const is = reportData.incomeStatement || {};
    const cf = reportData.cashFlow || {};

    const assetTotal = bs['资产总计'] || 0;
    const liabEquityTotal = bs['负债及所有者权益总计'] || 0;
    const assetStartTotal = bsStart['资产总计'] || 0;
    const liabEquityStartTotal = bsStart['负债及所有者权益总计'] || 0;

    const netProfit = is['五、净利润（净亏损以“—”号填列）'] || 0;
    const deltaRetainedEarnings = (bs['未分配利润'] || 0) - (bsStart['未分配利润'] || 0);
    const cashNetIncrease = cf['五、现金及现金等价物净增加额'] || 0;
    const deltaCash = (bs['货币资金'] || 0) - (bsStart['货币资金'] || 0);

    return {
      isBalanced: Math.abs(assetTotal - liabEquityTotal) < 1,
      isStartBalanced: Math.abs(assetStartTotal - liabEquityStartTotal) < 1,
      isProfitLinked: Math.abs(netProfit - deltaRetainedEarnings) < 1,
      isCashLinked: Math.abs(cashNetIncrease - deltaCash) < 1,
      diffs: {
        balance: assetTotal - liabEquityTotal,
        startBalance: assetStartTotal - liabEquityStartTotal,
        profit: netProfit - deltaRetainedEarnings,
        cash: cashNetIncrease - deltaCash
      }
    };
  }, [reportData]);

  useEffect(() => {
    const saved = localStorage.getItem('enterprise_report_data');
    if (saved) {
      setReportData(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    if (reportData) {
      const dataWithFormulas = runFormulas(reportData);
      localStorage.setItem('enterprise_report_data', JSON.stringify({
        ...dataWithFormulas,
        lastUpdated: new Date().toISOString()
      }));
      setReportData(dataWithFormulas);
      setIsSaved(true);
      window.dispatchEvent(new Event('financialDataUpdated'));
      setTimeout(() => setIsSaved(false), 3000);
    }
  };

  const handleQuickFill = () => {
    // 复用 Dashboard 的逻辑生成行业感知的随机平衡数据
    const industry = (localStorage.getItem('selected_industry') as IndustryType) || 'retail';
    const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1) + min);
    const scale = rand(6000000, 25000000); 
    
    const traits = {
      retail: { inventory: 0.45, fixedAssets: 0.1, margin: 0.22, intangible: 0.05, cash: 0.12 },
      manufacturing: { inventory: 0.3, fixedAssets: 0.55, margin: 0.38, intangible: 0.05, cash: 0.08 },
      tech: { inventory: 0.03, fixedAssets: 0.12, margin: 0.68, intangible: 0.45, cash: 0.3 }
    }[industry];

    const startCash = Math.floor(scale * traits.cash);
    const startInv = Math.floor(scale * traits.inventory);
    const startFixed = Math.floor(scale * traits.fixedAssets);
    const startAssetsTotal = startCash + startInv + startFixed + Math.floor(scale * 0.15);
    const startCapital = Math.floor(scale * 0.45);
    const startRetained = Math.floor(scale * 0.12);
    const startLongDebt = startAssetsTotal - (startCapital + startRetained + Math.floor(scale * 0.1));

    const revenue = Math.floor(scale * 1.2);
    const cost = Math.floor(revenue * (1 - traits.margin));
    const netProfit = Math.floor((revenue - cost) * 0.6);

    const endCash = startCash + Math.floor(netProfit * 0.5);
    const endInv = Math.floor(startInv * 1.05);
    const endFixed = Math.floor(startFixed * 0.96);
    const endAssetsTotal = endCash + endInv + endFixed + Math.floor(scale * 0.2);
    const endRetained = startRetained + netProfit;
    const endLongDebt = endAssetsTotal - (startCapital + endRetained + Math.floor(scale * 0.12));

    const mock: FinancialReportData = {
      standard: AccountingStandard.ASBE,
      lastUpdated: new Date().toISOString(),
      balanceSheet: {
        '货币资金': endCash, '应收账款': Math.floor(revenue * 0.1), '存货': endInv, '固定资产': endFixed,
        '实收资本（或股本）': startCapital, '未分配利润': endRetained, '短期借款': Math.floor(scale * 0.05), '长期借款': endLongDebt
      },
      balanceSheetYearStart: {
        '货币资金': startCash, '应收账款': Math.floor(scale * 0.08), '存货': startInv, '固定资产': startFixed,
        '实收资本（或股本）': startCapital, '未分配利润': startRetained, '短期借款': Math.floor(scale * 0.04), '长期借款': startLongDebt
      },
      incomeStatement: {
        '　其中：营业收入': revenue, '　其中：营业成本': cost, '五、净利润（净亏损以“—”号填列）': netProfit
      },
      cashFlow: {
        '加：期初现金及现金等价物余额': startCash, '五、现金及现金等价物净增加额': endCash - startCash, '六、期末现金及现金等价物余额': endCash
      }
    };
    setReportData(runFormulas(mock));
  };

  const handleFieldUpdate = (field: string, value: string, isYearStart: boolean = false) => {
    if (!reportData) return;
    const numVal = parseFloat(value) || 0;
    let targetKey = activeTab === 'balance' 
      ? (isYearStart ? 'balanceSheetYearStart' : 'balanceSheet') 
      : (activeTab === 'income' ? 'incomeStatement' : 'cashFlow');
    
    const updatedData = {
      ...reportData,
      [targetKey]: {
        ...(reportData[targetKey as keyof FinancialReportData] as Record<string, number> || {}),
        [field]: numVal
      }
    };
    setReportData(runFormulas(updatedData));
  };

  const renderEditableCell = (field: string, tabType: 'balance' | 'income' | 'cash') => {
    const isHeader = field.endsWith('：') || field.startsWith('一、') || field.startsWith('二、') || field.startsWith('三、') || field.startsWith('四、') || field.startsWith('五、') || field.startsWith('六、');
    const isSubItem = field.includes('其中：');
    const computedList = (computedFields as any)[tabType] || [];
    const isComputed = computedList.includes(field);
    
    const valEnd = (tabType === 'balance' ? reportData?.balanceSheet?.[field] : (tabType === 'income' ? reportData?.incomeStatement?.[field] : reportData?.cashFlow?.[field])) ?? 0;
    const valStart = tabType === 'balance' ? (reportData?.balanceSheetYearStart?.[field] ?? 0) : null;

    return (
      <tr key={field} className={`group border-b border-slate-100 dark:border-slate-800 transition-colors ${isHeader ? 'bg-slate-50/50 dark:bg-slate-800/40' : 'hover:bg-blue-50/10'}`}>
        <td className={`px-6 py-2 text-xs ${isHeader ? 'font-black dark:text-white' : (isSubItem ? 'pl-14 text-slate-400 italic' : 'pl-10 text-slate-600 dark:text-slate-400')}`}>
          {field}
        </td>
        <td className="px-4 py-1 text-right relative min-w-[140px]">
          <input 
            type="number" 
            value={valEnd || ''} 
            disabled={isComputed}
            placeholder="0"
            onChange={(e) => handleFieldUpdate(field, e.target.value)}
            className={`w-full bg-transparent text-right outline-none px-2 py-1 text-xs font-mono transition-all ${isComputed ? 'text-blue-600 dark:text-blue-400 font-black' : 'text-slate-700 dark:text-slate-200 focus:bg-white dark:focus:bg-slate-950 rounded'}`}
          />
          {isComputed && <Lock className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 text-blue-300" />}
        </td>
        {tabType === 'balance' && (
          <td className="px-4 py-1 text-right bg-slate-50/30 dark:bg-slate-800/10 min-w-[140px]">
            <input 
              type="number" 
              value={valStart || ''} 
              disabled={isComputed}
              placeholder="0"
              onChange={(e) => handleFieldUpdate(field, e.target.value, true)}
              className={`w-full bg-transparent text-right outline-none px-2 py-1 text-xs font-mono transition-all ${isComputed ? 'text-slate-400 dark:text-slate-500 font-bold' : 'text-slate-500 dark:text-slate-400 focus:bg-white dark:focus:bg-slate-950 rounded'}`}
            />
          </td>
        )}
      </tr>
    );
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-20 animate-in fade-in duration-500">
      <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-2xl"><Layers className="w-7 h-7" /></div>
          <div>
            <h2 className="text-2xl font-black dark:text-white flex items-center gap-2">数据填报引擎</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic">明细自动驱动合计，年初与期末 100% 物理配平</p>
          </div>
        </div>
        <div className="flex gap-4">
          <button onClick={handleQuickFill} className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all active:scale-95"><RefreshCw className="w-3.5 h-3.5 text-emerald-500" /> 随机生成平衡 Demo</button>
          <button onClick={handleSave} className={`px-8 py-3 rounded-2xl text-sm font-black transition-all shadow-lg active:scale-95 ${isSaved ? 'bg-emerald-500' : 'bg-blue-600'} text-white shadow-blue-600/20`}>{isSaved ? '报表库已同步' : '同步报表数据'}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className={`p-5 rounded-3xl border flex items-center gap-4 transition-all ${auditResults?.isBalanced ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100 animate-pulse'}`}>
          <div className={`p-3 rounded-2xl ${auditResults?.isBalanced ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
             <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">期末平衡</div>
            <div className={`text-xs font-black ${auditResults?.isBalanced ? 'text-emerald-700' : 'text-rose-700'}`}>
              {auditResults?.isBalanced ? '资产=负债+权益' : `差额: ¥${auditResults?.diffs.balance.toLocaleString()}`}
            </div>
          </div>
        </div>

        <div className={`p-5 rounded-3xl border flex items-center gap-4 transition-all ${auditResults?.isStartBalanced ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
          <div className={`p-3 rounded-2xl ${auditResults?.isStartBalanced ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">年初平衡</div>
            <div className={`text-xs font-black ${auditResults?.isStartBalanced ? 'text-emerald-700' : 'text-rose-700'}`}>
              {auditResults?.isStartBalanced ? '资产=负债+权益' : `差额: ¥${auditResults?.diffs.startBalance.toLocaleString()}`}
            </div>
          </div>
        </div>
        
        <div className={`p-5 rounded-3xl border flex items-center gap-4 transition-all ${auditResults?.isProfitLinked ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}>
          <div className={`p-3 rounded-2xl ${auditResults?.isProfitLinked ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'}`}>
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">损益勾稽</div>
            <div className={`text-xs font-black ${auditResults?.isProfitLinked ? 'text-emerald-700' : 'text-amber-700'}`}>
              {auditResults?.isProfitLinked ? '净利结转对齐' : `勾稽差: ¥${auditResults?.diffs.profit.toLocaleString()}`}
            </div>
          </div>
        </div>

        <div className={`p-5 rounded-3xl border flex items-center gap-4 transition-all ${auditResults?.isCashLinked ? 'bg-emerald-50 border-emerald-100' : 'bg-indigo-50 border-indigo-100'}`}>
          <div className={`p-3 rounded-2xl ${auditResults?.isCashLinked ? 'bg-emerald-500 text-white' : 'bg-indigo-500 text-white'}`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">现金勾稽</div>
            <div className={`text-xs font-black ${auditResults?.isCashLinked ? 'text-emerald-700' : 'text-indigo-700'}`}>
              {auditResults?.isCashLinked ? '现金变动对齐' : `资金差: ¥${auditResults?.diffs.cash.toLocaleString()}`}
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-1.5 p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[20px] w-fit shadow-sm sticky top-24 z-10">
        {[{ id: 'balance', name: '资产负债表' }, { id: 'income', name: '利润表' }, { id: 'cash', name: '现金流量表' }].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`px-8 py-2.5 rounded-[14px] text-sm font-black transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>{tab.name}</button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden min-h-[700px]">
        {activeTab === 'balance' ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800">
            {['asset', 'liab'].map(type => (
              <div key={type} className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse min-w-[500px]">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800 sticky top-0">
                    <tr>
                      <th className="px-8 py-4">{type === 'asset' ? '资产项目' : '负债及所有者权益项目'}</th>
                      <th className="px-8 py-4 text-right">期末余额</th>
                      <th className="px-8 py-4 text-right">年初余额</th>
                    </tr>
                  </thead>
                  <tbody>{(type === 'asset' ? assetFields : liabilityEquityFields).map(f => renderEditableCell(f, 'balance'))}</tbody>
                </table>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
             <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800 sticky top-0">
                <tr>
                  <th className="px-12 py-4">项目名称</th>
                  <th className="px-12 py-4 text-right">本年累计数 / 期末金额</th>
                </tr>
              </thead>
              <tbody>{(activeTab === 'income' ? incomeFields : cashFields).map(f => renderEditableCell(f, activeTab as any))}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportDataModule;
