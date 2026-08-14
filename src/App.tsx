import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import HireFlowBackground from "./components/ui/HireFlowBackground";

// Public pages
import LandingPage from "./pages/public/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

// Candidate pages
import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import Applications from "./pages/candidate/Applications";
import FindJobs from "./pages/candidate/FindJobs";
import SavedJobs from "./pages/candidate/SavedJobs";
import Interviews from "./pages/candidate/Interviews";
import Profile from "./pages/candidate/Profile";
import Settings from "./pages/candidate/Settings";
import OfferLetter from "./pages/candidate/OfferLetter";

// Recruiter pages
import RecruiterDashboard from "./pages/recruiter/RecruiterDashboard";
import CreateJob from "./pages/recruiter/CreateJob";
import Candidates from "./pages/recruiter/Candidates";
import SendOffer from "./pages/recruiter/SendOffer";

function App() {
  return (
    <BrowserRouter>
      {/* Global animated HireFlow background */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <HireFlowBackground />
      </div>

      {/* Application */}
      <div className="relative z-10 min-h-screen">
        <Routes>
          {/* =====================================================
              PUBLIC
          ===================================================== */}

          <Route path="/" element={<LandingPage />} />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />

          {/* =====================================================
              CANDIDATE
          ===================================================== */}

          <Route
            path="/candidate"
            element={<CandidateDashboard />}
          />

          <Route
            path="/candidate/jobs"
            element={<FindJobs />}
          />

          <Route
            path="/candidate/applications"
            element={<Applications />}
          />

          <Route
            path="/candidate/saved-jobs"
            element={<SavedJobs />}
          />

          <Route
            path="/candidate/interviews"
            element={<Interviews />}
          />

          <Route
            path="/candidate/profile"
            element={<Profile />}
          />

          <Route
            path="/candidate/settings"
            element={<Settings />}
          />

          {/* Candidate Offer Letter */}
          <Route
            path="/candidate/offer-letter"
            element={<OfferLetter />}
          />

          {/* =====================================================
              RECRUITER
          ===================================================== */}

          <Route
            path="/recruiter"
            element={<RecruiterDashboard />}
          />

          {/* Create Job */}
          <Route
            path="/recruiter/create-job"
            element={<CreateJob />}
          />

          {/* Candidates */}
          <Route
            path="/recruiter/candidates"
            element={<Candidates />}
          />

          {/* Send Offer */}
          <Route
            path="/recruiter/send-offer"
            element={<SendOffer />}
          />

          {/* =====================================================
              FALLBACK
          ===================================================== */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
