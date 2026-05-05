import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useWorkspaceStore } from '../store/workspaceStore';
import RouteBuilder from '../components/RouteBuilder';
import RequestLogPanel from '../components/RequestLogPanel';
import { ArrowLeft, ExternalLink, Settings } from 'lucide-react';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export default function WorkspaceEditor() {
  const { slug } = useParams();
  const { currentWorkspace, fetchWorkspaceBySlug, isLoading } = useWorkspaceStore();
  const [activeTab, setActiveTab] = useState('routes'); // routes, logs, settings

  useEffect(() => {
    fetchWorkspaceBySlug(slug);
  }, [slug, fetchWorkspaceBySlug]);

  if (isLoading || !currentWorkspace) {
    return <div className="flex h-screen items-center justify-center bg-slate-50">Loading workspace...</div>;
  }

  const mockUrl = `${BASE_URL}/mock/${currentWorkspace.slug}`;

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-4">
          <Link to="/dashboard" className="text-slate-400 hover:text-slate-700">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-bold text-slate-900">{currentWorkspace.name}</h1>
          <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded text-sm font-medium flex items-center">
            {mockUrl}
            <a href={mockUrl} target="_blank" rel="noreferrer" className="ml-2 hover:text-indigo-900">
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
        <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
          <button 
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${activeTab === 'routes' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('routes')}
          >
            Routes
          </button>
          <button 
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${activeTab === 'logs' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('logs')}
          >
            Real-time Logs
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex">
        {activeTab === 'routes' && (
          <div className="flex-1 h-full">
            <RouteBuilder workspaceId={currentWorkspace.id} initialRoutes={currentWorkspace.routes} />
          </div>
        )}
        
        {activeTab === 'logs' && (
          <div className="flex-1 h-full">
            <RequestLogPanel workspaceId={currentWorkspace.id} />
          </div>
        )}
      </main>
    </div>
  );
}
