import { useState, useEffect } from 'react';
import { useSocket } from '../hooks/useSocket';
import { Clock, Activity, AlertCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function RequestLogPanel({ workspaceId }) {
  const { logs, clearLogs } = useSocket(workspaceId);
  const [selectedLog, setSelectedLog] = useState(null);

  const getMethodColor = (method) => {
    const colors = {
      GET: 'text-blue-600 bg-blue-50',
      POST: 'text-green-600 bg-green-50',
      PUT: 'text-orange-600 bg-orange-50',
      PATCH: 'text-yellow-600 bg-yellow-50',
      DELETE: 'text-red-600 bg-red-50',
      OPTIONS: 'text-purple-600 bg-purple-50',
    };
    return colors[method] || 'text-slate-600 bg-slate-50';
  };

  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return 'text-green-600';
    if (status >= 300 && status < 400) return 'text-blue-600';
    if (status >= 400 && status < 500) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="flex h-full bg-white">
      {/* Log List */}
      <div className="w-1/3 border-r border-slate-200 flex flex-col h-full bg-slate-50">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white shrink-0">
          <div className="flex items-center text-slate-800 font-medium">
            <Activity size={18} className="mr-2 text-indigo-500" />
            Live Requests ({logs.length})
          </div>
          <button onClick={clearLogs} className="text-xs text-slate-500 hover:text-slate-800">Clear</button>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {logs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
              <Activity size={48} className="mb-4 opacity-20" />
              <p>Waiting for incoming requests...</p>
              <p className="text-xs mt-2">Send a request to your mock URL to see it appear here instantly.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {logs.map((log) => (
                <div 
                  key={log.id} 
                  onClick={() => setSelectedLog(log)}
                  className={`p-3 cursor-pointer hover:bg-slate-100 transition border-l-4 ${selectedLog?.id === log.id ? 'bg-indigo-50 border-indigo-500' : 'border-transparent bg-white'} ${!log.matched ? 'bg-orange-50/50' : ''}`}
                >
                  <div className="flex justify-between items-center mb-1.5">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getMethodColor(log.method)}`}>
                        {log.method}
                      </span>
                      <span className={`text-xs font-mono font-medium ${getStatusColor(log.statusCode)}`}>
                        {log.statusCode}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 flex items-center">
                      <Clock size={12} className="mr-1" />
                      {format(new Date(log.createdAt), 'HH:mm:ss')}
                    </span>
                  </div>
                  <div className="text-sm font-mono text-slate-700 truncate" title={log.path}>
                    {log.path}
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-[10px] text-slate-500">{log.responseTimeMs}ms</span>
                    {!log.matched && (
                      <span className="text-[10px] text-orange-600 flex items-center bg-orange-100 px-1.5 rounded">
                        <AlertCircle size={10} className="mr-1" /> Unmatched
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Log Details */}
      <div className="w-2/3 h-full overflow-y-auto bg-white">
        {selectedLog ? (
          <div className="p-6">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4 mb-6">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${getMethodColor(selectedLog.method)}`}>
                    {selectedLog.method}
                  </span>
                  <span className="text-xl font-mono text-slate-800">{selectedLog.path}</span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-slate-500 mt-2">
                  <span className={`font-medium ${getStatusColor(selectedLog.statusCode)}`}>
                    Status: {selectedLog.statusCode}
                  </span>
                  <span>Time: {selectedLog.responseTimeMs}ms</span>
                  <span>{format(new Date(selectedLog.createdAt), 'MMM d, yyyy HH:mm:ss.SSS')}</span>
                </div>
              </div>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-slate-700">
                <XCircle size={24} />
              </button>
            </div>

            {!selectedLog.matched && (
              <div className="mb-6 bg-orange-50 border border-orange-200 text-orange-800 p-4 rounded-lg flex items-start">
                <AlertCircle size={20} className="mr-3 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-medium text-orange-900">No route matched this request</h4>
                  <p className="text-sm mt-1">This request was recorded, but it didn't match any of your defined routes. It returned the default 404 response.</p>
                </div>
              </div>
            )}

            <div className="space-y-6">
              <Section title="Query Parameters" data={selectedLog.queryParams} />
              <Section title="Request Headers" data={selectedLog.requestHeaders} />
              <Section title="Request Body" data={selectedLog.requestBody} />
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400">
            <p>Select a request from the list to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ title, data }) {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-2">{title}</h3>
        <p className="text-sm text-slate-400 italic">None</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-bold text-slate-700 mb-2">{title}</h3>
      <div className="bg-slate-50 rounded-lg border border-slate-200 overflow-hidden">
        <pre className="p-4 text-xs font-mono text-slate-800 overflow-x-auto m-0 whitespace-pre-wrap word-break-all">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
}
