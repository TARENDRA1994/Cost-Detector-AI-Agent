import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, Loader2, Play, Download } from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker';

export default function Dashboard() {
  const { token } = useAuth();
  const [selectedRegion, setSelectedRegion] = useState('us-east-1');
  const [errorMsg, setErrorMsg] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!selectedRegion) return;
    setAnalyzing(true);
    setReport(null);
    setErrorMsg('');

    try {
      const res = await fetch('http://127.0.0.1:8000/api/analyze', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ region: selectedRegion })
      });
      const data = await res.json();
      if (data.status === 'success') {
        setReport(data.report);
      } else {
        setErrorMsg(data.detail || data.message || 'Analysis failed.');
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || 'Network error occurred during analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDownload = () => {
    if (!report) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "aws_cost_report.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-white mb-4 flex items-center">
          <Search className="mr-3 text-indigo-500 w-8 h-8" />
          Cloud Infrastructure Scanner
        </h1>
        <p className="text-gray-400 text-lg">Select an AWS Region to automatically analyze your entire account for cost inefficiencies and idle resources.</p>
      </div>

      <div className="bg-gray-900 border border-gray-800 p-8 rounded-2xl shadow-xl mb-8">
        {errorMsg ? (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-lg flex items-center">
            <span className="font-bold mr-2">Error:</span> {errorMsg}
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-gray-400 mb-2">Target AWS Region</label>
              <select 
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                disabled={analyzing}
              >
                <option value="us-east-1">us-east-1 (N. Virginia)</option>
                <option value="us-east-2">us-east-2 (Ohio)</option>
                <option value="us-west-1">us-west-1 (N. California)</option>
                <option value="us-west-2">us-west-2 (Oregon)</option>
                <option value="eu-west-1">eu-west-1 (Ireland)</option>
                <option value="ap-southeast-1">ap-southeast-1 (Singapore)</option>
                <option value="ap-south-1">ap-south-1 (Mumbai)</option>
              </select>
            </div>
            <button 
              onClick={handleAnalyze}
              disabled={!selectedRegion || analyzing}
              className="w-full md:w-auto flex items-center justify-center px-8 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium rounded-lg transition-colors shadow-lg shadow-indigo-600/20"
            >
              {analyzing ? (
                <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Scanning...</>
              ) : (
                <><Play className="w-5 h-5 mr-2" /> Scan Entire Account</>
              )}
            </button>
          </div>
        )}
      </div>

      {analyzing && <ProgressTracker />}

      {report && (
        <div className="mt-12 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 p-8 border-b border-gray-800 flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Analysis Results</h2>
              <p className="text-gray-300">{report.summary}</p>
              <div className="mt-4 inline-block bg-green-500/20 border border-green-500/50 text-green-400 px-4 py-2 rounded-lg font-medium">
                Estimated Monthly Savings: {report.estimated_savings}
              </div>
            </div>
            <button
              onClick={handleDownload}
              className="flex flex-shrink-0 items-center px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium rounded-lg border border-gray-600 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Download JSON
            </button>
          </div>
          <div className="p-8">
            <h3 className="text-xl font-bold text-white mb-6">Identified Issues</h3>
            <div className="space-y-6">
              {report.issues.map((issue: any, idx: number) => (
                <div key={idx} className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                  <div className="flex flex-wrap justify-between items-start mb-4 gap-2">
                    <h4 className="text-lg font-semibold text-white">{issue.title}</h4>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-700 text-gray-300 border border-gray-600">
                        {issue.confidence} Confidence
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        issue.severity?.toUpperCase() === 'HIGH' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 
                        issue.severity?.toUpperCase() === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 
                        'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}>
                        {issue.severity} RISK
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h5 className="text-sm font-semibold text-gray-300 mb-1">Resource</h5>
                      <p className="text-gray-400 text-sm bg-gray-900/50 p-2 rounded border border-gray-700 break-all">{issue.resource || 'N/A'}</p>
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-gray-300 mb-1">Requires Human Approval?</h5>
                      <p className="text-gray-400 text-sm bg-gray-900/50 p-2 rounded border border-gray-700">{issue.human_approval ? 'Yes, manual review required' : 'No, safe to automate'}</p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-4">
                    <div>
                      <h5 className="text-sm font-semibold text-indigo-300 mb-1">Problem & Impact</h5>
                      <p className="text-gray-400 text-sm">{issue.problem}</p>
                      <p className="text-gray-400 text-sm mt-2 border-l-2 border-indigo-500/30 pl-3">{issue.reason}</p>
                    </div>
                    
                    <div>
                      <h5 className="text-sm font-semibold text-green-400 mb-1">Recommended Action</h5>
                      <p className="text-gray-400 text-sm">{issue.action}</p>
                    </div>

                    <div>
                      <h5 className="text-sm font-semibold text-yellow-400 mb-1">Verification Steps</h5>
                      <p className="text-gray-400 text-sm">{issue.verification}</p>
                    </div>
                  </div>

                  {issue.fix_command && issue.fix_command !== 'None' && issue.fix_command !== '' && (
                    <div className="bg-gray-950 p-4 rounded-lg font-mono text-sm text-green-400 border border-gray-800 overflow-x-auto mt-4">
                      $ {issue.fix_command}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
