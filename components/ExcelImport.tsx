
import React, { useRef, useState } from 'react';
import { FileUp, FileText, CheckCircle2, AlertCircle, X, Download } from 'lucide-react';

interface ExcelImportProps {
  templateName: string;
  fields: string[];
  onImport: (values: number[]) => void;
  sampleData: string;
}

const ExcelImport: React.FC<ExcelImportProps> = ({ templateName, fields, onImport, sampleData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputData, setInputData] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleManualImport = () => {
    try {
      const values = inputData.split(/[,\t\n]/).map(v => v.trim()).filter(v => v !== '').map(v => {
        const n = parseFloat(v);
        if (isNaN(n)) throw new Error('无效的数值');
        return n;
      });

      if (values.length < fields.length) {
        throw new Error(`数据不足。需要至少 ${fields.length} 个数值。`);
      }

      onImport(values);
      setIsOpen(false);
      setInputData('');
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setInputData(text);
    };
    reader.readAsText(file);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
      >
        <FileUp className="w-4 h-4" /> EXCEL导入
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">导入 {templateName}</h3>
                  <p className="text-xs text-slate-400">支持 CSV, TXT 或 直接从 Excel 复制粘贴</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">模板字段顺序</div>
                <div className="flex flex-wrap gap-2">
                  {fields.map((f, i) => (
                    <span key={f} className="bg-white px-2 py-1 rounded border border-slate-200 text-xs font-medium text-slate-600">
                      {i + 1}. {f}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">数据粘贴区域</label>
                  <button 
                    onClick={() => setInputData(sampleData)}
                    className="text-[10px] font-bold text-blue-600 hover:underline"
                  >
                    填充示例
                  </button>
                </div>
                <textarea 
                  value={inputData}
                  onChange={(e) => setInputData(e.target.value)}
                  className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="从Excel中复制行数据并粘贴于此..."
                />
              </div>

              <div className="flex items-center gap-4">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 border-2 border-dashed border-slate-200 rounded-xl py-4 flex flex-col items-center gap-1 hover:border-blue-400 hover:bg-blue-50 transition-all text-slate-400 hover:text-blue-500"
                >
                  <FileUp className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase">选择文件 (.csv/.txt)</span>
                  <input ref={fileInputRef} type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
                </button>
                <div className="text-slate-300">或</div>
                <button 
                  onClick={handleManualImport}
                  className="flex-1 bg-blue-600 text-white font-bold h-[72px] rounded-xl hover:bg-blue-500 transition-all shadow-lg shadow-blue-600/20"
                >
                  确认解析并导入
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-rose-500 bg-rose-50 p-3 rounded-lg border border-rose-100 text-xs">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-center">
              <button className="flex items-center gap-2 text-[10px] font-bold text-slate-400 hover:text-slate-600">
                <Download className="w-3 h-3" /> 下载标准化 EXCEL 模板
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ExcelImport;
