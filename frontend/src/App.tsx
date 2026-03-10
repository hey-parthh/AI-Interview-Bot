import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import Home from './pages/Home';
import Interview from './pages/Interview';
import Report from './pages/Report';
import { InterviewContext, InterviewData } from './context/InterviewContext';

function App() {
  const [interviewData, setInterviewData] = useState<InterviewData | null>(null);

  return (
    <InterviewContext.Provider value={{ interviewData, setInterviewData }}>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/interview/:sessionId" element={<Interview />} />
            <Route path="/report/:sessionId" element={<Report />} />
          </Routes>
        </div>
      </Router>
    </InterviewContext.Provider>
  );
}

export default App;
