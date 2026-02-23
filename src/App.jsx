import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { 
  LayoutDashboard, Users, CreditCard, Activity, Cpu, 
  Share2, Download, ExternalLink, Pin, Calendar, 
  ChevronDown, CheckCircle2, Sparkles, Loader2, Info
} from 'lucide-react';

// --- MOCK DATA FOR CHARTS ---
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const generateChartData = (dept, timeframe, type) => {
  let timeLabels = [];
  let multiplier = 1;
  
  if (timeframe === 'This Month' || timeframe === 'Last Month') {
    timeLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
    multiplier = timeframe === 'This Month' ? 1 : 0.9;
  } else if (timeframe === 'Q3 2023' || timeframe === 'Q1 2026') {
    timeLabels = ['Jan', 'Feb', 'Mar'];
    multiplier = 3;
  } else {
    // YTD limits out to current month
    timeLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].slice(0, new Date().getMonth() + 1 || 12);
    multiplier = 7;
  }

  // Base profiles per department
  const profiles = {
    ops: {
      line: { val1: 4500, val2: 2100 },
      bar: [ {name: 'Warehouse A', val: 500}, {name: 'Warehouse B', val: 350}, {name: 'Mobile', val: 150} ],
      pie: [ {name: 'Auto-Read', val: 85}, {name: 'Manual Review', val: 15} ]
    },
    svc: {
      line: { val1: 1200, val2: 1150 },
      bar: [ {name: '< 2 mins', val: 600}, {name: '2-5 mins', val: 300}, {name: '> 5 mins', val: 100} ],
      pie: [ {name: 'Phone', val: 60}, {name: 'Email', val: 25}, {name: 'Walk-in', val: 15} ]
    },
    fin: {
      line: { val1: 125000, val2: 118000 },
      bar: [ {name: 'Current', val: 800}, {name: '30 Days', val: 150}, {name: '60 Days', val: 80}, {name: '90+ Days', val: 40} ],
      pie: [ {name: 'Prepaid', val: 70}, {name: 'Postpaid', val: 20}, {name: 'Violations', val: 10} ]
    },
    it: {
      line: { val1: 99.8, val2: 97.5 },
      bar: [ {name: 'Gantry N', val: 12}, {name: 'Gantry S', val: 8}, {name: 'Gantry E', val: 5}, {name: 'Gantry W', val: 2} ],
      pie: [ {name: 'Hardware', val: 45}, {name: 'Software', val: 35}, {name: 'Network', val: 20} ]
    }
  };

  const base = profiles[dept] || profiles.ops;

  if (type === 'line' || type === 'area') {
    return timeLabels.map(label => {
      // IT uses percentages (out of 100 max), others scale freely
      const isPercent = dept === 'it';
      const v1 = isPercent ? parseFloat((base.line.val1 - (Math.random() * 0.5)).toFixed(1)) : Math.round(base.line.val1 * multiplier * (0.8 + Math.random() * 0.4));
      const v2 = isPercent ? parseFloat((base.line.val2 - (Math.random() * 2)).toFixed(1)) : Math.round(base.line.val2 * multiplier * (0.8 + Math.random() * 0.4));
      return { name: label, value1: v1, value2: v2 };
    });
  }

  if (type === 'bar') {
    return base.bar.map(item => ({
      name: item.name,
      value: dept === 'it' ? Math.round(item.val * (0.5 + Math.random())) : Math.round(item.val * multiplier * (0.8 + Math.random() * 0.4))
    }));
  }

  if (type === 'pie') {
    return base.pie.map(item => ({
      name: item.name,
      value: Math.round(item.val * (0.9 + Math.random() * 0.2)) 
    }));
  }

  return [];
};

