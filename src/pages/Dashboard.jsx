import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWorkspaceStore } from '../store/workspaceStore';
import { useAuthStore } from '../store/authStore';
import { Plus, Server, Activity, Clock, Copy, Trash2 } from 'lucide-react';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export default function Dashboard() {
  const { workspaces, fetchWorkspaces, createWorkspace, deleteWorkspace, isLoading } = useWorkspaceStore();
  const { user, logout } = useAuthStore();
  const [newWsName, setNewWsName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    try {
      setIsCreating(true);
      const ws = await createWorkspace(newWsName);
      setNewWsName('');
      navigate(`/mock/${ws.slug}`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const copyUrl = (slug) => {
    navigator.clipboard.writeText(`${BASE_URL}/mock/${slug}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-indigo-600">MockAPI<span className="text-slate-800">.dev</span></h1>
        <div className="flex items-center space-x-4">
          <span className="text-slate-600 text-sm">{user?.email}</span>
          <button onClick={logout} className="text-sm font-medium text-slate-500 hover:text-slate-800">Logout</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-10">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Your Workspaces</h2>
            <p className="text-slate-500 mt-1">Manage your mock APIs</p>
          </div>
          <form onSubmit={handleCreate} className="flex space-x-2">
            <input 
              type="text" 
              placeholder="New workspace name..." 
              value={newWsName} 
              onChange={(e) => setNewWsName(e.target.value)}
              className="border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              required
            />
            <button 
              type="submit" 
              disabled={isCreating}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center disabled:opacity-50"
            >
              <Plus size={18} className="mr-1" /> Create
            </button>
          </form>
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-slate-500">Loading workspaces...</div>
        ) : workspaces.length === 0 ? (
          <div className="text-center py-20 bg-white border border-dashed border-slate-300 rounded-xl">
            <p className="text-slate-500 mb-4">You don't have any workspaces yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workspaces.map((ws) => (
              <div key={ws.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition p-6 relative group">
                <Link to={`/mock/${ws.slug}`} className="absolute inset-0 z-0"></Link>
                
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <h3 className="text-lg font-bold text-slate-900 truncate pr-4">{ws.name}</h3>
                  <button 
                    onClick={(e) => { e.preventDefault(); deleteWorkspace(ws.id); }}
                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="flex items-center text-sm text-slate-500 mb-6 bg-slate-50 p-2 rounded relative z-10">
                  <span className="truncate flex-1">{BASE_URL}/mock/{ws.slug}</span>
                  <button onClick={() => copyUrl(ws.slug)} className="ml-2 text-slate-400 hover:text-indigo-600" title="Copy URL">
                    <Copy size={14} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm relative z-10">
                  <div className="flex items-center text-slate-600">
                    <Server size={16} className="text-indigo-500 mr-2" />
                    <span className="font-medium mr-1">{ws.routeCount}</span> routes
                  </div>
                  <div className="flex items-center text-slate-600">
                    <Activity size={16} className="text-emerald-500 mr-2" />
                    <span className="font-medium mr-1">{ws.totalRequests}</span> requests
                  </div>
                  <div className="col-span-2 flex items-center text-slate-500 mt-2 text-xs">
                    <Clock size={14} className="mr-1.5" />
                    Last activity: {ws.lastActivity ? new Date(ws.lastActivity).toLocaleDateString() : 'Never'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
