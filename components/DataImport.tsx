
import React, { useState } from 'react';
import { Download, Upload, CheckCircle2, AlertCircle, FileSpreadsheet, ChevronRight, Save, X } from 'lucide-react';
import { ModelType, GlobalImportedData } from '../types';

interface DataImportProps {
  data: GlobalImportedData;
  onUpdate: (data: GlobalImportedData) => void;
}

const DataImport: React.FC<DataImportProps> = ({ data, onUpdate }) => {
  const [selectedModel, setSelectedModel] = useState<ModelType | null>(null);
  const [tempData, setTempData] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState('');

  const templates = [
    { 
      id: ModelType.CVP, 
      name: '本量利分析数据', 
      fields: ['单价', '变动成本', '固定成本', '预计销量'],
      sample: '100,60,200000,6000'
    },
    { 
      id: ModelType.ROI, 
      name: '投资回报测算数据', 
      fields: ['初始投资', '年现金流', '折现率', '年限'],
      sample: '1000000,300000,8,5'
    },
    { 
      id: ModelType.EOQ, 
      name: '最佳采购量数据', 
      fields: ['年需求量', '订货成本', '持有成本'],
      sample: '12000,500,2'
    },
    { 
      id: ModelType.DUPONT, 
      name: '杜邦分析数据', 
      fields: ['净利润', '营业收入', '总资产', '净资产'],
      sample: '1500000,8000000,6000000,3000000'
    },
    { 
      id: ModelType.PRICING, 
      name: '定价模型数据', 
      fields: ['单位成本', '参考价格', '价格弹性'],
      sample: '50,100,1.5'
    }
  ];

  const handleImport = () => {
    if (!selectedModel) return;
    const values = tempData.split(',').map(v => parseFloat(v.trim()));
    
    let updated = { ...data };

    switch (selectedModel) {
      case ModelType.CVP:
        updated[ModelType.CVP] = { price: values[0], unitCost: values[1], fixedCost: values[2], currentSales: values[3] };
        break;
      case ModelType.ROI:
        updated[ModelType.ROI] = { initialInvestment: values[0], annualCashFlow: values[1], discountRate: values[2], years: values[3] };
        break;
      case ModelType.EOQ:
        updated[ModelType.EOQ] = { demand: values[0], orderCost: values[1], holdingCost: values[2] };
        break;
      case ModelType.DUPONT:
        updated[ModelType.DUPONT] = { netProfit: values[0], revenue: values[1], totalAssets: values[2], totalEquity: values[3] };
        break;
      case ModelType.PRICING:
        updated[ModelType.PRICING] = { baseCost: values[0], referencePrice: values[1], elasticity: values[2] };
        break;
    }

    onUpdate(updated);
    setSuccessMsg(`已成功导入 ${templates.find(t => t.id === selectedModel)?.name}`);
    setTimeout(() => setSuccessMsg(''), 3000);
    setSelectedModel(null);
    setTempData('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">数据导入中心</h2>
          <p className="text-slate-500">管理全平台分析模型的基准数据，支持模板化批量录入</p>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-3 bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-100 shadow-sm animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-700 flex items-center gap-2">
              <Download className="w-4 h-4" /> 可用数据模板
            </div>
            <div className="divide-y divide-slate-100">
              {templates.map(template => (
                <div key={template.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                      <FileSpreadsheet className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{template.name}</h4>
                      <div className="flex gap-2 mt-1">
                        {template.fields.map(f => (
                          <span key={f} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase font-bold tracking-tighter">
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setSelectedModel(template.id);
                        setTempData(template.sample);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-500 flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" /> 录入数据
                    </button>
                    {data[template.id] && (
                      <div className="flex items-center gap-1 text-emerald-500 bg-emerald-50 px-3 py-2 rounded-lg text-sm font-bold">
                        <CheckCircle2 className="w-4 h-4" /> 已导入
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {selectedModel ? (
            <div className="bg-white p-6 rounded-2xl border-2 border-blue-500 shadow-xl animate-in slide-in-from-right-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900">数据录入: {templates.find(t => t.id === selectedModel)?.name}</h3>
                <button onClick={() => setSelectedModel(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed bg-blue-50 p-3 rounded-lg border border-blue-100">
                  请按顺序输入各项数值，以英文逗号 (,) 分隔。例如: <code className="font-bold text-blue-600">{templates.find(t => t.id === selectedModel)?.sample}</code>
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">数值序列</label>
                  <textarea 
                    value={tempData}
                    onChange={(e) => setTempData(e.target.value)}
                    className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-800 font-mono focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="输入数值..."
                  />
                </div>
                <button 
                  onClick={handleImport}
                  className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-500 flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
                >
                  <Save className="w-5 h-5" /> 确认并保存基准
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-indigo-600 p-8 rounded-2xl text-white shadow-xl flex flex-col items-center text-center gap-4">
              <div className="p-4 bg-white/10 rounded-full">
                <AlertCircle className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-bold">什么是基准数据？</h3>
              <p className="text-indigo-100 text-sm leading-relaxed">
                导入的基准数据将作为分析的“原点”。您可以在后续模型中修改任意参数，系统将自动对比模拟结果与基准数据的差异，助您快速决策。
              </p>
              <div className="mt-4 p-4 bg-white/10 rounded-xl w-full text-left">
                <div className="text-xs font-bold uppercase opacity-60 mb-2">导入流程</div>
                <ol className="text-sm space-y-2 opacity-90 list-decimal list-inside">
                  <li>选择需要分析的业务模块</li>
                  <li>按照模板顺序准备数据</li>
                  <li>一键保存至云端分析引擎</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataImport;
