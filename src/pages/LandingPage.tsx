import { Link } from "react-router-dom";

function LandingPage() {
  return (
    <div className="landing-page">
      {/* =====================================================
          GLOBAL ANIMATED BACKGROUND
      ===================================================== */}

      <div className="background-effects">
        <div className="glow glow-blue" />
        <div className="glow glow-purple" />
        <div className="glow glow-cyan" />
        <div className="grid-background" />
      </div>

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="landing-navbar">
        <div className="navbar-container">
          <Link to="/" className="brand">
            <div className="brand-icon">
              <span>✦</span>
            </div>

            <div>
              <div className="brand-name">
                HireFlow <span>AI</span>
              </div>

              <div className="brand-subtitle">
                INTELLIGENT RECRUITMENT
              </div>
            </div>
          </Link>

          <nav className="nav-links">
            <a href="#features">Features</a>
            <a href="#platform">Platform</a>
            <a href="#how-it-works">How It Works</a>

            <Link to="/login" className="nav-login">
              Login
            </Link>

            <Link to="/register" className="nav-button">
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* =====================================================
          HERO
      ===================================================== */}

      <main>
        <section className="hero-section">
          <div className="hero-container">

            {/* LEFT SIDE */}

            <div className="hero-content">

              <div className="hero-badge">
                <span className="badge-dot" />
                AI-POWERED RECRUITMENT PLATFORM
              </div>

              <h1>
                Hire Smarter.
                <br />

                <span className="gradient-text">
                  Build Better Teams.
                </span>
              </h1>

              <p className="hero-description">
                HireFlow AI helps recruiters discover exceptional
                candidates, automate recruitment workflows, schedule
                interviews, and make smarter hiring decisions with
                artificial intelligence.
              </p>

              <div className="hero-buttons">
                <Link to="/register" className="primary-button">
                  <span>Get Started</span>
                  <span className="button-arrow">→</span>
                </Link>

                <a href="#features" className="secondary-button">
                  Explore Platform
                </a>
              </div>

              {/* TRUST */}

              <div className="hero-trust">
                <div className="trust-item">
                  <span className="trust-icon">✓</span>
                  AI-Powered
                </div>

                <div className="trust-item">
                  <span className="trust-icon">✓</span>
                  Smart Matching
                </div>

                <div className="trust-item">
                  <span className="trust-icon">✓</span>
                  Faster Hiring
                </div>
              </div>
            </div>

            {/* =================================================
                3D AI ORB
            ================================================= */}

            <div className="orb-area">

              <div className="orb-glow" />

              <div className="orb-orbit orbit-one">
                <div className="orbit-dot dot-one" />
              </div>

              <div className="orb-orbit orbit-two">
                <div className="orbit-dot dot-two" />
              </div>

              <div className="orb-orbit orbit-three">
                <div className="orbit-dot dot-three" />
              </div>

              <div className="ai-orb">

                <div className="orb-inner-glow" />

                <div className="orb-core">
                  <div className="core-symbol">
                    ✦
                  </div>
                </div>

                <div className="orb-ring ring-one" />
                <div className="orb-ring ring-two" />
                <div className="orb-ring ring-three" />

              </div>

              {/* FLOATING AI LABEL */}

              <div className="floating-card ai-card">
                <div className="floating-icon">✦</div>

                <div>
                  <div className="floating-title">
                    AI Matching
                  </div>

                  <div className="floating-value">
                    94.8%
                  </div>
                </div>
              </div>

              {/* FLOATING CANDIDATES */}

              <div className="floating-card candidates-card">
                <div className="mini-icon">👥</div>

                <div>
                  <div className="floating-title">
                    Candidates
                  </div>

                  <div className="floating-value">
                    2,847+
                  </div>
                </div>
              </div>

              {/* FLOATING INTERVIEWS */}

              <div className="floating-card interview-card">
                <div className="mini-icon">◈</div>

                <div>
                  <div className="floating-title">
                    Interviews
                  </div>

                  <div className="floating-value">
                    128
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* =====================================================
            FLOATING STATISTICS
        ===================================================== */}

        <section className="statistics-section">
          <div className="statistics-container">

            <div className="stat-card">
              <div className="stat-icon blue">◈</div>

              <div>
                <div className="stat-number">10K+</div>
                <div className="stat-label">
                  Candidates Analyzed
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple">✦</div>

              <div>
                <div className="stat-number">94%</div>
                <div className="stat-label">
                  AI Match Accuracy
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon cyan">⚡</div>

              <div>
                <div className="stat-number">3.2x</div>
                <div className="stat-label">
                  Faster Hiring
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon pink">✓</div>

              <div>
                <div className="stat-number">98%</div>
                <div className="stat-label">
                  Recruiter Satisfaction
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* =====================================================
            FEATURES
        ===================================================== */}

        <section id="features" className="features-section">

          <div className="section-heading">

            <div className="section-badge">
              POWERFUL FEATURES
            </div>

            <h2>
              Everything you need to
              <span className="gradient-text">
                {" "}hire better.
              </span>
            </h2>

            <p>
              One intelligent platform for your entire recruitment
              workflow.
            </p>

          </div>

          <div className="features-grid">

            <div className="glass-card feature-card">
              <div className="feature-icon blue-icon">
                ✦
              </div>

              <h3>AI Candidate Matching</h3>

              <p>
                Automatically match candidates to jobs using
                intelligent AI-powered analysis.
              </p>

              <div className="feature-line blue-line" />
            </div>

            <div className="glass-card feature-card">
              <div className="feature-icon purple-icon">
                ◈
              </div>

              <h3>Smart Resume Analysis</h3>

              <p>
                Extract skills, experience, education, and candidate
                strengths from resumes instantly.
              </p>

              <div className="feature-line purple-line" />
            </div>

            <div className="glass-card feature-card">
              <div className="feature-icon cyan-icon">
                ⚡
              </div>

              <h3>Interview Management</h3>

              <p>
                Schedule interviews and manage your recruitment
                pipeline from one workspace.
              </p>

              <div className="feature-line cyan-line" />
            </div>

            <div className="glass-card feature-card">
              <div className="feature-icon pink-icon">
                ✓
              </div>

              <h3>Offer Management</h3>

              <p>
                Send digital offer letters and let candidates accept
                or decline offers online.
              </p>

              <div className="feature-line pink-line" />
            </div>

            <div className="glass-card feature-card">
              <div className="feature-icon green-icon">
                👥
              </div>

              <h3>Candidate Pipeline</h3>

              <p>
                Track candidates through applications, interviews,
                selections, and hiring.
              </p>

              <div className="feature-line green-line" />
            </div>

            <div className="glass-card feature-card">
              <div className="feature-icon orange-icon">
                📊
              </div>

              <h3>Recruitment Analytics</h3>

              <p>
                Monitor jobs, applications, interviews, and hiring
                performance with useful insights.
              </p>

              <div className="feature-line orange-line" />
            </div>

          </div>
        </section>

        {/* =====================================================
            CANDIDATE + RECRUITER
        ===================================================== */}

        <section id="platform" className="platform-section">

          <div className="section-heading">

            <div className="section-badge">
              ONE PLATFORM
            </div>

            <h2>
              Built for
              <span className="gradient-text">
                {" "}everyone.
              </span>
            </h2>

          </div>

          <div className="role-grid">

            {/* RECRUITER */}

            <div className="role-card recruiter-card">

              <div className="role-glow" />

              <div className="role-content">

                <div className="role-icon">
                  💼
                </div>

                <div className="role-badge">
                  FOR RECRUITERS
                </div>

                <h3>
                  Hire exceptional talent.
                </h3>

                <p>
                  Create jobs, discover candidates, analyze resumes,
                  schedule interviews, and send offers from one
                  intelligent recruitment workspace.
                </p>

                <ul>
                  <li>✓ Create & manage jobs</li>
                  <li>✓ AI candidate matching</li>
                  <li>✓ Resume analysis</li>
                  <li>✓ Interview scheduling</li>
                  <li>✓ Digital offer letters</li>
                </ul>

                <Link
                  to="/register"
                  className="role-button"
                >
                  Start Recruiting →
                </Link>

              </div>
            </div>

            {/* CANDIDATE */}

            <div className="role-card candidate-card">

              <div className="role-glow" />

              <div className="role-content">

                <div className="role-icon">
                  🚀
                </div>

                <div className="role-badge">
                  FOR CANDIDATES
                </div>

                <h3>
                  Find your next opportunity.
                </h3>

                <p>
                  Discover jobs, apply to opportunities, track your
                  applications, manage interviews, and receive offer
                  letters in one place.
                </p>

                <ul>
                  <li>✓ Discover jobs</li>
                  <li>✓ Apply instantly</li>
                  <li>✓ Track applications</li>
                  <li>✓ Manage interviews</li>
                  <li>✓ Receive offers</li>
                </ul>

                <Link
                  to="/register"
                  className="role-button candidate-button"
                >
                  Find Your Job →
                </Link>

              </div>
            </div>

          </div>
        </section>

        {/* =====================================================
            HOW IT WORKS
        ===================================================== */}

        <section
          id="how-it-works"
          className="how-section"
        >

          <div className="section-heading">

            <div className="section-badge">
              SIMPLE WORKFLOW
            </div>

            <h2>
              Recruitment,
              <span className="gradient-text">
                {" "}simplified.
              </span>
            </h2>

          </div>

          <div className="steps-grid">

            <div className="step">
              <div className="step-number">
                01
              </div>

              <div className="step-line" />

              <h3>Create</h3>

              <p>
                Recruiters create job opportunities and define
                their requirements.
              </p>
            </div>

            <div className="step">
              <div className="step-number">
                02
              </div>

              <div className="step-line" />

              <h3>Discover</h3>

              <p>
                AI analyzes candidates and identifies the strongest
                matches.
              </p>
            </div>

            <div className="step">
              <div className="step-number">
                03
              </div>

              <div className="step-line" />

              <h3>Interview</h3>

              <p>
                Schedule interviews and manage the candidate
                pipeline.
              </p>
            </div>

            <div className="step">
              <div className="step-number">
                04
              </div>

              <div className="step-line" />

              <h3>Hire</h3>

              <p>
                Send an offer and welcome your next great team
                member.
              </p>
            </div>

          </div>
        </section>

        {/* =====================================================
            FINAL CTA
        ===================================================== */}

        <section className="final-cta">

          <div className="cta-glow" />

          <div className="cta-content">

            <div className="section-badge">
              THE FUTURE OF RECRUITMENT
            </div>

            <h2>
              Ready to hire
              <span className="gradient-text">
                {" "}smarter?
              </span>
            </h2>

            <p>
              Join HireFlow AI and transform the way your team
              discovers and hires talent.
            </p>

            <div className="cta-buttons">

              <Link
                to="/register"
                className="primary-button large"
              >
                Get Started Free →
              </Link>

              <Link
                to="/login"
                className="secondary-button"
              >
                Sign In
              </Link>

            </div>

          </div>
        </section>
      </main>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="landing-footer">

        <div className="footer-container">

          <div className="footer-brand">
            <div className="brand-icon small">
              ✦
            </div>

            <div>
              <div className="brand-name">
                HireFlow <span>AI</span>
              </div>
            </div>
          </div>

          <p>
            © 2026 HireFlow AI. Intelligent recruitment,
            reimagined.
          </p>

          <div className="footer-links">
            <Link to="/login">Login</Link>
            <Link to="/register">Get Started</Link>
          </div>

        </div>
      </footer>

      {/* =====================================================
          COMPLETE ANIMATION CSS
      ===================================================== */}

      <style>{`
        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: #020617;
        }

        .landing-page {
          position: relative;
          min-height: 100vh;
          overflow-x: hidden;
          background:
            radial-gradient(
              circle at 50% -20%,
              rgba(37, 99, 235, 0.18),
              transparent 38%
            ),
            #020617;
          color: white;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        /* =====================================================
           BACKGROUND
        ===================================================== */

        .background-effects {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .glow {
          position: absolute;
          border-radius: 999px;
          filter: blur(110px);
          opacity: 0.35;
        }

        .glow-blue {
          width: 500px;
          height: 500px;
          left: -180px;
          top: -150px;
          background: rgba(37, 99, 235, 0.28);
          animation: glowMoveOne 10s ease-in-out infinite;
        }

        .glow-purple {
          width: 600px;
          height: 600px;
          right: -220px;
          top: 100px;
          background: rgba(124, 58, 237, 0.25);
          animation: glowMoveTwo 12s ease-in-out infinite;
        }

        .glow-cyan {
          width: 450px;
          height: 450px;
          left: 35%;
          bottom: -250px;
          background: rgba(6, 182, 212, 0.20);
          animation: glowMoveThree 9s ease-in-out infinite;
        }

        .grid-background {
          position: absolute;
          inset: 0;
          opacity: 0.035;
          background-image:
            linear-gradient(
              rgba(255,255,255,0.5) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(255,255,255,0.5) 1px,
              transparent 1px
            );
          background-size: 70px 70px;
        }

        /* =====================================================
           NAVBAR
        ===================================================== */

        .landing-navbar {
          position: sticky;
          top: 0;
          z-index: 100;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          background: rgba(2, 6, 23, 0.72);
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
        }

        .navbar-container {
          width: min(1400px, 92%);
          margin: auto;
          height: 82px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          color: white;
          text-decoration: none;
        }

        .brand-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          background:
            linear-gradient(
              135deg,
              rgba(34,211,238,0.20),
              rgba(124,58,237,0.25),
              rgba(236,72,153,0.20)
            );
          border: 1px solid rgba(255,255,255,0.12);
          box-shadow:
            0 0 30px rgba(124,58,237,0.20);
          font-size: 22px;
          animation: brandFloat 4s ease-in-out infinite;
        }

        .brand-icon.small {
          width: 36px;
          height: 36px;
          font-size: 17px;
        }

        .brand-name {
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .brand-name span {
          background: linear-gradient(
            90deg,
            #22d3ee,
            #8b5cf6,
            #ec4899
          );
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .brand-subtitle {
          margin-top: 2px;
          font-size: 8px;
          letter-spacing: 2px;
          color: rgba(255,255,255,0.30);
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 25px;
        }

        .nav-links a {
          color: rgba(255,255,255,0.58);
          text-decoration: none;
          font-size: 14px;
          font-weight: 600;
          transition: 0.3s ease;
        }

        .nav-links a:hover {
          color: white;
        }

        .nav-login {
          margin-left: 10px;
        }

        .nav-button {
          padding: 12px 21px;
          border-radius: 12px;
          color: white !important;
          background: linear-gradient(
            135deg,
            #2563eb,
            #7c3aed
          );
          box-shadow:
            0 10px 35px rgba(37,99,235,0.28);
          transition: 0.3s ease !important;
        }

        .nav-button:hover {
          transform: translateY(-2px);
          box-shadow:
            0 15px 45px rgba(124,58,237,0.38);
        }

        /* =====================================================
           HERO
        ===================================================== */

        .hero-section {
          position: relative;
          z-index: 2;
          min-height: 720px;
          display: flex;
          align-items: center;
          padding: 80px 0 90px;
        }

        .hero-container {
          width: min(1400px, 92%);
          margin: auto;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          align-items: center;
          gap: 40px;
        }

        .hero-content {
          animation: heroAppear 1s ease forwards;
        }

        .hero-badge,
        .section-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 9px 15px;
          border-radius: 999px;
          border: 1px solid rgba(34,211,238,0.18);
          background: rgba(34,211,238,0.055);
          color: #67e8f9;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .badge-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22d3ee;
          box-shadow:
            0 0 15px #22d3ee;
          animation: blink 1.5s ease-in-out infinite;
        }

        .hero-content h1 {
          margin: 28px 0 0;
          font-size: clamp(52px, 6vw, 88px);
          line-height: 0.98;
          letter-spacing: -4px;
          font-weight: 900;
        }

        .gradient-text {
          background:
            linear-gradient(
              90deg,
              #22d3ee 0%,
              #6366f1 45%,
              #ec4899 100%
            );
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          background-size: 200% auto;
          animation: gradientFlow 5s linear infinite;
        }

        .hero-description {
          max-width: 700px;
          margin-top: 30px;
          color: rgba(203,213,225,0.68);
          font-size: 18px;
          line-height: 1.8;
        }

        .hero-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 35px;
        }

        .primary-button,
        .secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 16px 25px;
          border-radius: 15px;
          text-decoration: none;
          font-size: 15px;
          font-weight: 800;
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease,
            border-color 0.3s ease;
        }

        .primary-button {
          color: white;
          background:
            linear-gradient(
              100deg,
              #2563eb,
              #7c3aed,
              #ec4899
            );
          background-size: 200% auto;
          box-shadow:
            0 15px 45px rgba(37,99,235,0.25);
          animation: buttonGradient 5s linear infinite;
        }

        .primary-button:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow:
            0 20px 60px rgba(124,58,237,0.38);
        }

        .button-arrow {
          transition: transform 0.3s ease;
        }

        .primary-button:hover .button-arrow {
          transform: translateX(5px);
        }

        .secondary-button {
          color: white;
          border: 1px solid rgba(148,163,184,0.25);
          background: rgba(255,255,255,0.025);
          backdrop-filter: blur(15px);
        }

        .secondary-button:hover {
          transform: translateY(-4px);
          border-color: rgba(34,211,238,0.40);
          background: rgba(34,211,238,0.06);
        }

        .hero-trust {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          margin-top: 30px;
        }

        .trust-item {
          display: flex;
          align-items: center;
          gap: 7px;
          color: rgba(255,255,255,0.42);
          font-size: 12px;
        }

        .trust-icon {
          color: #34d399;
        }

        /* =====================================================
           3D ORB
        ===================================================== */

        .orb-area {
          position: relative;
          height: 540px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: orbAreaAppear 1.2s ease forwards;
        }

        .orb-glow {
          position: absolute;
          width: 330px;
          height: 330px;
          border-radius: 50%;
          background:
            radial-gradient(
              circle,
              rgba(34,211,238,0.28),
              rgba(124,58,237,0.18),
              transparent 70%
            );
          filter: blur(30px);
          animation: orbGlow 4s ease-in-out infinite;
        }

        .ai-orb {
          position: relative;
          width: 250px;
          height: 250px;
          border-radius: 50%;
          transform-style: preserve-3d;
          background:
            radial-gradient(
              circle at 30% 25%,
              rgba(255,255,255,0.65),
              transparent 9%
            ),
            radial-gradient(
              circle at 35% 30%,
              rgba(34,211,238,0.75),
              rgba(79,70,229,0.75) 35%,
              rgba(124,58,237,0.55) 58%,
              rgba(236,72,153,0.35) 78%,
              rgba(2,6,23,0.15)
            );
          box-shadow:
            inset -30px -35px 70px rgba(0,0,0,0.55),
            inset 20px 15px 45px rgba(255,255,255,0.16),
            0 0 70px rgba(34,211,238,0.22),
            0 0 150px rgba(124,58,237,0.18);
          animation:
            orbFloat 5s ease-in-out infinite,
            orbRotate 16s linear infinite;
          z-index: 5;
        }

        .orb-inner-glow {
          position: absolute;
          inset: 20px;
          border-radius: 50%;
          background:
            radial-gradient(
              circle,
              rgba(255,255,255,0.08),
              transparent 60%
            );
          filter: blur(8px);
        }

        .orb-core {
          position: absolute;
          inset: 70px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background:
            radial-gradient(
              circle,
              rgba(34,211,238,0.55),
              rgba(99,102,241,0.30),
              transparent
            );
          box-shadow:
            0 0 45px rgba(34,211,238,0.55);
          animation: corePulse 2.5s ease-in-out infinite;
        }

        .core-symbol {
          font-size: 42px;
          color: white;
          text-shadow:
            0 0 20px #22d3ee,
            0 0 45px #8b5cf6;
          animation: symbolSpin 6s linear infinite;
        }

        .orb-ring {
          position: absolute;
          inset: -15px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.18);
          pointer-events: none;
        }

        .ring-one {
          transform: rotateX(65deg) rotateZ(20deg);
        }

        .ring-two {
          transform: rotateY(65deg) rotateZ(-20deg);
        }

        .ring-three {
          inset: -30px;
          border-color: rgba(34,211,238,0.18);
          transform: rotateX(70deg);
        }

        .orb-orbit {
          position: absolute;
          width: 390px;
          height: 390px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.08);
          transform-style: preserve-3d;
          z-index: 2;
        }

        .orbit-one {
          transform: rotateX(65deg) rotateZ(15deg);
          animation: orbitRotateOne 9s linear infinite;
        }

        .orbit-two {
          width: 430px;
          height: 430px;
          transform: rotateY(65deg);
          animation: orbitRotateTwo 12s linear infinite reverse;
        }

        .orbit-three {
          width: 340px;
          height: 340px;
          transform: rotateX(75deg) rotateZ(-30deg);
          animation: orbitRotateThree 7s linear infinite;
        }

        .orbit-dot {
          position: absolute;
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .dot-one {
          top: 25px;
          left: 50%;
          background: #22d3ee;
          box-shadow: 0 0 20px #22d3ee;
        }

        .dot-two {
          right: 25px;
          top: 50%;
          background: #a78bfa;
          box-shadow: 0 0 20px #a78bfa;
        }

        .dot-three {
          bottom: 20px;
          left: 50%;
          background: #f472b6;
          box-shadow: 0 0 20px #f472b6;
        }

        /* =====================================================
           FLOATING CARDS
        ===================================================== */

        .floating-card {
          position: absolute;
          z-index: 10;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 17px;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 17px;
          background: rgba(15,23,42,0.62);
          box-shadow:
            0 20px 50px rgba(0,0,0,0.30),
            inset 0 1px 0 rgba(255,255,255,0.05);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        .ai-card {
          top: 75px;
          right: 0;
          animation: cardFloatOne 4s ease-in-out infinite;
        }

        .candidates-card {
          left: 0;
          bottom: 100px;
          animation: cardFloatTwo 5s ease-in-out infinite;
        }

        .interview-card {
          right: 15px;
          bottom: 35px;
          animation: cardFloatThree 4.5s ease-in-out infinite;
        }

        .floating-icon,
        .mini-icon {
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          background: rgba(34,211,238,0.10);
          color: #67e8f9;
        }

        .floating-title {
          color: rgba(255,255,255,0.45);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .floating-value {
          margin-top: 3px;
          color: white;
          font-size: 16px;
          font-weight: 800;
        }

        /* =====================================================
           STATISTICS
        ===================================================== */

        .statistics-section {
          position: relative;
          z-index: 5;
          padding: 10px 0 100px;
        }

        .statistics-container {
          width: min(1300px, 92%);
          margin: auto;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 22px;
          border-radius: 22px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.035);
          backdrop-filter: blur(20px);
          transition: 0.4s ease;
          animation: statisticsFloat 5s ease-in-out infinite;
        }

        .stat-card:nth-child(2) {
          animation-delay: 0.4s;
        }

        .stat-card:nth-child(3) {
          animation-delay: 0.8s;
        }

        .stat-card:nth-child(4) {
          animation-delay: 1.2s;
        }

        .stat-card:hover {
          transform: translateY(-8px);
          border-color: rgba(34,211,238,0.22);
          box-shadow:
            0 25px 60px rgba(0,0,0,0.22);
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 15px;
          font-size: 20px;
        }

        .stat-icon.blue {
          background: rgba(37,99,235,0.12);
          color: #60a5fa;
        }

        .stat-icon.purple {
          background: rgba(124,58,237,0.12);
          color: #a78bfa;
        }

        .stat-icon.cyan {
          background: rgba(6,182,212,0.12);
          color: #22d3ee;
        }

        .stat-icon.pink {
          background: rgba(236,72,153,0.12);
          color: #f472b6;
        }

        .stat-number {
          font-size: 25px;
          font-weight: 900;
        }

        .stat-label {
          margin-top: 3px;
          color: rgba(255,255,255,0.38);
          font-size: 11px;
        }

        /* =====================================================
           SECTIONS
        ===================================================== */

        .features-section,
        .platform-section,
        .how-section {
          position: relative;
          z-index: 5;
          width: min(1300px, 92%);
          margin: auto;
          padding: 100px 0;
        }

        .section-heading {
          text-align: center;
          margin-bottom: 55px;
        }

        .section-heading h2 {
          margin: 20px 0 10px;
          font-size: clamp(38px, 5vw, 60px);
          letter-spacing: -2px;
          font-weight: 900;
        }

        .section-heading p {
          color: rgba(255,255,255,0.42);
          font-size: 16px;
        }

        /* =====================================================
           FEATURE CARDS
        ===================================================== */

        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .glass-card {
          position: relative;
          overflow: hidden;
          padding: 30px;
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 25px;
          background:
            linear-gradient(
              135deg,
              rgba(255,255,255,0.055),
              rgba(255,255,255,0.018)
            );
          backdrop-filter: blur(20px);
          box-shadow:
            0 20px 70px rgba(0,0,0,0.18);
        }

        .feature-card {
          transition:
            transform 0.4s ease,
            border-color 0.4s ease,
            box-shadow 0.4s ease;
        }

        .feature-card:hover {
          transform: translateY(-10px);
          border-color: rgba(34,211,238,0.25);
          box-shadow:
            0 30px 80px rgba(34,211,238,0.08);
        }

        .feature-icon {
          width: 58px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 18px;
          font-size: 25px;
          margin-bottom: 25px;
        }

        .blue-icon {
          background: rgba(37,99,235,0.12);
          color: #60a5fa;
        }

        .purple-icon {
          background: rgba(124,58,237,0.12);
          color: #a78bfa;
        }

        .cyan-icon {
          background: rgba(6,182,212,0.12);
          color: #22d3ee;
        }

        .pink-icon {
          background: rgba(236,72,153,0.12);
          color: #f472b6;
        }

        .green-icon {
          background: rgba(16,185,129,0.12);
          color: #34d399;
        }

        .orange-icon {
          background: rgba(249,115,22,0.12);
          color: #fb923c;
        }

        .feature-card h3 {
          margin: 0;
          font-size: 20px;
        }

        .feature-card p {
          margin-top: 12px;
          color: rgba(255,255,255,0.40);
          font-size: 14px;
          line-height: 1.7;
        }

        .feature-line {
          width: 50px;
          height: 3px;
          margin-top: 25px;
          border-radius: 20px;
        }

        .blue-line {
          background: #60a5fa;
        }

        .purple-line {
          background: #a78bfa;
        }

        .cyan-line {
          background: #22d3ee;
        }

        .pink-line {
          background: #f472b6;
        }

        .green-line {
          background: #34d399;
        }

        .orange-line {
          background: #fb923c;
        }

        /* =====================================================
           ROLE CARDS
        ===================================================== */

        .role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 25px;
        }

        .role-card {
          position: relative;
          overflow: hidden;
          border-radius: 30px;
          border: 1px solid rgba(255,255,255,0.10);
          background: rgba(255,255,255,0.035);
          backdrop-filter: blur(20px);
          transition: 0.4s ease;
        }

        .role-card:hover {
          transform: translateY(-8px);
          border-color: rgba(124,58,237,0.30);
        }

        .role-content {
          position: relative;
          z-index: 2;
          padding: 42px;
        }

        .role-glow {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.18;
        }

        .recruiter-card .role-glow {
          right: -100px;
          top: -100px;
          background: #7c3aed;
        }

        .candidate-card .role-glow {
          left: -100px;
          bottom: -100px;
          background: #06b6d4;
        }

        .role-icon {
          font-size: 45px;
          margin-bottom: 25px;
        }

        .role-badge {
          display: inline-block;
          color: #67e8f9;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .role-card h3 {
          margin-top: 12px;
          font-size: 34px;
          letter-spacing: -1.5px;
        }

        .role-card p {
          color: rgba(255,255,255,0.42);
          line-height: 1.8;
        }

        .role-card ul {
          padding: 0;
          margin: 25px 0;
          list-style: none;
          display: grid;
          gap: 10px;
          color: rgba(255,255,255,0.55);
          font-size: 14px;
        }

        .role-button {
          display: inline-flex;
          padding: 13px 20px;
          border-radius: 13px;
          background: linear-gradient(
            135deg,
            #2563eb,
            #7c3aed
          );
          color: white;
          text-decoration: none;
          font-size: 14px;
          font-weight: 800;
          transition: 0.3s ease;
        }

        .role-button:hover {
          transform: translateY(-3px);
          box-shadow:
            0 15px 40px rgba(37,99,235,0.25);
        }

        .candidate-button {
          background:
            linear-gradient(
              135deg,
              #0891b2,
              #2563eb
            );
        }

        /* =====================================================
           STEPS
        ===================================================== */

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }

        .step {
          padding: 25px;
          text-align: center;
        }

        .step-number {
          width: 65px;
          height: 65px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 20px;
          border: 1px solid rgba(34,211,238,0.18);
          background: rgba(34,211,238,0.06);
          color: #67e8f9;
          font-size: 17px;
          font-weight: 900;
          box-shadow:
            0 0 35px rgba(34,211,238,0.06);
        }

        .step h3 {
          margin-top: 20px;
          font-size: 19px;
        }

        .step p {
          color: rgba(255,255,255,0.38);
          font-size: 13px;
          line-height: 1.7;
        }

        /* =====================================================
           FINAL CTA
        ===================================================== */

        .final-cta {
          position: relative;
          z-index: 5;
          width: min(1200px, 92%);
          margin: 60px auto 100px;
          padding: 80px 30px;
          overflow: hidden;
          text-align: center;
          border-radius: 35px;
          border: 1px solid rgba(124,58,237,0.20);
          background:
            linear-gradient(
              135deg,
              rgba(124,58,237,0.10),
              rgba(34,211,238,0.05)
            );
          backdrop-filter: blur(20px);
        }

        .cta-glow {
          position: absolute;
          width: 450px;
          height: 450px;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: rgba(124,58,237,0.10);
          filter: blur(100px);
          animation: ctaPulse 5s ease-in-out infinite;
        }

        .cta-content {
          position: relative;
          z-index: 2;
        }

        .final-cta h2 {
          margin: 20px 0;
          font-size: clamp(40px, 5vw, 65px);
          font-weight: 900;
          letter-spacing: -2px;
        }

        .final-cta p {
          max-width: 650px;
          margin: auto;
          color: rgba(255,255,255,0.42);
          line-height: 1.8;
        }

        .cta-buttons {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 30px;
        }

        .large {
          padding: 17px 28px;
        }

        /* =====================================================
           FOOTER
        ===================================================== */

        .landing-footer {
          position: relative;
          z-index: 5;
          border-top: 1px solid rgba(255,255,255,0.07);
          padding: 30px 0;
        }

        .footer-container {
          width: min(1300px, 92%);
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .footer-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .footer-container p {
          color: rgba(255,255,255,0.25);
          font-size: 11px;
        }

        .footer-links {
          display: flex;
          gap: 18px;
        }

        .footer-links a {
          color: rgba(255,255,255,0.35);
          text-decoration: none;
          font-size: 12px;
        }

        /* =====================================================
           ANIMATIONS
        ===================================================== */

        @keyframes heroAppear {
          from {
            opacity: 0;
            transform: translateY(30px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes orbAreaAppear {
          from {
            opacity: 0;
            transform: scale(0.85);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes orbFloat {
          0%, 100% {
            transform: translateY(0) rotateX(0deg) rotateY(0deg);
          }

          50% {
            transform: translateY(-18px) rotateX(8deg) rotateY(12deg);
          }
        }

        @keyframes orbRotate {
          0% {
            filter: hue-rotate(0deg);
          }

          50% {
            filter: hue-rotate(35deg);
          }

          100% {
            filter: hue-rotate(0deg);
          }
        }

        @keyframes corePulse {
          0%, 100% {
            transform: scale(0.92);
            opacity: 0.75;
          }

          50% {
            transform: scale(1.12);
            opacity: 1;
          }
        }

        @keyframes symbolSpin {
          0% {
            transform: rotate(0deg) scale(1);
          }

          50% {
            transform: rotate(180deg) scale(1.08);
          }

          100% {
            transform: rotate(360deg) scale(1);
          }
        }

        @keyframes orbitRotateOne {
          from {
            transform: rotateX(65deg) rotateZ(0deg);
          }

          to {
            transform: rotateX(65deg) rotateZ(360deg);
          }
        }

        @keyframes orbitRotateTwo {
          from {
            transform: rotateY(65deg) rotateZ(0deg);
          }

          to {
            transform: rotateY(65deg) rotateZ(360deg);
          }
        }

        @keyframes orbitRotateThree {
          from {
            transform: rotateX(75deg) rotateZ(0deg);
          }

          to {
            transform: rotateX(75deg) rotateZ(360deg);
          }
        }

        @keyframes orbGlow {
          0%, 100% {
            transform: scale(0.9);
            opacity: 0.6;
          }

          50% {
            transform: scale(1.15);
            opacity: 1;
          }
        }

        @keyframes cardFloatOne {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }

          50% {
            transform: translateY(-15px) rotate(2deg);
          }
        }

        @keyframes cardFloatTwo {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }

          50% {
            transform: translateY(12px) rotate(-2deg);
          }
        }

        @keyframes cardFloatThree {
          0%, 100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes statisticsFloat {
          0%, 100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes brandFloat {
          0%, 100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-4px) rotate(2deg);
          }
        }

        @keyframes blink {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }

          50% {
            opacity: 0.35;
            transform: scale(0.7);
          }
        }

        @keyframes gradientFlow {
          0% {
            background-position: 0% 50%;
          }

          50% {
            background-position: 100% 50%;
          }

          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes buttonGradient {
          0% {
            background-position: 0% 50%;
          }

          50% {
            background-position: 100% 50%;
          }

          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes glowMoveOne {
          0%, 100% {
            transform: translate(0, 0);
          }

          50% {
            transform: translate(100px, 80px);
          }
        }

        @keyframes glowMoveTwo {
          0%, 100% {
            transform: translate(0, 0);
          }

          50% {
            transform: translate(-100px, 70px);
          }
        }

        @keyframes glowMoveThree {
          0%, 100% {
            transform: translateX(0);
          }

          50% {
            transform: translateX(120px);
          }
        }

        @keyframes ctaPulse {
          0%, 100% {
            transform: translate(-50%, -50%) scale(0.8);
            opacity: 0.4;
          }

          50% {
            transform: translate(-50%, -50%) scale(1.2);
            opacity: 0.8;
          }
        }

        /* =====================================================
           RESPONSIVE
        ===================================================== */

        @media (max-width: 1100px) {

          .nav-links a:not(.nav-login):not(.nav-button) {
            display: none;
          }

          .hero-container {
            grid-template-columns: 1fr;
          }

          .hero-content {
            text-align: center;
          }

          .hero-badge {
            margin: auto;
          }

          .hero-description {
            margin-left: auto;
            margin-right: auto;
          }

          .hero-buttons,
          .hero-trust {
            justify-content: center;
          }

          .orb-area {
            height: 480px;
          }

          .statistics-container {
            grid-template-columns: repeat(2, 1fr);
          }

          .features-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .steps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 700px) {

          .navbar-container {
            height: 70px;
          }

          .brand-subtitle {
            display: none;
          }

          .nav-links {
            gap: 8px;
          }

          .nav-login {
            display: none;
          }

          .nav-button {
            padding: 10px 14px;
            font-size: 12px !important;
          }

          .hero-section {
            padding: 65px 0 50px;
          }

          .hero-content h1 {
            font-size: 48px;
            letter-spacing: -2.5px;
          }

          .hero-description {
            font-size: 15px;
          }

          .hero-buttons {
            flex-direction: column;
          }

          .primary-button,
          .secondary-button {
            width: 100%;
          }

          .orb-area {
            height: 420px;
            transform: scale(0.78);
            margin-top: -20px;
            margin-bottom: -40px;
          }

          .ai-card {
            right: -20px;
          }

          .candidates-card {
            left: -20px;
          }

          .interview-card {
            right: -15px;
          }

          .statistics-container {
            grid-template-columns: 1fr;
          }

          .features-grid,
          .role-grid,
          .steps-grid {
            grid-template-columns: 1fr;
          }

          .section-heading h2 {
            font-size: 40px;
          }

          .role-content {
            padding: 30px;
          }

          .role-card h3 {
            font-size: 27px;
          }

          .footer-container {
            flex-direction: column;
            text-align: center;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.001ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

export default LandingPage;