import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileText,
  Award,
  TrendingUp,
  MessageCircle,
  Target,
  AlertCircle,
  CheckCircle,
  XCircle,
  Download,
  Home,
} from 'lucide-react';
import { generateAnalysis, getReport } from '../services/api';

interface ReportData {
  generated_at: string;
  candidate_info: {
    name: string;
    email: string;
    skills: string[];
  };
  interview_summary: {
    total_questions: number;
    questions_answered: number;
  };
  scores: {
    overall_score: number;
    relevance_score: number;
    clarity_score: number;
    depth_score: number;
    confidence_score: number;
    confidence_category: string;
  };
  detailed_analysis: Array<{
    question_id: number;
    relevance_score: number;
    clarity_score: number;
    depth_score: number;
    confidence_score: number;
    speech_confidence?: number;
    answer_quality?: number;
    strengths: string[];
    areas_for_improvement: string[];
    feedback: string;
  }>;
  strengths: string[];
  areas_for_improvement: string[];
  recommendation: {
    verdict: string;
    summary: string;
    score: number;
  };
  confidence_analysis: {
    overall_confidence: number;
    speech_confidence?: number;
    answer_quality?: number;
    category: string;
    interpretation: string;
    per_question_confidence: number[];
  };
}

const Report = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!sessionId) return;

      try {
        // Try to get existing report first
        let response;
        try {
          response = await getReport(sessionId);
        } catch {
          // If not found, generate it
          response = await generateAnalysis(sessionId);
        }
        setReport(response.report);
      } catch (err) {
        console.error('Error fetching report:', err);
        setError('Failed to generate report. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [sessionId]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-blue-100';
    if (score >= 40) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const getVerdictIcon = (verdict: string) => {
    if (verdict.includes('Strong')) return <CheckCircle className="w-8 h-8 text-green-500" />;
    if (verdict.includes('Good')) return <CheckCircle className="w-8 h-8 text-blue-500" />;
    if (verdict.includes('Potential')) return <AlertCircle className="w-8 h-8 text-yellow-500" />;
    return <XCircle className="w-8 h-8 text-red-500" />;
  };

  const downloadReport = () => {
    if (!report) return;
    
    const reportText = `
AI INTERVIEW ANALYSIS REPORT
============================
Generated: ${new Date(report.generated_at).toLocaleString()}

CANDIDATE INFORMATION
---------------------
Name: ${report.candidate_info.name}
Email: ${report.candidate_info.email}
Skills: ${report.candidate_info.skills.join(', ')}

INTERVIEW SUMMARY
-----------------
Total Questions: ${report.interview_summary.total_questions}
Questions Answered: ${report.interview_summary.questions_answered}

PERFORMANCE SCORES
------------------
Overall Score: ${report.scores.overall_score}%
Relevance Score: ${report.scores.relevance_score}%
Clarity Score: ${report.scores.clarity_score}%
Depth Score: ${report.scores.depth_score}%
Speech Confidence Score: ${report.scores.confidence_score}% (${report.scores.confidence_category})

STRENGTHS
---------
${report.strengths.map(s => `• ${s}`).join('\n')}

AREAS FOR IMPROVEMENT
---------------------
${report.areas_for_improvement.map(a => `• ${a}`).join('\n')}

RECOMMENDATION
--------------
Verdict: ${report.recommendation.verdict}
${report.recommendation.summary}

SPEECH CONFIDENCE ANALYSIS
--------------------------
${report.confidence_analysis.interpretation}

Note: Confidence was calculated based on speech patterns including:
- Voice volume and clarity
- Speech pace and rhythm
- Pauses and hesitations
    `.trim();

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-report-${sessionId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating your analysis report...</p>
          <p className="text-sm text-gray-500 mt-2">This may take a moment</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error || 'Report not available'}</p>
          <button onClick={() => navigate('/')} className="btn-primary">
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Interview Analysis Report
            </h1>
            <p className="text-gray-600">
              Generated on {new Date(report.generated_at).toLocaleDateString()}
            </p>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <button onClick={downloadReport} className="btn-secondary flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download
            </button>
            <button onClick={() => navigate('/')} className="btn-primary flex items-center gap-2">
              <Home className="w-4 h-4" />
              New Interview
            </button>
          </div>
        </div>

        {/* Recommendation Card */}
        <div className={`card mb-6 border-2 ${
          report.recommendation.verdict.includes('Strong') ? 'border-green-300 bg-green-50' :
          report.recommendation.verdict.includes('Good') ? 'border-blue-300 bg-blue-50' :
          report.recommendation.verdict.includes('Potential') ? 'border-yellow-300 bg-yellow-50' :
          'border-red-300 bg-red-50'
        }`}>
          <div className="flex items-start gap-4">
            {getVerdictIcon(report.recommendation.verdict)}
            <div>
              <h2 className="text-xl font-bold text-gray-900">{report.recommendation.verdict}</h2>
              <p className="text-gray-700 mt-1">{report.recommendation.summary}</p>
              <p className="text-2xl font-bold mt-2 text-gray-900">
                Overall Score: {report.recommendation.score}%
              </p>
            </div>
          </div>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="card text-center">
            <Award className={`w-8 h-8 mx-auto mb-2 ${getScoreColor(report.scores.overall_score)}`} />
            <p className="text-sm text-gray-600 mb-1">Overall</p>
            <p className={`text-2xl font-bold ${getScoreColor(report.scores.overall_score)}`}>
              {report.scores.overall_score}%
            </p>
          </div>
          <div className="card text-center">
            <Target className={`w-8 h-8 mx-auto mb-2 ${getScoreColor(report.scores.relevance_score)}`} />
            <p className="text-sm text-gray-600 mb-1">Relevance</p>
            <p className={`text-2xl font-bold ${getScoreColor(report.scores.relevance_score)}`}>
              {report.scores.relevance_score}%
            </p>
          </div>
          <div className="card text-center">
            <MessageCircle className={`w-8 h-8 mx-auto mb-2 ${getScoreColor(report.scores.clarity_score)}`} />
            <p className="text-sm text-gray-600 mb-1">Clarity</p>
            <p className={`text-2xl font-bold ${getScoreColor(report.scores.clarity_score)}`}>
              {report.scores.clarity_score}%
            </p>
          </div>
          <div className="card text-center">
            <FileText className={`w-8 h-8 mx-auto mb-2 ${getScoreColor(report.scores.depth_score)}`} />
            <p className="text-sm text-gray-600 mb-1">Depth</p>
            <p className={`text-2xl font-bold ${getScoreColor(report.scores.depth_score)}`}>
              {report.scores.depth_score}%
            </p>
          </div>
          <div className="card text-center">
            <TrendingUp className={`w-8 h-8 mx-auto mb-2 ${getScoreColor(report.scores.confidence_score)}`} />
            <p className="text-sm text-gray-600 mb-1">Confidence</p>
            <p className={`text-2xl font-bold ${getScoreColor(report.scores.confidence_score)}`}>
              {report.scores.confidence_score}%
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Strengths
            </h3>
            <ul className="space-y-2">
              {report.strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-gray-700">{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Areas for Improvement */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              Areas for Improvement
            </h3>
            <ul className="space-y-2">
              {report.areas_for_improvement.map((area, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-gray-700">{area}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Speech Confidence Analysis */}
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            🎤 Speech Confidence Analysis
          </h3>
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className={`text-center p-6 rounded-xl ${getScoreBgColor(report.confidence_analysis.overall_confidence)}`}>
              <p className={`text-4xl font-bold ${getScoreColor(report.confidence_analysis.overall_confidence)}`}>
                {report.confidence_analysis.overall_confidence}%
              </p>
              <p className="text-sm font-medium text-gray-700 mt-1">
                {report.confidence_analysis.category}
              </p>
            </div>
            <div className="flex-1">
              <p className="text-gray-700 leading-relaxed mb-4">
                {report.confidence_analysis.interpretation}
              </p>
              {/* Confidence Breakdown */}
              {report.confidence_analysis.speech_confidence !== undefined && (
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-1">Speech Delivery</p>
                    <p className={`text-xl font-bold ${getScoreColor(report.confidence_analysis.speech_confidence)}`}>
                      {report.confidence_analysis.speech_confidence}%
                    </p>
                    <p className="text-xs text-gray-400">Volume, pace, pauses</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500 mb-1">Answer Quality</p>
                    <p className={`text-xl font-bold ${getScoreColor(report.confidence_analysis.answer_quality || 0)}`}>
                      {report.confidence_analysis.answer_quality}%
                    </p>
                    <p className="text-xs text-gray-400">Relevance, clarity, depth</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Per-question confidence chart */}
          {report.confidence_analysis.per_question_confidence.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-600 mb-3">Confidence per Question</h4>
              <div className="flex items-end gap-2 h-32">
                {report.confidence_analysis.per_question_confidence.map((score, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div
                      className={`w-full rounded-t transition-all duration-300 ${
                        score >= 60 ? 'bg-green-500' : score >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ height: `${score}%` }}
                    />
                    <span className="text-xs text-gray-500 mt-1">Q{index + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Detailed Analysis */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Detailed Question Analysis
          </h3>
          <div className="space-y-4">
            {report.detailed_analysis.map((analysis, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">Question {analysis.question_id}</h4>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBgColor(analysis.relevance_score)} ${getScoreColor(analysis.relevance_score)}`}>
                    Avg: {Math.round((analysis.relevance_score + analysis.clarity_score + analysis.depth_score) / 3)}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Relevance</p>
                    <p className={`font-semibold ${getScoreColor(analysis.relevance_score)}`}>{analysis.relevance_score}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Clarity</p>
                    <p className={`font-semibold ${getScoreColor(analysis.clarity_score)}`}>{analysis.clarity_score}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Depth</p>
                    <p className={`font-semibold ${getScoreColor(analysis.depth_score)}`}>{analysis.depth_score}%</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{analysis.feedback}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Candidate Info */}
        <div className="card mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Candidate Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-medium text-gray-900">{report.candidate_info.name || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-medium text-gray-900">{report.candidate_info.email || 'N/A'}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-500">Skills</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {report.candidate_info.skills.map((skill, index) => (
                  <span key={index} className="px-2 py-1 bg-primary-100 text-primary-700 rounded text-sm">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Report;
