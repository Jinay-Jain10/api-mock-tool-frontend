import { useState, useEffect } from 'react';
import api from '../api';
import JsonEditor from './JsonEditor';
import ScenarioSwitcher from './ScenarioSwitcher';
import { Plus, Save, Trash2, Power, GripVertical, Settings2 } from 'lucide-react';

export default function RouteBuilder({ workspaceId, initialRoutes = [] }) {
  const [routes, setRoutes] = useState(initialRoutes);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Form state
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/api/users');
  const [statusCode, setStatusCode] = useState(200);
  const [delay, setDelay] = useState(0);
  const [bodyStr, setBodyStr] = useState('{\n  "message": "Hello World"\n}');
  
  const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];

  useEffect(() => {
    setRoutes(initialRoutes);
  }, [initialRoutes]);

  const loadRoutes = async () => {
    try {
      const { data } = await api.get(`/workspaces/${workspaceId}/routes`);
      setRoutes(data);
      if (selectedRoute) {
        const updated = data.find(r => r.id === selectedRoute.id);
        if (updated) setSelectedRoute(updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNew = () => {
    setSelectedRoute(null);
    setMethod('GET');
    setPath('/api/new');
    setStatusCode(200);
    setDelay(0);
    setBodyStr('{}');
    setIsEditing(true);
  };

  const handleSelectRoute = (route) => {
    setSelectedRoute(route);
    setMethod(route.method);
    setPath(route.path);
    setStatusCode(route.statusCode);
    setDelay(route.delay);
    setBodyStr(JSON.stringify(route.body, null, 2));
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      let parsedBody = {};
      try {
        parsedBody = JSON.parse(bodyStr);
      } catch (e) {
        alert('Invalid JSON in response body');
        return;
      }

      const payload = { method, path, statusCode: parseInt(statusCode), delay: parseInt(delay), body: parsedBody };

      if (selectedRoute) {
        await api.put(`/routes/${selectedRoute.id}`, payload);
      } else {
        await api.post(`/workspaces/${workspaceId}/routes`, payload);
      }
      
      await loadRoutes();
      if (!selectedRoute) setIsEditing(false); // Close form if it was a new route
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save route');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this route?')) return;
    try {
      await api.delete(`/routes/${selectedRoute.id}`);
      setSelectedRoute(null);
      setIsEditing(false);
      await loadRoutes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = async (routeId, e) => {
    e.stopPropagation();
    try {
      await api.patch(`/routes/${routeId}/toggle`);
      await loadRoutes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleScenariosUpdate = async (scenarios) => {
    await loadRoutes();
  };

  const getMethodColor = (m) => {
    const colors = { GET: 'text-blue-600 bg-blue-50', POST: 'text-green-600 bg-green-50', PUT: 'text-orange-600 bg-orange-50', PATCH: 'text-yellow-600 bg-yellow-50', DELETE: 'text-red-600 bg-red-50', OPTIONS: 'text-purple-600 bg-purple-50' };
    return colors[m] || 'text-slate-600 bg-slate-50';
  };

  return (
    <div className="flex h-full bg-white">
      {/* Route List Sidebar */}
      <div className="w-1/3 border-r border-slate-200 flex flex-col h-full bg-slate-50 shrink-0">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white">
          <h2 className="font-semibold text-slate-800">Routes</h2>
          <button onClick={handleAddNew} className="text-indigo-600 hover:text-indigo-700 bg-indigo-50 p-1.5 rounded-md transition">
            <Plus size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {routes.length === 0 ? (
            <div className="text-center text-slate-400 mt-10 text-sm">No routes defined. Click + to add one.</div>
          ) : (
            routes.map(route => (
              <div 
                key={route.id} 
                onClick={() => handleSelectRoute(route)}
                className={`group flex items-center p-3 rounded-lg border cursor-pointer transition ${selectedRoute?.id === route.id ? 'bg-white border-indigo-300 shadow-sm' : 'bg-white border-slate-200 hover:border-slate-300'} ${!route.enabled ? 'opacity-60' : ''}`}
              >
                <GripVertical size={14} className="text-slate-300 mr-2 opacity-0 group-hover:opacity-100 cursor-grab" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getMethodColor(route.method)}`}>{route.method}</span>
                    <span className="text-sm font-mono text-slate-800 truncate">{route.path}</span>
                  </div>
                </div>
                <button 
                  onClick={(e) => handleToggle(route.id, e)}
                  className={`ml-2 p-1 rounded-md ${route.enabled ? 'text-emerald-500 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-100'}`}
                  title={route.enabled ? "Disable route" : "Enable route"}
                >
                  <Power size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 flex flex-col h-full bg-white overflow-y-auto">
        {!isEditing ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <Settings2 size={48} className="mb-4 opacity-20" />
            <p>Select a route or create a new one to start editing</p>
          </div>
        ) : (
          <div className="p-8 max-w-4xl mx-auto w-full">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">{selectedRoute ? 'Edit Route' : 'New Route'}</h2>
              <div className="flex space-x-3">
                {selectedRoute && (
                  <button onClick={handleDelete} className="px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg font-medium transition flex items-center text-sm">
                    <Trash2 size={16} className="mr-2" /> Delete
                  </button>
                )}
                <button onClick={handleSave} className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition flex items-center shadow-sm text-sm">
                  <Save size={16} className="mr-2" /> Save Route
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex space-x-4">
                <div className="w-1/4">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Method</label>
                  <select 
                    value={method} onChange={(e) => setMethod(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white shadow-sm font-medium text-slate-800"
                  >
                    {methods.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Path</label>
                  <input 
                    type="text" value={path} onChange={(e) => setPath(e.target.value)} placeholder="/api/users/:id"
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono shadow-sm"
                  />
                  <p className="text-xs text-slate-500 mt-1.5 ml-1">Supports static paths (/users) and parameters (/users/:id)</p>
                </div>
              </div>

              <div className="flex space-x-4">
                <div className="w-1/3">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Status Code</label>
                  <input 
                    type="number" value={statusCode} onChange={(e) => setStatusCode(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                  />
                </div>
                <div className="w-1/3">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Simulated Delay (ms)</label>
                  <input 
                    type="number" value={delay} onChange={(e) => setDelay(e.target.value)} placeholder="0"
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex justify-between items-center">
                  Response Body (JSON)
                  <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded">Tip: Use {"{{param.id}}"} to echo URL parameters</span>
                </label>
                <div className="shadow-sm rounded-md">
                  <JsonEditor value={bodyStr} onChange={(val) => setBodyStr(val)} height="350px" />
                </div>
              </div>

              {selectedRoute && (
                <ScenarioSwitcher route={selectedRoute} onScenariosUpdate={handleScenariosUpdate} />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
