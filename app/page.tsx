"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { TrendingUp, Activity, BrainCircuit } from "lucide-react";

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);

  // Fetch Indicator Data on load
  useEffect(() => {
    fetch("https://bitcoin-hw2-backend.onrender.com/api/indicator?days=30")
      .then((res) => res.json())
      .then((json) => {
        setData(json.data);
        setLoading(false);
      })
      .catch((err) => console.error("Error fetching data:", err));
  }, []);

  // Fetch AI Insights
  const getAiInsights = async () => {
    setLoadingAi(true);
    try {
      const response = await fetch("https://bitcoin-hw2-backend.onrender.com/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Update this line to wrap the array in an object:
        body: JSON.stringify({ data: data }), 
      });
      const json = await response.json();
      setAiSummary(json.summary);
    } catch (err) {
      console.error("Error fetching AI insights:", err);
      setAiSummary("Failed to load insights. Make sure your GEMINI_API_KEY is set.");
    }
    setLoadingAi(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="text-blue-600" />
            DAT.co Indicator Dashboard
          </h1>
          <p className="text-slate-500 mt-2">
            Tracking the Premium to Net Asset Value (NAV) for MicroStrategy (MSTR)
          </p>
        </header>

        {/* Main Chart Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Activity className="text-slate-500" size={20} />
            MSTR Premium to NAV (30 Days)
          </h2>
          
          {loading ? (
            <div className="h-80 flex items-center justify-center text-slate-400">
              Loading financial data...
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickMargin={10}
                  />
                  <YAxis 
                    tickFormatter={(value) => `${value}%`} 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip 
                    formatter={(value) => [`${value}%`, 'Premium to NAV']}
                    labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="premium_percentage" 
                    name="Premium (%)"
                    stroke="#2563eb" 
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#2563eb' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* AI Insights Card (Bonus Requirement) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <BrainCircuit className="text-purple-500" size={20} />
              AI Market Interpretation
            </h2>
            <button 
              onClick={getAiInsights}
              disabled={loading || loadingAi}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loadingAi ? "Generating..." : "Generate Insights"}
            </button>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 min-h-[100px] text-slate-700 leading-relaxed">
            {aiSummary ? (
              <p>{aiSummary}</p>
            ) : (
              <p className="text-slate-400 italic">
                Click the button above to generate an LLM-powered analysis of the current trend.
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
