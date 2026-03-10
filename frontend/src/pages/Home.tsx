import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Sparkles, Video, BarChart3, ArrowRight, AlertCircle } from 'lucide-react';
import { uploadResume } from '../services/api';
import { useInterview } from '../context/InterviewContext';

const Home = () => {
  const navigate = useNavigate();
  const { setInterviewData } = useInterview();
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [numQuestions, setNumQuestions] = useState(5);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.name.endsWith('.pdf') || droppedFile.name.endsWith('.docx'))) {
      setFile(droppedFile);
      setError(null);
    } else {
      setError('Please upload a PDF or DOCX file');
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await uploadResume(file, numQuestions);
      
      setInterviewData({
        sessionId: response.session_id,
        candidateName: response.candidate_name,
        parsedData: response.parsed_data,
        questions: response.questions,
        totalQuestions: response.total_questions,
      });

      navigate(`/interview/${response.session_id}`);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload resume. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-16">
        <div className="inline-block bg-primary-100 text-primary-700 rounded-full px-4 py-1 text-sm font-semibold mb-4">
          Powered by AI
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
          Ace Your Next Interview
        </h1>
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
          Practice with AI-generated questions tailored to your resume and get instant feedback on your performance.
        </p>
      </div>

      {/* How it works */}
      <div className="max-w-5xl mx-auto mb-16">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">How It Works in 3 Simple Steps</h2>
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div className="step-card">
            <div className="step-icon bg-blue-100 text-blue-600">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">1. Upload Resume</h3>
            <p className="text-sm text-gray-600">Our AI extracts skills and experience to generate relevant questions.</p>
          </div>
          <div className="step-card">
            <div className="step-icon bg-purple-100 text-purple-600">
              <Video className="w-8 h-8" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">2. Take Interview</h3>
            <p className="text-sm text-gray-600">Answer questions in a simulated video interview environment.</p>
          </div>
          <div className="step-card">
            <div className="step-icon bg-green-100 text-green-600">
              <BarChart3 className="w-8 h-8" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">3. Get Report</h3>
            <p className="text-sm text-gray-600">Receive a detailed analysis of your answers and speech confidence.</p>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="max-w-2xl mx-auto">
        <div className="card shadow-2xl">
          <div className="text-center mb-6">
            <Sparkles className="w-10 h-10 text-primary-600 mx-auto mb-3" />
            <h2 className="text-2xl font-bold text-gray-900">
              Start Your Mock Interview
            </h2>
          </div>

          {/* Drag and Drop Zone */}
          <div
            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
              isDragging
                ? 'border-primary-500 bg-primary-50 scale-105'
                : file
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 hover:border-primary-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center">
              <Upload
                className={`w-12 h-12 mx-auto mb-4 transition-transform duration-300 ${
                  isDragging ? 'animate-bounce' : ''
                } ${
                  file ? 'text-green-500' : 'text-gray-400'
                }`}
              />
              {file ? (
                <div>
                  <p className="text-lg font-medium text-green-700">{file.name}</p>
                  <p className="text-sm text-gray-500 mt-1">File selected. Click to change.</p>
                </div>
              ) : (
                <div>
                  <p className="text-lg font-medium text-gray-700">
                    Drag & drop your resume
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    or click to browse (PDF, DOCX)
                  </p>
                </div>
              )}
            </label>
          </div>

          {/* Number of Questions */}
          <div className="mt-6">
            <label htmlFor="num-questions" className="block text-sm font-medium text-gray-700 mb-2">
              Number of Interview Questions
            </label>
            <select
              id="num-questions"
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="input-field"
            >
              <option value={3}>3 Questions (Quick Warm-up)</option>
              <option value={5}>5 Questions (Standard Screening)</option>
              <option value={7}>7 Questions (Thorough Interview)</option>
              <option value={10}>10 Questions (Comprehensive Practice)</option>
            </select>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={handleUpload}
            disabled={!file || isLoading}
            className={`w-full mt-8 py-3 px-6 rounded-lg font-semibold text-white flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 ${
              !file || isLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-700 shadow-lg hover:shadow-primary-400/50'
            }`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Analyzing Resume...
              </span>
            ) : (
              <>
                Start Interview <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
