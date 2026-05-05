import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Check, X, Trash2, Power } from 'lucide-react';

export default function ScenarioSwitcher({ route, onScenariosUpdate }) {
  const [scenarios, setScenarios] = useState(route.scenarios || []);
  const [isCreating, setIsCreating] = useState(false);
  const [newScenario, setNewScenario] = useState({ name: '', statusCode: 200, body: '{}' });

  useEffect(() => {
    setScenarios(route.scenarios || []);
  }, [route]);

  const loadScenarios = async () => {
    try {
      const { data } = await api.get(`/routes/${route.id}/scenarios`);
      setScenarios(data);
      onScenariosUpdate(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async () => {
    if (!newScenario.name.trim()) return;
    try {
      const bodyObj = typeof newScenario.body === 'string' ? JSON.parse(newScenario.body) : newScenario.body;
      await api.post(`/routes/${route.id}/scenarios`, {
        ...newScenario,
        body: bodyObj
      });
      setIsCreating(false);
      setNewScenario({ name: '', statusCode: 200, body: '{}' });
      await loadScenarios();
    } catch (err) {
      alert('Invalid JSON or creation failed');
    }
  };

  const handleToggleActive = async (scenarioId) => {
    try {
      await api.patch(`/scenarios/${scenarioId}/activate`);
      await loadScenarios();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (scenarioId) => {
    if (!confirm('Delete this scenario?')) return;
    try {
      await api.delete(`/scenarios/${scenarioId}`);
      await loadScenarios();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="mt-4 border-t border-slate-200 pt-4">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-sm font-semibold text-slate-700">Response Scenarios</h4>
        <button 
          onClick={() => setIsCreating(true)}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center bg-indigo-50 px-2 py-1 rounded"
        >
          <Plus size={14} className="mr-1" /> Add Scenario
        </button>
      </div>

      <div className="space-y-2">
        {/* Default route response indicator */}
        <div className={`p-3 rounded-lg border text-sm flex justify-between items-center ${!scenarios.some(s => s.isActive) ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
          <div>
            <span className="font-medium text-slate-800">Default Response</span>
            <span className="ml-2 text-xs text-slate-500">Status: {route.statusCode}</span>
          </div>
          {!scenarios.some(s => s.isActive) && (
            <span className="text-emerald-600 font-medium text-xs flex items-center"><Check size={14} className="mr-1" /> Active</span>
          )}
        </div>

        {/* List scenarios */}
        {scenarios.map(s => (
          <div key={s.id} className={`p-3 rounded-lg border text-sm flex justify-between items-center ${s.isActive ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div>
              <span className="font-medium text-slate-800">{s.name}</span>
              <span className="ml-2 text-xs text-slate-500">Status: {s.statusCode}</span>
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => handleToggleActive(s.id)}
                className={`p-1.5 rounded-md ${s.isActive ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                title={s.isActive ? "Deactivate" : "Activate"}
              >
                <Power size={14} />
              </button>
              <button onClick={() => handleDelete(s.id)} className="p-1.5 rounded-md bg-white text-slate-400 hover:text-red-600 hover:bg-red-50">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isCreating && (
        <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
          <div className="flex space-x-2 mb-2">
            <input 
              type="text" placeholder="Scenario name" value={newScenario.name} onChange={e => setNewScenario({...newScenario, name: e.target.value})}
              className="flex-1 text-sm px-2 py-1.5 border border-slate-300 rounded"
            />
            <input 
              type="number" placeholder="Status" value={newScenario.statusCode} onChange={e => setNewScenario({...newScenario, statusCode: e.target.value})}
              className="w-20 text-sm px-2 py-1.5 border border-slate-300 rounded"
            />
          </div>
          <textarea 
            placeholder='{"key": "value"}' value={newScenario.body} onChange={e => setNewScenario({...newScenario, body: e.target.value})}
            className="w-full text-sm font-mono p-2 border border-slate-300 rounded h-20 mb-2"
          />
          <div className="flex justify-end space-x-2">
            <button onClick={() => setIsCreating(false)} className="text-xs px-3 py-1.5 text-slate-600 hover:bg-slate-200 rounded">Cancel</button>
            <button onClick={handleCreate} className="text-xs px-3 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded">Save</button>
          </div>
        </div>
      )}
    </div>
  );
}