// --- DATA DICTIONARIES ---
const DEPARTMENTS = [
  { id: 'ops', name: 'Operations', icon: Activity, metric: 'Image Review Clearance Rate', value: '98.4%', trend: '+1.2%' },
  { id: 'svc', name: 'Service Center', icon: Users, metric: 'Avg Handle Time (Account Issue)', value: '4m 12s', trend: '-15s' },
  { id: 'fin', name: 'Finance', icon: CreditCard, metric: 'Days Sales Outstanding (DSO)', value: '32 Days', trend: '-2 Days' },
  { id: 'it', name: 'IT', icon: Cpu, metric: 'Gantry Up-time & OCR Accuracy', value: '99.9% / 97%', trend: '+0.1%' },
];

const CATEGORIES = [
  { id: 'accounts', name: 'Accounts' },
  { id: 'transponders', name: 'Transponders' },
  { id: 'tolls', name: 'Tolls' },
];

const REPORTS = [
  // Accounts
  { id: 'a1', category: 'accounts', type: 'line', title: 'Account Growth & Churn', description: 'Time-series analysis showing new account openings vs. closures.' },
  { id: 'a2', category: 'accounts', type: 'pie', title: 'Customer Segmentation', description: 'Breakdown of accounts by type (Private, Commercial, Government) and residency.' },
  { id: 'a3', category: 'accounts', type: 'bar', title: 'Aging & Delinquency', description: '30/60/90 days bucket report showing outstanding balances for Bad Debt management.' },
  { id: 'a4', category: 'accounts', type: 'pie', title: 'Account Funding Trends', description: 'Analysis of Auto-Replenish vs. Manual Pay users and administrative impact.' },
  // Transponders
  { id: 'tr1', category: 'transponders', type: 'bar', title: 'Inventory & Logistics', description: 'Real-time tracking of stock levels across distribution points to trigger re-orders.' },
  { id: 'tr2', category: 'transponders', type: 'line', title: 'Transponder Failure Rates', description: 'Quality control identifying batches failing to ping at gantries (Hardware vs Software).' },
  { id: 'tr3', category: 'transponders', type: 'pie', title: 'Mounting Accuracy', description: 'Read Success Rate. High video reliance indicates poor mounting or dead batteries.' },
  { id: 'tr4', category: 'transponders', type: 'bar', title: 'Distribution Channel Performance', description: 'Comparing sales/activations from retail partners vs. online requests vs. walk-in.' },
  // Tolls
  { id: 't1', category: 'tolls', type: 'area', title: 'Traffic Volume vs. Revenue', description: 'Dual-axis analysis showing VMT (Vehicle Miles Traveled) against actual dollars earned.' },
  { id: 't2', category: 'tolls', type: 'bar', title: 'Leakage & Image Review', description: 'Tracking Unbillable transactions (obscured plates, out-of-state) to tune OCR accuracy.' },
  { id: 't3', category: 'tolls', type: 'area', title: 'Peak vs. Off-Peak Heatmaps', description: 'Visualizing expressway utilization for dynamic pricing and expansion planning.' },
  { id: 't4', category: 'tolls', type: 'bar', title: 'Interoperability Settlements', description: 'Tracking Due To/Due From balances for out-of-state/agency tag reconciliations.' },
];

// --- GEMINI API INTEGRATION ---
const fetchGeminiResponse = async (prompt) => {
  const apiKey = ""; // Provided by execution environment
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
  };

  const delays = [1000, 2000, 4000, 8000, 16000];
  
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "No insights could be generated at this time.";
    } catch (error) {
      if (attempt === 4) return "Failed to generate AI insights after multiple attempts. Please try again later.";
      await new Promise(r => setTimeout(r, delays[attempt]));
    }
  }
};


// --- COMPONENTS ---

const MockChart = ({ type, data }) => {
  switch (type) {
    case 'line':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Line type="monotone" dataKey="value1" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="value2" stroke="#94a3b8" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      );
    case 'bar':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    case 'pie':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
              {data && data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
          </PieChart>
        </ResponsiveContainer>
      );
    case 'area':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Area type="monotone" dataKey="value1" stroke="#3b82f6" fillOpacity={1} fill="url(#colorValue)" />
          </AreaChart>
        </ResponsiveContainer>
      );
    default:
      return null;
  }
};

