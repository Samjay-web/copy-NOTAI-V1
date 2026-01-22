
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ShieldCheck, UserPlus, Save, X, Search } from 'lucide-react';
import { User, ModelType } from '../types';

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newUser, setNewUser] = useState<Partial<User>>({
    username: '',
    role: 'USER',
    permissions: [ModelType.DASHBOARD]
  });

  // Added missing ModelType.REPORT_DATA and ModelType.SETTINGS to satisfy the Record<ModelType, string> type.
  const moduleNames: Record<ModelType, string> = {
    [ModelType.DASHBOARD]: '管理会计看板',
    [ModelType.BIZ_ANALYSIS]: '经营分析大屏',
    [ModelType.REPORT_DATA]: '报表数据中心',
    [ModelType.CVP]: '本量利分析',
    [ModelType.ROI]: '投资回报测算',
    [ModelType.EOQ]: '最佳采购量',
    [ModelType.ABC]: '作业成本法',
    [ModelType.BSC]: '战略地图BSC',
    [ModelType.PRICING]: '最佳定价模型',
    [ModelType.DUPONT]: '杜邦分析法',
    [ModelType.USER_MGMT]: '账号权限管理',
    [ModelType.SETTINGS]: '系统设置'
  };

  useEffect(() => {
    const saved = localStorage.getItem('finance_app_users');
    if (saved) setUsers(JSON.parse(saved));
  }, []);

  const saveToStorage = (updatedUsers: User[]) => {
    localStorage.setItem('finance_app_users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
  };

  const handleCreateUser = () => {
    if (!newUser.username) return;
    
    const user: User = {
      id: `user-${Date.now()}`,
      username: newUser.username!,
      role: newUser.role as 'ADMIN' | 'USER',
      permissions: newUser.permissions || [ModelType.DASHBOARD]
    };

    saveToStorage([...users, user]);
    setIsAdding(false);
    setNewUser({ username: '', role: 'USER', permissions: [ModelType.DASHBOARD] });
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('确认删除该账号？')) {
      const updated = users.filter(u => u.id !== id);
      saveToStorage(updated);
    }
  };

  const togglePermission = (perm: ModelType) => {
    const current = newUser.permissions || [];
    if (current.includes(perm)) {
      setNewUser({ ...newUser, permissions: current.filter(p => p !== perm) });
    } else {
      setNewUser({ ...newUser, permissions: [...current, perm] });
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">账号权限管理</h2>
          <p className="text-slate-500">创建子账号并分配相应的功能模块权限</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20"
        >
          <UserPlus className="w-4 h-4" />
          新增账号
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-400 px-3 py-1 bg-white border border-slate-200 rounded-lg max-w-xs w-full">
                <Search className="w-4 h-4" />
                <input type="text" placeholder="搜索用户名..." className="bg-transparent text-sm outline-none w-full" />
              </div>
              <span className="text-xs text-slate-400 font-medium">共 {users.length} 个账号</span>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4 font-bold">用户名</th>
                  <th className="px-6 py-4 font-bold">角色</th>
                  <th className="px-6 py-4 font-bold">已授权模块</th>
                  <th className="px-6 py-4 font-bold text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xs">
                          {u.username.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-800">{u.username}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-tighter ${u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                        {u.role === 'ADMIN' ? '管理员' : '子账号'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {u.permissions.slice(0, 3).map(p => (
                          <span key={p} className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100">
                            {moduleNames[p]}
                          </span>
                        ))}
                        {u.permissions.length > 3 && (
                          <span className="text-[10px] text-slate-400 px-1.5 py-0.5">+{u.permissions.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.username !== 'admin' ? (
                        <button onClick={() => handleDeleteUser(u.id)} className="text-rose-400 hover:text-rose-600 p-1 hover:bg-rose-50 rounded transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="text-slate-300"><ShieldCheck className="w-4 h-4 inline" /></span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          {isAdding ? (
            <div className="bg-white rounded-2xl border-2 border-blue-100 p-6 shadow-xl animate-in slide-in-from-right-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800">配置新账号</h3>
                <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">用户名</label>
                  <input 
                    type="text" 
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="例如: finance_manager"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">账号角色</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => setNewUser({ ...newUser, role: 'USER' })}
                      className={`py-2 px-3 rounded-lg border text-sm transition-all ${newUser.role === 'USER' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-200 text-slate-600'}`}
                    >
                      普通子账号
                    </button>
                    <button 
                      onClick={() => setNewUser({ ...newUser, role: 'ADMIN' })}
                      className={`py-2 px-3 rounded-lg border text-sm transition-all ${newUser.role === 'ADMIN' ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-200 text-slate-600'}`}
                    >
                      管理员
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-3">模块访问授权</label>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {Object.entries(moduleNames).map(([key, name]) => {
                       const mKey = key as ModelType;
                       if (mKey === ModelType.USER_MGMT && newUser.role !== 'ADMIN') return null;
                       return (
                        <label key={key} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                          <input 
                            type="checkbox" 
                            checked={newUser.permissions?.includes(mKey)}
                            onChange={() => togglePermission(mKey)}
                            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-slate-700 group-hover:text-blue-600">{name}</span>
                        </label>
                       );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex gap-3">
                  <button 
                    onClick={handleCreateUser}
                    className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-xl hover:bg-blue-500 flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" /> 保存账号
                  </button>
                  <button 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 bg-slate-100 text-slate-600 font-bold py-2 rounded-xl hover:bg-slate-200"
                  >
                    取消
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-blue-600 p-8 rounded-2xl text-white shadow-xl flex flex-col items-center text-center gap-4">
              <div className="p-4 bg-white/10 rounded-full">
                <ShieldCheck className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-bold">权限控制中心</h3>
              <p className="text-blue-100 text-sm leading-relaxed">
                作为管理员，您可以精确控制团队成员访问特定财务分析模块的权限，确保敏感数据的安全与专业分工。
              </p>
              <button 
                onClick={() => setIsAdding(true)}
                className="mt-4 w-full bg-white text-blue-600 font-bold py-3 rounded-xl hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 shadow-lg"
              >
                <Plus className="w-5 h-5" /> 开始授权
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
