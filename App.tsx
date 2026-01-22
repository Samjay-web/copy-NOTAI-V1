
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Coins, 
  Package, 
  Database, 
  Target, 
  Tag, 
  BarChart3,
  Menu,
  ChevronRight,
  Presentation,
  Settings as SettingsIcon,
  FolderTree,
  TableProperties
} from 'lucide-react';
import { ModelType, IndustryType, ThemeType } from './types';
import Dashboard from './components/Dashboard';
import CVPModel from './components/CVPModel';
import ROIModel from './components/ROIModel';
import EOQModel from './components/EOQModel';
import ABCModel from './components/ABCModel';
import BSCModel from './components/BSCModel';
import PricingModel from './components/PricingModel';
import DuPontModel from './components/DuPontModel';
import BizAnalysisDashboard from './components/BizAnalysisDashboard';
import ReportDataModule from './components/ReportDataModule';
import Settings from './components/Settings';

const App: React.FC = () => {
  const [activeModel, setActiveModel] = useState<ModelType>(ModelType.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryType>('retail');
  
  const [theme, setTheme] = useState<ThemeType>(() => {
    return (localStorage.getItem('app_theme') as ThemeType) || 'system';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', systemDark);
    }
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  const menuStructure = useMemo(() => {
    return [
      {
        title: '总览',
        items: [
          { id: ModelType.DASHBOARD, name: '管理会计看板', icon: <LayoutDashboard className="w-4 h-4" /> }
        ]
      },
      {
        title: '企业数据模块',
        items: [
          { id: ModelType.REPORT_DATA, name: '报表数据中心', icon: <TableProperties className="w-4 h-4" /> },
          { id: ModelType.BIZ_ANALYSIS, name: '经营分析大屏', icon: <Presentation className="w-4 h-4" /> },
          { id: ModelType.DUPONT, name: '杜邦分析法', icon: <BarChart3 className="w-4 h-4" /> },
        ]
      },
      {
        title: '管理会计模块',
        items: [
          { id: ModelType.CVP, name: '本量利分析', icon: <TrendingUp className="w-4 h-4" /> },
          { id: ModelType.ROI, name: '投资回报测算', icon: <Coins className="w-4 h-4" /> },
          { id: ModelType.EOQ, name: '最佳采购量', icon: <Package className="w-4 h-4" /> },
          { id: ModelType.ABC, name: '作业成本法', icon: <Database className="w-4 h-4" /> },
          { id: ModelType.BSC, name: '战略地图BSC', icon: <Target className="w-4 h-4" /> },
          { id: ModelType.PRICING, name: '最佳定价模型', icon: <Tag className="w-4 h-4" /> },
        ]
      },
      {
        title: '系统管理',
        items: [
          { id: ModelType.SETTINGS, name: '系统设置', icon: <SettingsIcon className="w-4 h-4" /> },
        ]
      }
    ];
  }, []);

  const renderContent = () => {
    const commonProps = { onNavigate: setActiveModel };

    switch (activeModel) {
      case ModelType.DASHBOARD: 
        return <Dashboard 
                  onNavigate={setActiveModel} 
                  selectedIndustry={selectedIndustry}
                  onIndustryChange={setSelectedIndustry}
                />;
      case ModelType.CVP: return <CVPModel {...commonProps} />;
      case ModelType.ROI: return <ROIModel {...commonProps} />;
      case ModelType.EOQ: return <EOQModel {...commonProps} />;
      case ModelType.ABC: return <ABCModel {...commonProps} />;
      case ModelType.BSC: return <BSCModel {...commonProps} />;
      case ModelType.PRICING: return <PricingModel {...commonProps} />;
      case ModelType.DUPONT: return <DuPontModel {...commonProps} />;
      case ModelType.REPORT_DATA: return <ReportDataModule />;
      case ModelType.BIZ_ANALYSIS: return <BizAnalysisDashboard industry={selectedIndustry} {...commonProps} />;
      case ModelType.SETTINGS: return (
        <Settings 
          theme={theme}
          onThemeChange={setTheme}
        />
      );
      default: return <Dashboard 
                        onNavigate={setActiveModel} 
                        selectedIndustry={selectedIndustry}
                        onIndustryChange={setSelectedIndustry}
                      />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 border-r border-slate-800 flex flex-col`}>
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-900/40">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">智算财务</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden">
            <Menu className="w-6 h-6 text-slate-400" />
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-6 overflow-y-auto custom-scrollbar">
          {menuStructure.map((section, sIdx) => (
            <div key={sIdx} className="space-y-2">
              <div className="px-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">
                <FolderTree className="w-3 h-3" />
                {section.title}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = activeModel === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveModel(item.id);
                        if (window.innerWidth < 1024) setIsSidebarOpen(false);
                      }}
                      className={`flex items-center w-full gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group relative ${
                        isActive 
                          ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <div className="absolute left-0 w-1 h-4 bg-white rounded-r-full" />
                      )}
                      <span className={`${isActive ? 'text-white' : 'text-slate-500 group-hover:text-blue-400'} transition-colors`}>
                        {item.icon}
                      </span>
                      <span className="font-bold text-xs">{item.name}</span>
                      {isActive && <ChevronRight className="w-3 h-3 ml-auto opacity-50" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 space-y-3 bg-slate-900/90 backdrop-blur-md border-t border-slate-800">
          <button 
            onClick={() => setActiveModel(ModelType.SETTINGS)}
            className="w-full bg-slate-800/40 p-4 rounded-2xl border border-white/5 hover:border-blue-500/50 transition-all text-center group"
          >
            <div className="text-[11px] font-black text-white">系统配置中心</div>
            <div className="text-[9px] text-slate-500 mt-1 uppercase tracking-widest">Configuration</div>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 dark:text-slate-400">
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-sm">管理中心</span>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="text-slate-900 dark:text-white font-bold">
                {menuStructure.flatMap(s => s.items).find(m => m.id === activeModel)?.name || '概览'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 border-l pl-6 border-slate-200 dark:border-slate-800">
               <div className="hidden sm:block text-right">
                  <div className="text-sm font-bold text-slate-800 dark:text-white">智算分析员</div>
                  <div className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-widest">Public Access</div>
               </div>
               <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-600/20">
                 财务
               </div>
            </div>
          </div>
        </header>

        <div className="p-6 overflow-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