export default function App() {
  const [activeDept, setActiveDept] = useState(DEPARTMENTS[0].id);
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [favoriteDept, setFavoriteDept] = useState('ops');
  const [timeframe, setTimeframe] = useState('This Month');
  const [toast, setToast] = useState(null);
  
  // AI States
  const [kpiPlan, setKpiPlan] = useState({ loading: false, text: null, deptId: null });
  const [reportInsights, setReportInsights] = useState({});

  useEffect(() => {
    if (favoriteDept) {
      setActiveDept(favoriteDept);
    }
  }, []);

  // Clear KPI plan when department changes so old plans aren't shown
  useEffect(() => {
    if (kpiPlan.deptId !== activeDept) {
      setKpiPlan({ loading: false, text: null, deptId: activeDept });
    }
  }, [activeDept]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const handleShare = () => {
    const dummyUrl = `https://powerbi.expressway.local/reports/${activeCategory}?dept=${activeDept}`;
    try {
      navigator.clipboard.writeText(dummyUrl);
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = dummyUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
    }
    showToast("Report link copied to clipboard!");
  };

  const handleExport = () => {
    showToast("Generating PDF Export...");
    setTimeout(() => {
      showToast("PDF Export Downloaded.");
    }, 2000);
  };

  const toggleFavorite = (deptId, e) => {
    e.stopPropagation();
    setFavoriteDept(favoriteDept === deptId ? null : deptId);
    showToast(favoriteDept === deptId ? "Removed from favorites" : "Department pinned as favorite!");
  };

  // --- GEMINI HANDLERS ---
  const handleGenerateKPIPlan = async () => {
    const dept = DEPARTMENTS.find(d => d.id === activeDept);
    setKpiPlan({ loading: true, text: null, deptId: dept.id });
    
    const prompt = `Act as an expert management consultant for an Expressway Toll Agency. 
    The ${dept.name} department currently has a KPI of "${dept.metric}" sitting at ${dept.value} (Trend: ${dept.trend}). 
    Provide a concise, 3-step action plan to improve this metric. Format as 3 short bullet points. Do not include introductory text, just the bullet points.`;
    
    const response = await fetchGeminiResponse(prompt);
    setKpiPlan({ loading: false, text: response, deptId: dept.id });
  };

  const handleGenerateReportInsight = async (report) => {
    setReportInsights(prev => ({ ...prev, [report.id]: { loading: true, text: null } }));
    
    const dept = DEPARTMENTS.find(d => d.id === activeDept);
    
    // Inject actual chart data into the prompt for grounded insights
    const currentData = generateChartData(activeDept, timeframe, report.type);
    const dataContext = JSON.stringify(currentData);

    const prompt = `You are a Data Analyst for an Expressway Toll Management company.
    Analyze this report for the ${dept.name} department based on the current timeframe: ${timeframe}.
    Report Title: ${report.title}
    Description: ${report.description}
    Raw Chart Data (JSON format): ${dataContext}
    
    Provide a brief, 2-3 sentence actionable insight summarizing what this data means for the department. Keep it professional, highly relevant to tolling, and avoid conversational filler. Do not use asterisks or markdown formatting.`;
    
    const response = await fetchGeminiResponse(prompt);
    setReportInsights(prev => ({ ...prev, [report.id]: { loading: false, text: response } }));
  };

  const currentDeptObj = DEPARTMENTS.find(d => d.id === activeDept);
  const visibleReports = REPORTS.filter(r => r.category === activeCategory);

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-800">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-slate-800 text-white px-6 py-3 rounded-lg shadow-xl flex items-center space-x-3 z-50 animate-fade-in-up">
          <CheckCircle2 size={20} className="text-green-400" />
          <span className="font-medium">{toast}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col hidden md:flex">
        <div className="p-6 flex items-center space-x-3 text-white border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg">
            <LayoutDashboard size={24} />
          </div>
          <span className="font-bold text-lg tracking-tight">CFX BIDashboard</span>
        </div>
        
        <div className="p-4 flex-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-3">Departments</div>
          <nav className="space-y-1">
            {DEPARTMENTS.map(dept => {
              const Icon = dept.icon;
              const isActive = activeDept === dept.id;
              const isFavorite = favoriteDept === dept.id;
              
              return (
                <div
                  key={dept.id}
                  onClick={() => setActiveDept(dept.id)}
                  role="button"
                  tabIndex={0}
                  className={`w-full flex items-center justify-between px-3 py-3 rounded-lg transition-all duration-200 group cursor-pointer ${
                    isActive ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon size={18} className={isActive ? 'text-blue-200' : 'text-slate-400 group-hover:text-slate-200'} />
                    <span className="font-medium text-sm">{dept.name}</span>
                  </div>
                  <button 
                    onClick={(e) => toggleFavorite(dept.id, e)}
                    className={`p-1 rounded-full transition-colors ${
                      isFavorite 
                        ? 'text-yellow-400 opacity-100' 
                        : 'text-slate-500 opacity-0 group-hover:opacity-100 hover:text-yellow-400 hover:bg-slate-700'
                    }`}
                    title="Pin as default department"
                  >
                    <Pin size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                  </button>
                </div>
              );
            })}
          </nav>
        </div>
        
        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-white">
              JD
            </div>
            <div>
              <div className="text-sm font-medium text-white">Jane Doe</div>
              <div className="text-xs text-slate-500">Data Analyst</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between z-10">
          <div className="flex items-center space-x-6">
            <h1 className="text-2xl font-bold text-slate-800">Executive Dashboard</h1>
            <div className="h-6 w-px bg-slate-300 hidden sm:block"></div>
            <div className="hidden sm:flex items-center text-sm text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
              <span className="mr-2">Viewing as:</span>
              <span className="font-semibold text-blue-600 flex items-center">
                {currentDeptObj.name}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Timeframe Drill-down */}
            <div className="relative flex items-center bg-white border border-slate-300 rounded-lg px-3 py-2 shadow-sm cursor-pointer hover:bg-slate-50 transition-colors">
              <Calendar size={16} className="text-slate-500 mr-2" />
              <select 
                className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer appearance-none pr-6"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option>This Month</option>
                <option>Last Month</option>
                <option>Q1 2026</option>
                <option>YTD 2026</option>
              </select>
              <ChevronDown size={14} className="text-slate-500 absolute right-3 pointer-events-none" />
            </div>

            <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>

            {/* Action Buttons */}
            <button 
              onClick={handleShare}
              className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center space-x-2"
              title="Share Report Page"
            >
              <Share2 size={18} />
              <span className="hidden sm:inline text-sm font-medium">Share</span>
            </button>
            <button 
              onClick={handleExport}
              className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center space-x-2"
              title="Export as PDF"
            >
              <Download size={18} />
              <span className="hidden sm:inline text-sm font-medium">Export</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto bg-slate-50/50 p-8">
          
          {/* Department KPI Ribbon with AI */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
            <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1 flex items-center">
                  {currentDeptObj.name} Primary Focus
                </h2>
                <div className="text-xl font-bold text-slate-800">
                  {currentDeptObj.metric}
                </div>
              </div>
              
              <div className="mt-4 sm:mt-0 flex items-center space-x-6">
                <button 
                  onClick={handleGenerateKPIPlan}
                  disabled={kpiPlan.loading}
                  className="hidden sm:flex items-center px-4 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 border border-indigo-100 hover:border-indigo-300 rounded-lg text-sm font-medium transition-all"
                >
                  {kpiPlan.loading ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Sparkles size={16} className="mr-2 text-indigo-500" />}
                  ✨ AI Action Plan
                </button>

                <div className="text-right border-l border-slate-200 pl-6">
                  <div className="text-3xl font-extrabold text-blue-600">
                    {currentDeptObj.value}
                  </div>
                  <div className={`text-sm font-medium flex items-center justify-end mt-1 ${
                    currentDeptObj.trend.startsWith('+') ? 'text-green-600' : 'text-green-600'
                  }`}>
                    {currentDeptObj.trend} vs Last Period
                  </div>
                </div>
              </div>
            </div>

            {/* AI Action Plan Render Area */}
            {kpiPlan.text && !kpiPlan.loading && (
              <div className="bg-gradient-to-r from-indigo-50/50 to-purple-50/50 border-t border-indigo-100 p-5 px-6 animate-fade-in">
                <div className="flex items-start space-x-3">
                  <Sparkles size={20} className="text-indigo-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-indigo-900 mb-2">Recommended Actions to Improve {currentDeptObj.metric}:</h4>
                    <div className="text-sm text-indigo-800 space-y-2 leading-relaxed">
                      {kpiPlan.text.split('\n').filter(line => line.trim()).map((line, i) => (
                        <p key={i} className="flex items-start">
                          <span className="mr-2 text-indigo-400">•</span>
                          {line.replace(/^[-*]\s*/, '')}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex space-x-1 border-b border-slate-200 mb-8">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeCategory === cat.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Reports Grid (Simulated PowerBI Iframes) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {visibleReports.map((report) => (
              <div key={report.id} className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden hover:shadow-md transition-shadow group">
                
                {/* Simulated PowerBI Header */}
                <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start">
                  <div className="pr-4">
                    <h3 className="font-bold text-slate-800 text-lg mb-1">{report.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{report.description}</p>
                  </div>
                  <div className="flex space-x-1">
                    <button 
                      onClick={() => handleGenerateReportInsight(report)}
                      disabled={reportInsights[report.id]?.loading}
                      className="p-2 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex-shrink-0"
                      title="Generate AI Insight for this report"
                    >
                      {reportInsights[report.id]?.loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                    </button>
                    <a 
                      href="#powerbi-workspace-link" 
                      target="_blank"
                      onClick={(e) => { e.preventDefault(); showToast("Opening in PowerBI Workspace tab..."); }}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0"
                      title="Open in PowerBI Workspace"
                    >
                      <ExternalLink size={18} />
                    </a>
                  </div>
                </div>

                {/* Simulated PowerBI Canvas */}
                <div className="p-6 h-72 w-full relative bg-white">
                  <div className="absolute bottom-2 right-4 text-[10px] font-bold text-slate-200 pointer-events-none flex items-center z-10">
                    <BarChart size={12} className="mr-1 inline" /> PowerBI Mock
                  </div>
                  <MockChart type={report.type} data={generateChartData(activeDept, timeframe, report.type)} />
                </div>

                {/* AI Insight Overlay/Footer Area */}
                {reportInsights[report.id]?.text && !reportInsights[report.id]?.loading && (
                  <div className="px-5 py-4 bg-indigo-50/80 border-t border-indigo-100">
                    <div className="flex items-start space-x-2">
                      <Sparkles size={16} className="text-indigo-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-indigo-900 font-medium leading-relaxed">
                        {reportInsights[report.id].text}
                      </p>
                    </div>
                  </div>
                )}
                
                {/* Contextual Footer Filter Tag */}
                <div className="px-5 py-3 border-t border-slate-50 bg-slate-50 text-xs font-medium text-slate-400 flex items-center justify-between mt-auto">
                  <span>Filtered by: <span className="text-slate-600">{timeframe}</span>, <span className="text-slate-600">{currentDeptObj.name} Constraints</span></span>
                  <span className="flex items-center">Last refreshed: 2 hrs ago <Activity size={12} className="ml-1" /></span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </main>
    </div>
  );
}