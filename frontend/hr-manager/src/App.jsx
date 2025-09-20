import React, { useState, useEffect } from 'react';
import { AlertCircle, Clock, Shield, Database, Play, Trash2, Eye } from 'lucide-react';

const EmployeeAccessSimulator = () => {
  const [employees, setEmployees] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState({});
  const [logs, setLogs] = useState([]);
  const [showLogs, setShowLogs] = useState(false);

  // Default employee data
  const defaultEmployees = [
    { "id": "EMP001", "access_level": 2, "request_time": "09:15", "room": "ServerRoom" },
    { "id": "EMP002", "access_level": 1, "request_time": "09:30", "room": "Vault" },
    { "id": "EMP003", "access_level": 3, "request_time": "10:05", "room": "ServerRoom" },
    { "id": "EMP004", "access_level": 3, "request_time": "09:45", "room": "Vault" },
    { "id": "EMP005", "access_level": 2, "request_time": "08:50", "room": "R&D Lab" },
    { "id": "EMP006", "access_level": 1, "request_time": "10:10", "room": "R&D Lab" },
    { "id": "EMP007", "access_level": 2, "request_time": "10:18", "room": "ServerRoom" },
    { "id": "EMP008", "access_level": 3, "request_time": "09:55", "room": "Vault" },
    { "id": "EMP001", "access_level": 2, "request_time": "09:28", "room": "ServerRoom" },
    { "id": "EMP006", "access_level": 1, "request_time": "10:15", "room": "R&D Lab" }
  ];

  const API_BASE = 'http://127.0.0.1:8000';

  useEffect(() => {
    setEmployees(defaultEmployees);
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await fetch(`${API_BASE}/rooms`);
      const data = await response.json();
      setRooms(data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await fetch(`${API_BASE}/logs`);
      const data = await response.json();
      setLogs(data);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const clearLogs = async () => {
    try {
      await fetch(`${API_BASE}/logs`, { method: 'DELETE' });
      setLogs([]);
    } catch (error) {
      console.error('Error clearing logs:', error);
    }
  };

  const simulateAccess = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/simulate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ employees }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to simulate access');
      }
      
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Error simulating access:', error);
      alert('Error simulating access. Please check if the backend is running.');
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    return status === 'Granted' ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50';
  };

  const getAccessLevelColor = (level) => {
    const colors = {
      1: 'bg-blue-100 text-blue-800',
      2: 'bg-yellow-100 text-yellow-800',
      3: 'bg-red-100 text-red-800'
    };
    return colors[level] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Employee Access Simulator</h1>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  setShowLogs(!showLogs);
                  if (!showLogs) fetchLogs();
                }}
                className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Eye className="h-4 w-4 mr-2" />
                {showLogs ? 'Hide Logs' : 'View Logs'}
              </button>
              <button
                onClick={clearLogs}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Logs
              </button>
            </div>
          </div>

          {/* Room Rules Section */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {Object.entries(rooms).map(([roomName, rules]) => (
              <div key={roomName} className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-2 flex items-center">
                  <Database className="h-4 w-4 mr-2" />
                  {roomName}
                </h3>
                <div className="text-sm text-blue-700 space-y-1">
                  <p>Min Level: {rules.min_access_level}</p>
                  <p>Hours: {rules.open_time} - {rules.close_time}</p>
                  <p>Cooldown: {rules.cooldown_minutes}min</p>
                </div>
              </div>
            ))}
          </div>

          {/* Employee Data Section */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Clock className="h-5 w-5 mr-2 text-gray-600" />
              Employee Access Requests
            </h2>
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {employees.map((emp, index) => (
                  <div key={index} className="bg-white p-3 rounded border">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-mono text-sm font-semibold">{emp.id}</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getAccessLevelColor(emp.access_level)}`}>
                        Level {emp.access_level}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>{emp.room}</p>
                      <p>{emp.request_time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={simulateAccess}
              disabled={loading}
              className="w-full md:w-auto flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Play className="h-4 w-4 mr-2" />
              {loading ? 'Simulating...' : 'Simulate Access'}
            </button>
          </div>

          {/* Results Section */}
          {results.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <AlertCircle className="h-5 w-5 mr-2 text-gray-600" />
                Simulation Results
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full bg-white border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Employee</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Room</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Time</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Level</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {results.map((result, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono text-sm">{result.employee_id}</td>
                        <td className="px-4 py-3 text-sm">{result.room}</td>
                        <td className="px-4 py-3 text-sm">{result.request_time}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getAccessLevelColor(result.access_level)}`}>
                            {result.access_level}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(result.status)}`}>
                            {result.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">{result.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Logs Section */}
          {showLogs && (
            <div>
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <Database className="h-5 w-5 mr-2 text-gray-600" />
                Access Logs ({logs.length} entries)
              </h2>
              {logs.length > 0 ? (
                <div className="overflow-x-auto max-h-96 overflow-y-auto">
                  <table className="w-full bg-white border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Timestamp</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Employee</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Room</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Status</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 border-b">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {logs.map((log, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 font-mono text-sm">{log.employee_id}</td>
                          <td className="px-4 py-3 text-sm">{log.room}</td>
                          <td className="px-4 py-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(log.status)}`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{log.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500">No logs available</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeAccessSimulator;