
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Sparkles, Loader2, BrainCircuit, Cpu, AlertTriangle, RefreshCw, Settings as SettingsIcon, ChevronRight } from 'lucide-react';
import { AIProvider, ModelType } from '../types';

interface AIAdvisorProps {
  modelType: string;
  context: any;
  provider: AIProvider;
  aiModel: string;
  deepseekKey?: string;
  onNavigate?: (to: ModelType) => void;
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ modelType, context, provider, aiModel, deepseekKey, onNavigate }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 当外部 Key 更新时，清除之前的错误状态
  useEffect(() => {
    setError(null);
  }, [deepseekKey, provider]);

  const prompt = `
    你是一名资深的中国管理会计专家和财务战略顾问。
    当前分析场景：${modelType}。
    
    核心数据上下文（包含企业指标与行业对标）：
    ${JSON.stringify(context)}。
    
    任务：
    1. 深度对比企业指标与行业中值，指出最突出的2个优势和2个弱点。
    2. 针对弱点，给出3条具备可操作性的管理会计改进建议（如优化存货、调整定价、管控费用等）。
    3. 评价企业的财务安全等级与盈利质量。
    
    要求：
    - 语气专业、决策导向、数据说话。
    - 使用中文回答，Markdown 格式（加粗关键术语）。
    - 严禁废话，总字数控制在250字以内。
  `;

  const callGemini = async () => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("环境变量 API_KEY 未配置，请联系系统管理员。");
      }
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: aiModel || 'gemini-3-flash-preview',
        contents: prompt,
      });
      return response.text || "Gemini 未能返回有效内容。";
    } catch (err: any) {
      if (err.message?.includes('401')) {
        throw new Error("Gemini API 授权失败 (401)。请检查 API Key 是否有效。");
      }
      throw err;
    }
  };

  const callDeepSeek = async () => {
    // 优先使用传入的 Key，如果没有则尝试从本地存储获取
    const apiKey = (deepseekKey || localStorage.getItem('deepseek_api_key') || process.env.DEEPSEEK_API_KEY || '').trim();
    
    if (!apiKey) {
      throw new Error("MISSING_KEY");
    }

    try {
      const response = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        mode: "cors",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: aiModel || "deepseek-chat",
          messages: [
            { role: "system", content: "你是一名资深的中国财务顾问，擅长管理会计与战略财务分析。" },
            { role: "user", content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 1024,
          stream: false
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const msg = errorData.error?.message || `HTTP ${response.status}: DeepSeek API 连接中断`;
        if (response.status === 401) throw new Error("DeepSeek 授权失败 (401)。请重新输入 Key 并点击锁定确认。");
        if (response.status === 402) throw new Error("DeepSeek 账户余额不足。");
        throw new Error(msg);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || "DeepSeek 返回了空结果。";
    } catch (err: any) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error("无法连接到 DeepSeek 服务，请检查网络或 Key 是否包含非法字符。");
      }
      throw err;
    }
  };

  const generateAdvice = async () => {
    setLoading(true);
    setError(null);
    try {
      let result = "";
      if (provider === AIProvider.DEEPSEEK) {
        result = await callDeepSeek();
      } else {
        result = await callGemini();
      }
      setAdvice(result);
    } catch (err: any) {
      console.error('AI Error:', err);
      if (err.message === "MISSING_KEY") {
        setError("未检测到 DeepSeek API Key。请前往系统设置填入密钥并点击锁定确定。");
      } else {
        setError(`${err.message}`);
      }
      setAdvice(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`p-6 rounded-[32px] text-white shadow-2xl transition-all duration-500 overflow-hidden relative group ${
      provider === AIProvider.DEEPSEEK 
        ? 'bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 shadow-indigo-500/10' 
        : 'bg-gradient-to-br from-blue-700 via-indigo-600 to-blue-800 shadow-blue-500/10'
    }`}>
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        {provider === AIProvider.DEEPSEEK ? <Cpu className="w-32 h-32" /> : <BrainCircuit className="w-32 h-32" />}
      </div>

      <div className="flex items-center justify-between mb-5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
            {provider === AIProvider.DEEPSEEK ? <Cpu className="w-5 h-5 text-indigo-300" /> : <BrainCircuit className="w-5 h-5 text-indigo-200" />}
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight">AI 行业对标专家</h3>
            <div className="text-[9px] font-black uppercase tracking-widest text-white/40">
              {provider} ENGINE ACTIVE
            </div>
          </div>
        </div>
        {(advice || error) && (
          <button onClick={() => { setAdvice(null); setError(null); }} className="text-white/40 hover:text-white transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </div>
      
      <div className="relative z-10">
        {error ? (
          <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl mb-6">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs mb-2">
              <AlertTriangle className="w-4 h-4" /> 诊断异常
            </div>
            <p className="text-xs text-rose-200/80 leading-relaxed mb-4">{error}</p>
            {error.includes("设置") && onNavigate && (
              <button 
                onClick={() => onNavigate(ModelType.SETTINGS)}
                className="flex items-center gap-1 text-[10px] font-black uppercase text-white bg-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-500 transition-colors"
              >
                <SettingsIcon className="w-3 h-3" /> 前往设置页面 <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : advice ? (
          <div className="text-[11px] leading-relaxed prose prose-invert max-w-none mb-6 prose-p:my-1.5 prose-li:my-0.5">
             <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
                <div dangerouslySetInnerHTML={{ __html: advice.replace(/\n/g, '<br/>') }} />
             </div>
          </div>
        ) : (
          <div className="mb-8">
            <p className="text-sm text-indigo-100/70 font-medium">点击下方按钮，激活 AI 决策内核，对比您的企业指标与行业基准。</p>
          </div>
        )}

        <button
          onClick={generateAdvice}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-2 bg-white font-black py-4 rounded-2xl transition-all active:scale-95 disabled:opacity-50 shadow-lg ${
            provider === AIProvider.DEEPSEEK ? 'text-indigo-900 shadow-indigo-900/40 hover:bg-indigo-50' : 'text-blue-700 shadow-blue-900/40 hover:bg-blue-50'
          }`}
        >
          {loading ? (
            <><Loader2 className="w-5 h-5 animate-spin" /><span>数据透视中...</span></>
          ) : (
            <><Sparkles className="w-5 h-5" /><span>{advice || error ? '重新对标分析' : '获取 AI 决策建议'}</span></>
          )}
        </button>
      </div>
    </div>
  );
};

export default AIAdvisor;
