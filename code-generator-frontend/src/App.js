import React, { useState } from 'react';
import { Code, CheckCircle, AlertCircle, Download, FileCode, Upload, Cpu } from 'lucide-react';
import './animations.css';

const CodeBLEUSystem = () => {
  const [query, setQuery] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [language, setLanguage] = useState('');
  const [loading, setLoading] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [validating, setValidating] = useState(false);
  const [referenceCode, setReferenceCode] = useState('');
  const [apiUrl] = useState('http://localhost:5000');

  const getFileExtension = (lang) => {
    const extensions = {
      python: 'py',
      cpp: 'cpp',
      java: 'java',
      javascript: 'js',
      go: 'go',
      csharp: 'cs',
      rust: 'rs',
      typescript: 'ts',
      php: 'php',
      ruby: 'rb'
    };
    return extensions[lang] || 'txt';
  };

  const generateCode = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setGeneratedCode('');
    setLanguage('');
    setValidationResult(null);

    try {
      const response = await fetch(`${apiUrl}/generate-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query })
      });

      const data = await response.json();
      
      if (data.success) {
        setGeneratedCode(data.code);
        setLanguage(data.language);
      } else {
        setGeneratedCode(`// Error: ${data.error}`);
      }
    } catch (error) {
      console.error('Error generating code:', error);
      setGeneratedCode(`// Error: Unable to connect to backend server at ${apiUrl}\n// Please ensure Flask server is running on port 5000`);
    } finally {
      setLoading(false);
    }
  };

  const validateCode = async () => {
    if (!generatedCode || !referenceCode) {
      alert('Please provide both generated code and reference code for validation');
      return;
    }

    setValidating(true);
    setValidationResult(null);

    try {
      const response = await fetch(`${apiUrl}/validate-codebleu`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reference_code: referenceCode,
          predicted_code: generatedCode,
          language: language
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setValidationResult({
          codebleu: data.codebleu,
          bleu_score: data.bleu_score,
          weighted_ngram: data.weighted_ngram,
          syntax_match: data.syntax_match,
          dataflow_match: data.dataflow_match,
          quality: data.quality,
          issues: data.issues
        });
      } else {
        setValidationResult({
          error: data.error
        });
      }
    } catch (error) {
      console.error('Error validating code:', error);
      setValidationResult({
        error: `Unable to connect to backend server. Please ensure Flask server is running on ${apiUrl}`
      });
    } finally {
      setValidating(false);
    }
  };

  const downloadCode = () => {
    if (!generatedCode) return;
    
    const ext = getFileExtension(language);
    const blob = new Blob([generatedCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `generated_code.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-emerald-950/30 via-blue-950/30 to-slate-950 p-4 md:p-8 relative overflow-hidden">
      {/* Enhanced animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-emerald-500/15 to-teal-500/15 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-blue-500/15 to-cyan-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-gradient-to-r from-purple-500/15 to-pink-500/15 rounded-full blur-3xl animate-pulse delay-2000"></div>
        
        {/* Floating particles */}
        <div className="absolute top-10 left-10 w-2 h-2 bg-emerald-400/40 rounded-full animate-bounce delay-500"></div>
        <div className="absolute top-20 right-20 w-1 h-1 bg-blue-400/60 rounded-full animate-ping delay-1000"></div>
        <div className="absolute bottom-20 left-20 w-3 h-3 bg-purple-400/30 rounded-full animate-pulse delay-1500"></div>
        <div className="absolute bottom-10 right-10 w-1 h-1 bg-cyan-400/50 rounded-full animate-bounce delay-2000"></div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)] bg-[length:50px_50px] opacity-20"></div>
      </div>
      <div className="relative z-10">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative bg-gradient-to-r from-slate-800 to-slate-900 p-3 rounded-full border border-emerald-500/30 animate-float">
                <Cpu className="w-12 h-12 text-emerald-400 animate-pulse" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-bounce shadow-lg">
                  <div className="w-full h-full bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-ping"></div>
                </div>
              </div>
            </div>
            <div className="text-left">
              <h1 className="text-6xl font-black bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 bg-clip-text text-transparent drop-shadow-2xl">
                CodeLlama Studio
              </h1>
              <div className="text-emerald-200/80 text-xl font-semibold mt-1 tracking-wide">
                Meta's CodeLlama + Real CodeBLEU Validation
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-6 text-sm flex-wrap">
            <div className="group flex items-center gap-2 text-emerald-300 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-4 py-2 rounded-full border border-emerald-500/20 hover:border-emerald-400/40 transition-all duration-300 backdrop-blur-sm">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse group-hover:animate-bounce"></div>
              <span className="font-semibold">Free & Open Source</span>
            </div>
            <div className="group flex items-center gap-2 text-blue-300 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 px-4 py-2 rounded-full border border-blue-500/20 hover:border-blue-400/40 transition-all duration-300 backdrop-blur-sm">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse group-hover:animate-bounce"></div>
              <span className="font-semibold">No API Keys Required</span>
            </div>
            <div className="group flex items-center gap-2 text-purple-300 bg-gradient-to-r from-purple-500/10 to-pink-500/10 px-4 py-2 rounded-full border border-purple-500/20 hover:border-purple-400/40 transition-all duration-300 backdrop-blur-sm">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse group-hover:animate-bounce"></div>
              <span className="font-semibold">Academic Grade</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Code Generation Panel */}
          <div className="group bg-gradient-to-br from-white/20 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border border-emerald-500/30 hover:border-emerald-400/60 transition-all duration-500 hover:shadow-emerald-500/20 hover:shadow-3xl hover:scale-[1.01] transform">
            <h2 className="text-3xl font-bold mb-6 text-white flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-xl">
                <FileCode className="w-6 h-6 text-white" />
              </div>
              <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
                Code Generator
              </span>
              <div className="flex gap-2">
                <span className="text-xs bg-gradient-to-r from-emerald-500 to-blue-500 text-white px-3 py-1 rounded-full font-semibold shadow-lg">
                  CodeLlama
                </span>
                <span className="text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full font-semibold shadow-lg">
                  Free
                </span>
              </div>
            </h2>
            
            <div className="mb-6">
              <label className="block text-sm font-semibold text-emerald-200 mb-3 flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                Describe the code you need:
              </label>
              <div className="relative">
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., Create a Python function to implement binary search on a sorted array, or write a JavaScript class for managing user authentication..."
                  className="w-full h-40 p-4 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-emerald-500/30 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 text-white placeholder-emerald-300/40 text-sm leading-relaxed shadow-inner backdrop-blur-sm transition-all duration-300 hover:border-emerald-400/50 custom-scrollbar focus-ring"
                />
                <div className="absolute bottom-3 right-3 text-xs text-emerald-400/60 font-mono">
                  {query.length} chars
                </div>
              </div>
            </div>

            <button
              onClick={generateCode}
              disabled={loading || !query.trim()}
              className="w-full bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:from-emerald-500 hover:via-blue-500 hover:to-purple-500 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-[1.02] transform disabled:hover:scale-100 btn-interactive focus-ring"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <div className="relative">
                    <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-6 h-6 border-3 border-transparent border-t-emerald-400 rounded-full animate-spin animate-reverse" style={{animationDelay: '0.1s'}}></div>
                  </div>
                  <span className="animate-pulse font-semibold">
                    <span className="inline-block animate-bounce" style={{animationDelay: '0s'}}>G</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.1s'}}>e</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.2s'}}>n</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.3s'}}>e</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.4s'}}>r</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.5s'}}>a</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.6s'}}>t</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.7s'}}>i</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.8s'}}>n</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.9s'}}>g</span>
                    <span className="ml-2">with CodeLlama...</span>
                  </span>
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2 group-hover:gap-3 transition-all duration-200">
                  <Cpu className="w-5 h-5 group-hover:animate-pulse" />
                  <span className="font-semibold">Generate Code with AI</span>
                  <div className="w-0 group-hover:w-2 h-2 bg-gradient-to-r from-emerald-400 to-blue-400 rounded-full transition-all duration-300"></div>
                </span>
              )}
            </button>

            {generatedCode && (
              <div className="mt-6 animate-in slide-in-from-bottom duration-500">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-semibold text-purple-200 flex items-center gap-2">
                    <div className="p-1 bg-purple-500/20 rounded-lg">
                      <Code className="w-4 h-4" />
                    </div>
                    Generated Code ({language.toUpperCase()})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCode);
                        // You could add a toast notification here
                      }}
                      className="flex items-center gap-2 text-sm text-purple-300 hover:text-purple-100 transition-all duration-200 bg-purple-500/10 hover:bg-purple-500/20 px-3 py-1.5 rounded-lg border border-purple-500/20 hover:border-purple-400/40"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </button>
                    <button
                      onClick={downloadCode}
                      className="flex items-center gap-2 text-sm text-purple-300 hover:text-purple-100 transition-all duration-200 bg-purple-500/10 hover:bg-purple-500/20 px-3 py-1.5 rounded-lg border border-purple-500/20 hover:border-purple-400/40"
                    >
                      <Download className="w-4 h-4" />
                      Download .{getFileExtension(language)}
                    </button>
                  </div>
                </div>
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <pre className="relative bg-gradient-to-br from-slate-950 to-slate-900 text-green-400 p-6 rounded-xl overflow-x-auto text-sm max-h-96 border border-purple-500/30 shadow-inner backdrop-blur-sm font-mono leading-relaxed custom-scrollbar">
                    {generatedCode}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Validation Panel */}
          <div className="group bg-gradient-to-br from-white/20 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border border-green-500/30 hover:border-green-400/60 transition-all duration-500 hover:shadow-green-500/20 hover:shadow-3xl hover:scale-[1.01] transform">
            <h2 className="text-3xl font-bold mb-6 text-white flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                CodeBLEU Validator
              </span>
              <div className="flex gap-2">
                <span className="text-xs bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 rounded-full font-semibold shadow-lg">
                  Real Library
                </span>
                <span className="text-xs bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-3 py-1 rounded-full font-semibold shadow-lg">
                  Academic
                </span>
              </div>
            </h2>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-green-200 mb-3 flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                Reference Code (Expected Output):
              </label>
              <div className="relative">
                <textarea
                  value={referenceCode}
                  onChange={(e) => setReferenceCode(e.target.value)}
                  placeholder="Paste your reference/expected code here for academic-grade validation using the real CodeBLEU library..."
                  className="w-full h-40 p-4 bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-green-500/30 rounded-xl focus:ring-2 focus:ring-green-400 focus:border-green-400 text-white placeholder-green-300/40 text-sm leading-relaxed shadow-inner backdrop-blur-sm transition-all duration-300 hover:border-green-400/50 custom-scrollbar focus-ring"
                />
                <div className="absolute bottom-3 right-3 text-xs text-green-400/60 font-mono">
                  {referenceCode.length} chars
                </div>
              </div>
            </div>

            <button
              onClick={validateCode}
              disabled={validating || !generatedCode || !referenceCode}
              className="w-full bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white py-4 rounded-xl font-bold text-lg hover:from-green-500 hover:via-emerald-500 hover:to-teal-500 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-[1.02] transform disabled:hover:scale-100 btn-interactive focus-ring"
            >
              {validating ? (
                <span className="flex items-center justify-center gap-3">
                  <div className="relative">
                    <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-6 h-6 border-3 border-transparent border-t-green-400 rounded-full animate-spin animate-reverse" style={{animationDelay: '0.1s'}}></div>
                  </div>
                  <span className="animate-pulse font-semibold">
                    <span className="inline-block animate-bounce" style={{animationDelay: '0s'}}>C</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.1s'}}>o</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.2s'}}>m</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.3s'}}>p</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.4s'}}>u</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.5s'}}>t</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.6s'}}>i</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.7s'}}>n</span>
                    <span className="inline-block animate-bounce" style={{animationDelay: '0.8s'}}>g</span>
                    <span className="ml-2">Real CodeBLEU...</span>
                  </span>
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2 group-hover:gap-3 transition-all duration-200">
                  <CheckCircle className="w-5 h-5 group-hover:animate-pulse" />
                  <span className="font-semibold">Validate with CodeBLEU Library</span>
                  <div className="w-0 group-hover:w-2 h-2 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full transition-all duration-300"></div>
                </span>
              )}
            </button>

            {validationResult && (
              <div className="mt-6">
                {validationResult.error ? (
                  <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 backdrop-blur">
                    <div className="flex items-center gap-2 text-red-200">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-semibold">{validationResult.error}</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/50 rounded-lg p-4 backdrop-blur">
                      <h3 className="font-semibold text-lg mb-2 text-white">Overall CodeBLEU Score</h3>
                      <div className="flex items-center gap-3">
                        <div className={`text-5xl font-bold ${getScoreColor(validationResult.codebleu)} drop-shadow-lg`}>
                          {(validationResult.codebleu * 100).toFixed(1)}%
                        </div>
                        <div className="text-lg text-green-100">
                          Quality: <span className="font-semibold text-white">{validationResult.quality}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-semibold text-white flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        Real Library Metrics:
                      </h3>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-purple-500/20">
                          <div className="text-sm text-purple-200">BLEU Score ✓</div>
                          <div className={`text-2xl font-bold ${getScoreColor(validationResult.bleu_score)}`}>
                            {(validationResult.bleu_score * 100).toFixed(1)}%
                          </div>
                          <div className="text-xs text-purple-300 mt-1">N-gram match</div>
                        </div>

                        <div className="bg-slate-800/50 p-3 rounded-lg border border-purple-500/20">
                          <div className="text-sm text-purple-200">Weighted N-gram ✓</div>
                          <div className={`text-2xl font-bold ${getScoreColor(validationResult.weighted_ngram)}`}>
                            {(validationResult.weighted_ngram * 100).toFixed(1)}%
                          </div>
                          <div className="text-xs text-purple-300 mt-1">Syntax-aware</div>
                        </div>

                        <div className="bg-slate-800/50 p-3 rounded-lg border border-purple-500/20">
                          <div className="text-sm text-purple-200">Syntax Match ✓</div>
                          <div className={`text-2xl font-bold ${getScoreColor(validationResult.syntax_match)}`}>
                            {(validationResult.syntax_match * 100).toFixed(1)}%
                          </div>
                          <div className="text-xs text-purple-300 mt-1">AST similarity</div>
                        </div>

                        <div className="bg-slate-800/50 p-3 rounded-lg border border-purple-500/20">
                          <div className="text-sm text-purple-200">Dataflow Match ✓</div>
                          <div className={`text-2xl font-bold ${getScoreColor(validationResult.dataflow_match)}`}>
                            {(validationResult.dataflow_match * 100).toFixed(1)}%
                          </div>
                          <div className="text-xs text-purple-300 mt-1">Logic flow</div>
                        </div>
                      </div>
                    </div>

                    {validationResult.issues && (
                      <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-4 backdrop-blur">
                        <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-yellow-400" />
                          Analysis:
                        </h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-yellow-100">
                          {validationResult.issues.map((issue, idx) => (
                            <li key={idx}>{issue}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 group bg-gradient-to-br from-white/20 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 border border-emerald-500/20 hover:border-emerald-400/40 transition-all duration-500 hover:shadow-emerald-500/10 hover:shadow-3xl">
          <h3 className="text-3xl font-bold mb-6 text-white flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-xl">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              System Architecture
            </span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="group bg-gradient-to-br from-slate-800/70 via-slate-800/50 to-slate-900/70 p-6 rounded-2xl border border-emerald-500/20 hover:border-emerald-400/50 transition-all duration-300 backdrop-blur-lg hover:shadow-xl hover:shadow-emerald-500/10 hover:scale-105 transform">
              <h4 className="font-bold text-emerald-300 mb-4 flex items-center gap-2 text-base">
                <div className="p-1 bg-emerald-500/20 rounded-lg">
                  <Code className="w-4 h-4" />
                </div>
                Backend (Flask)
              </h4>
              <ul className="space-y-3 text-emerald-100">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                  Real <code className="bg-emerald-900/50 px-2 py-0.5 rounded font-mono text-xs">codebleu</code> library
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                  <strong>CodeLlama</strong> via HuggingFace
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                  Multi-language support
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                  REST API endpoints
                </li>
              </ul>
            </div>
            <div className="group bg-gradient-to-br from-slate-800/70 via-slate-800/50 to-slate-900/70 p-6 rounded-2xl border border-green-500/20 hover:border-green-400/50 transition-all duration-300 backdrop-blur-lg hover:shadow-xl hover:shadow-green-500/10 hover:scale-105 transform">
              <h4 className="font-bold text-green-300 mb-4 flex items-center gap-2 text-base">
                <div className="p-1 bg-green-500/20 rounded-lg">
                  <CheckCircle className="w-4 h-4" />
                </div>
                CodeBLEU Components
              </h4>
              <ul className="space-y-3 text-green-100">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <strong>BLEU:</strong> N-gram precision
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <strong>Weighted N-gram:</strong> Syntax
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <strong>Syntax Match:</strong> AST
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                  <strong>Dataflow:</strong> Logic flow
                </li>
              </ul>
            </div>
            <div className="group bg-gradient-to-br from-slate-800/70 via-slate-800/50 to-slate-900/70 p-6 rounded-2xl border border-purple-500/20 hover:border-purple-400/50 transition-all duration-300 backdrop-blur-lg hover:shadow-xl hover:shadow-purple-500/10 hover:scale-105 transform">
              <h4 className="font-bold text-purple-300 mb-4 flex items-center gap-2 text-base">
                <div className="p-1 bg-purple-500/20 rounded-lg">
                  <FileCode className="w-4 h-4" />
                </div>
                Supported Languages
              </h4>
              <ul className="space-y-3 text-purple-100">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  Python, Java, C++, C
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  JavaScript, TypeScript
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  Go, Rust, C#, PHP
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  Ruby, Scala, Swift
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default CodeBLEUSystem;