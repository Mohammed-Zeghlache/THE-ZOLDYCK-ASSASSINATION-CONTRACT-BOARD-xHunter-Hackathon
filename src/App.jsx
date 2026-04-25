// src/App.jsx
import React, { useState, useEffect } from 'react';
import { GameEngine } from './core/GameEngine';
import { contracts, travelTimes, cities } from './data/contracts';
import { STARTING_LOCATION, TIME_LIMIT_DAYS, STARTING_SKILLS } from './data/constants';
import { MapPin, Trophy, Sword, Eye, User, Clock, Award, TrendingUp, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const App = () => {
  const [engine, setEngine] = useState(null);
  const [optimalSequence, setOptimalSequence] = useState([]);
  const [report, setReport] = useState('');
  const [skillLog, setSkillLog] = useState('');
  const [strategyDoc, setStrategyDoc] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const runOptimization = () => {
    setIsLoading(true);
    setTimeout(() => {
      const gameEngine = new GameEngine(contracts, cities);
      const optimal = gameEngine.findOptimalPath();
      setOptimalSequence(optimal);
      
      const resultData = gameEngine.executeSelectedContracts(optimal);
      setResult(resultData);
      
      const reportText = gameEngine.generateOptimizationReport(optimal);
      const skillLogText = gameEngine.generateSkillLog();
      const strategyText = gameEngine.generateStrategyDocument();
      
      setReport(reportText);
      setSkillLog(skillLogText);
      setStrategyDoc(strategyText);
      setEngine(gameEngine);
      setIsLoading(false);
    }, 100);
  };

  const downloadFile = (content, filename) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="bg-black/50 border-b border-red-900/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">Z</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-red-500">Zoloych Contract Board</h1>
                <p className="text-xs text-gray-400">Assassination Optimization Engine</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={runOptimization}
                disabled={isLoading}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 rounded-lg font-semibold transition-all duration-200 shadow-lg shadow-red-900/20"
              >
                {isLoading ? 'OPTIMIZING...' : 'RUN OPTIMIZATION'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 text-yellow-500 mb-2">
              <Trophy size={18} />
              <span className="text-sm font-semibold">Total Gold</span>
            </div>
            <div className="text-2xl font-bold text-yellow-400">
              {result ? result.totalGold.toLocaleString() : '0'}
            </div>
          </div>
          
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 text-green-500 mb-2">
              <CheckCircle size={18} />
              <span className="text-sm font-semibold">Completed</span>
            </div>
            <div className="text-2xl font-bold text-green-400">
              {result ? result.completedCount : '0'}
            </div>
          </div>
          
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 text-red-500 mb-2">
              <XCircle size={18} />
              <span className="text-sm font-semibold">Failed</span>
            </div>
            <div className="text-2xl font-bold text-red-400">
              {result ? result.failedCount : '0'}
            </div>
          </div>
          
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 text-blue-500 mb-2">
              <Clock size={18} />
              <span className="text-sm font-semibold">Days Used</span>
            </div>
            <div className="text-2xl font-bold text-blue-400">
              {result ? `${result.finalDay}/${TIME_LIMIT_DAYS}` : '0/200'}
            </div>
          </div>
          
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 text-purple-500 mb-2">
              <Award size={18} />
              <span className="text-sm font-semibold">Reputation</span>
            </div>
            <div className="text-2xl font-bold text-purple-400">
              {result ? `${(result.finalReputation * 100).toFixed(0)}%` : '100%'}
            </div>
          </div>
        </div>

        {/* Skills Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 mb-3">
              <Sword size={18} className="text-red-500" />
              <span className="font-semibold">Combat</span>
            </div>
            <div className="text-3xl font-bold text-red-400">
              {result ? result.finalSkills.Combat : STARTING_SKILLS.Combat}
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
              <div className="bg-red-500 h-2 rounded-full" style={{ width: `${((result?.finalSkills.Combat || 1) / 10) * 100}%` }}></div>
            </div>
          </div>
          
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 mb-3">
              <Eye size={18} className="text-blue-500" />
              <span className="font-semibold">Stealth</span>
            </div>
            <div className="text-3xl font-bold text-blue-400">
              {result ? result.finalSkills.Stealth : STARTING_SKILLS.Stealth}
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${((result?.finalSkills.Stealth || 1) / 10) * 100}%` }}></div>
            </div>
          </div>
          
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={18} className="text-green-500" />
              <span className="font-semibold">Tracking</span>
            </div>
            <div className="text-3xl font-bold text-green-400">
              {result ? result.finalSkills.Tracking : STARTING_SKILLS.Tracking}
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${((result?.finalSkills.Tracking || 1) / 10) * 100}%` }}></div>
            </div>
          </div>
        </div>

        {/* Optimal Sequence Display */}
        {optimalSequence.length > 0 && (
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={18} className="text-yellow-500" />
              <h2 className="text-xl font-bold text-white">Optimal Contract Sequence</h2>
              <span className="text-sm text-gray-400 ml-auto">{optimalSequence.length} contracts</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {optimalSequence.map((contract, idx) => (
                <div key={contract.id} className="bg-gray-900 rounded-lg px-3 py-2 text-sm border border-gray-700">
                  <span className="text-yellow-500 mr-2">{idx + 1}.</span>
                  <span className="text-white">{contract.name}</span>
                  <span className="text-gray-400 text-xs ml-2">({contract.city})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Download Buttons */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => report && downloadFile(report, 'optimal_path_report.txt')}
            disabled={!report}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded-lg text-sm font-semibold transition-colors"
          >
            📄 Download Path Report
          </button>
          <button
            onClick={() => skillLog && downloadFile(skillLog, 'skill_progression_log.txt')}
            disabled={!skillLog}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded-lg text-sm font-semibold transition-colors"
          >
            📈 Download Skill Log
          </button>
          <button
            onClick={() => strategyDoc && downloadFile(strategyDoc, 'strategy_document.txt')}
            disabled={!strategyDoc}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded-lg text-lg font-semibold transition-colors"
          >
            📋 Download Strategy Document
          </button>
        </div>

        {/* Report Preview */}
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-gray-900/50 rounded-lg border border-gray-700 overflow-hidden">
            <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
              <h3 className="font-semibold text-green-400">Optimal Path Report</h3>
            </div>
            <pre className="p-4 text-xs text-gray-300 overflow-x-auto max-h-96 font-mono">
              {report || 'Click "RUN OPTIMIZATION" to generate the optimal contract path...'}
            </pre>
          </div>
          
          <div className="bg-gray-900/50 rounded-lg border border-gray-700 overflow-hidden">
            <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
              <h3 className="font-semibold text-blue-400">Skill Progression Log</h3>
            </div>
            <pre className="p-4 text-xs text-gray-300 overflow-x-auto max-h-96 font-mono">
              {skillLog || 'Skill log will appear after optimization...'}
            </pre>
          </div>
          
          <div className="bg-gray-900/50 rounded-lg border border-gray-700 overflow-hidden">
            <div className="bg-gray-800 px-4 py-2 border-b border-gray-700">
              <h3 className="font-semibold text-purple-400">Strategy Document</h3>
            </div>
            <pre className="p-4 text-xs text-gray-300 overflow-x-auto max-h-96 font-mono">
              {strategyDoc || 'Strategy documentation will appear after optimization...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;