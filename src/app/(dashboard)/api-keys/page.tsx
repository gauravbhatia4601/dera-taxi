"use client";

import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api-client";

interface ApiKey {
  id: string;
  name: string;
  key: string;
  maskedKey: string;
  createdAt: string;
  ipWhitelist: string[];
  safeSpendLimit: number;
  isActive: boolean;
}

export default function ApiKeysPage() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyValue, setNewKeyValue] = useState("");
  const [newSafeSpendLimit, setNewSafeSpendLimit] = useState(100);

  useEffect(() => {
    fetchApiKeys();
  }, []);

  const fetchApiKeys = async () => {
    try {
      setLoading(true);
      // For now, using mock data - you would replace this with actual API call
      const mockKeys: ApiKey[] = [
        {
          id: "1",
          name: "Veo3 Production",
          key: "36ad9f4f************************e49f",
          maskedKey: "36ad9f4f************************e49f",
          createdAt: "2025-09-26T22:55:48Z",
          ipWhitelist: [],
          safeSpendLimit: 500,
          isActive: true
        }
      ];
      setApiKeys(mockKeys);
    } catch (error) {
      console.error("Failed to fetch API keys:", error);
    } finally {
      setLoading(false);
    }
  };

  const createApiKey = async () => {
    if (!newKeyName.trim() || !newKeyValue.trim()) return;

    try {
      const newKey: ApiKey = {
        id: Date.now().toString(),
        name: newKeyName,
        key: newKeyValue,
        maskedKey: newKeyValue.substring(0, 8) + "************************" + newKeyValue.slice(-4),
        createdAt: new Date().toISOString(),
        ipWhitelist: [],
        safeSpendLimit: newSafeSpendLimit,
        isActive: true
      };

      setApiKeys(prev => [...prev, newKey]);
      setShowCreateModal(false);
      setNewKeyName("");
      setNewKeyValue("");
      setNewSafeSpendLimit(100);
    } catch (error) {
      console.error("Failed to create API key:", error);
    }
  };

  const deleteApiKey = async (id: string) => {
    if (!confirm("Are you sure you want to delete this API key?")) return;
    
    try {
      setApiKeys(prev => prev.filter(key => key.id !== id));
    } catch (error) {
      console.error("Failed to delete API key:", error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          </div>
        </header>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="rounded-2xl p-8 border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-black mb-2" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              API Keys Management
            </h1>
            <p className="text-gray-600">Manage your Veo3 API keys for video generation</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 text-sm font-semibold text-white rounded-lg hover:opacity-80 transition-colors"
            style={{ backgroundColor: '#8b1000' }}
          >
            + Create API Key
          </button>
        </div>
      </header>

      {/* API Keys Table */}
      <div className="rounded-2xl border" style={{ backgroundColor: '#fffaf0', borderColor: '#000' }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b" style={{ borderColor: '#000' }}>
                <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Name
                </th>
                <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Key
                </th>
                <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Created Date
                </th>
                <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  IP Whitelist
                </th>
                <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Safe-Spend Limits
                </th>
                <th className="text-left py-4 px-6 text-sm font-bold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {apiKeys.map((apiKey) => (
                <tr key={apiKey.id} className="border-b hover:bg-gray-50 transition-colors" style={{ borderColor: '#000' }}>
                  <td className="py-4 px-6">
                    <div className="text-sm font-semibold text-black" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
                      {apiKey.name}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-gray-700">{apiKey.maskedKey}</span>
                      <button
                        onClick={() => copyToClipboard(apiKey.key)}
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                        title="Copy API Key"
                      >
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-700">
                      {new Date(apiKey.createdAt).toLocaleString()}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <button className="px-3 py-1 text-xs font-semibold text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition-colors">
                      {apiKey.ipWhitelist.length > 0 ? `${apiKey.ipWhitelist.length} IPs` : 'Add IP'}
                    </button>
                  </td>
                  <td className="py-4 px-6">
                    <button className="px-3 py-1 text-xs font-semibold text-green-600 border border-green-600 rounded hover:bg-green-50 transition-colors">
                      ${apiKey.safeSpendLimit}
                    </button>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <button
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => deleteApiKey(apiKey.id)}
                        className="p-1 hover:bg-red-100 rounded transition-colors"
                        title="Delete"
                      >
                        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {apiKeys.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No API keys found. Create your first API key to get started.</p>
          </div>
        )}
      </div>

      {/* Create API Key Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="rounded-2xl p-8 max-w-md w-full mx-4" style={{ backgroundColor: '#fffaf0', border: '2px solid #000' }}>
            <h2 className="text-2xl font-bold text-black mb-6" style={{ fontFamily: '"Georgia", "Times New Roman", Times, serif' }}>
              Create New API Key
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g., Veo3 Production"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{ borderColor: '#000' }}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">API Key</label>
                <input
                  type="text"
                  value={newKeyValue}
                  onChange={(e) => setNewKeyValue(e.target.value)}
                  placeholder="Enter your Veo3 API key"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{ borderColor: '#000' }}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Safe Spend Limit ($)</label>
                <input
                  type="number"
                  value={newSafeSpendLimit}
                  onChange={(e) => setNewSafeSpendLimit(Number(e.target.value))}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{ borderColor: '#000' }}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={createApiKey}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white rounded-lg hover:opacity-80 transition-colors"
                style={{ backgroundColor: '#8b1000' }}
              >
                Create Key
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 text-sm font-semibold text-black border rounded-lg hover:bg-gray-50 transition-colors"
                style={{ borderColor: '#000' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

