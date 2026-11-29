
import { Link } from "react-router-dom";
import "./Landing.css";

function Landing() {
  return (
    <div className="landing-page">

      {/* NAVBAR */}
      <nav className="landing-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">S</span>
          <span>SkillPath<span className="brand-highlight">.</span></span>
        </Link>

        <div className="nav-links">
          <a href="#home" className="nav-active">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About Us</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="nav-login">
            Log In
          </Link>
          <Link to="/register" className="btn-primary nav-register">
            Get Started <span>↗</span>
          </Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <div className="hero-label">
            <span className="label-dot"></span>
            YOUR JOURNEY TO GROWTH STARTS HERE
          </div>

          <h1>
            Learn New Skills.
            <br />
            <span>Build Your Future.</span>
          </h1>

          <p className="hero-description">
            Discover your potential with personalized learning paths,
            expert-curated courses, and intelligent AI assistance.
            Take control of your learning journey with SkillPathWeb.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="btn-primary hero-cta">
              Start Learning <span>→</span>
            </Link>

            <a href="#features" className="btn-secondary">
              Explore Platform <span>↓</span>
            </a>
          </div>

          <div className="hero-note">
            <span>✦</span>
            Learn at your own pace. Grow at your own speed.
          </div>
        </div>

        {/* HERO VISUAL */}
        <div className="hero-visual">
          <div className="visual-glow"></div>

          <div className="visual-main-card">
            <div className="visual-card-top">
              <div>
                <span className="visual-eyebrow">YOUR LEARNING SPACE</span>
                <h3>Keep Growing!</h3>
              </div>
              <div className="visual-avatar">SP</div>
            </div>

            <div className="visual-progress-card">
              <div className="progress-icon">✦</div>
              <div className="progress-info">
                <span>Learning Progress</span>
                <strong>Every step counts</strong>
              </div>
              <span className="progress-arrow">↗</span>
            </div>

            <div className="visual-course-title">
              <span>YOUR LEARNING PATH</span>
              <strong>Skills for your future</strong>
            </div>

            <div className="visual-course-list">
              <div className="visual-course">
                <div className="course-icon course-purple">⌘</div>
                <div className="course-details">
                  <strong>Technology & IT</strong>
                  <span>Explore digital skills</span>
                </div>
                <span className="course-check">✓</span>
              </div>

              <div className="visual-course">
                <div className="course-icon course-blue">✧</div>
                <div className="course-details">
                  <strong>Creative Thinking</strong>
                  <span>Develop new perspectives</span>
                </div>
                <span className="course-check">✓</span>
              </div>

              <div className="visual-course">
                <div className="course-icon course-orange">↗</div>
                <div className="course-details">
                  <strong>Personal Growth</strong>
                  <span>Unlock your potential</span>
                </div>
                <span className="course-check">✓</span>
              </div>
            </div>

            <div className="visual-bottom">
              <span>Small steps. Big achievements.</span>
              <span>✦</span>
            </div>
          </div>

          <div className="floating-card floating-ai">
            <div className="floating-icon">✧</div>
            <div>
              <strong>AI Learning Assistant</strong>
              <span>Learn smarter with AI</span>
            </div>
          </div>

          <div className="floating-card floating-growth">
            <span className="growth-icon">↗</span>
            <div>
              <strong>Keep Improving</strong>
              <span>Your future starts today</span>
            </div>
          </div>

          <div className="visual-decoration decoration-one"></div>
          <div className="visual-decoration decoration-two"></div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-label">WHAT WE OFFER</span>
          <h2>
            Everything You Need to
            <br />
            <span>Grow and Succeed.</span>
          </h2>
          <p>
            A learning environment designed to help you discover,
            develop, and achieve your personal goals.
          </p>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <div className="feature-icon purple-icon">▤</div>
            <h3>Structured Courses</h3>
            <p>
              Explore organized learning materials and develop
              valuable skills through structured courses.
            </p>
            <a href="#how-it-works">Explore more ↗</a>
          </article>

          <article className="feature-card">
            <div className="feature-icon blue-icon">◉</div>
            <h3>Personalized Learning</h3>
            <p>
              Learn at your own pace and keep track of your
              learning journey and achievements.
            </p>
            <a href="#how-it-works">Explore more ↗</a>
          </article>

          <article className="feature-card">
            <div className="feature-icon orange-icon">✧</div>
            <h3>AI Learning Assistant</h3>
            <p>
              Get intelligent learning assistance to help you
              understand topics and explore new ideas.
            </p>
            <a href="#how-it-works">Explore more ↗</a>
          </article>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section" id="about">
        <div className="about-visual">
          <div className="about-decoration"></div>
          <div className="about-card">
            <div className="about-card-symbol">S</div>
            <span>YOUR PATH, YOUR PACE</span>
            <h3>Knowledge is the beginning of every great journey.</h3>
            <div className="about-card-line"></div>
            <p>Keep learning. Keep evolving.</p>
          </div>
        </div>

        <div className="about-content">
          <span className="section-label">ABOUT SKILLPATHWEB</span>
          <h2>
            Learning Should Be
            <br />
            <span>Accessible to Everyone.</span>
          </h2>
          <p>
            SkillPathWeb is a learning platform designed to help
            individuals explore new knowledge, develop practical
            skills, and build a better future.
          </p>
          <p>
            By combining structured learning resources with
            intelligent assistance, we aim to make learning
            more engaging, flexible, and meaningful.
          </p>
          <Link to="/register" className="btn-primary about-cta">
            Discover Your Path <span>→</span>
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="steps-section" id="how-it-works">
        <div className="section-heading">
          <span className="section-label">GET STARTED</span>
          <h2>
            Your Learning Journey,
            <br />
            <span>Made Simple.</span>
          </h2>
          <p>Three simple steps to begin your journey with SkillPathWeb.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span className="step-number">01</span>
            <div className="step-icon">♙</div>
            <h3>Create Your Account</h3>
            <p>Join SkillPathWeb and create your personal learning space.</p>
          </div>

          <div className="step-card">
            <span className="step-number">02</span>
            <div className="step-icon">⌕</div>
            <h3>Explore Your Interests</h3>
            <p>Discover learning materials and choose what you want to learn.</p>
          </div>

          <div className="step-card">
            <span className="step-number">03</span>
            <div className="step-icon">↗</div>
            <h3>Learn and Grow</h3>
            <p>Start learning, track your progress, and develop your skills.</p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="cta-section">
        <div className="cta-decoration cta-decoration-one"></div>
        <div className="cta-decoration cta-decoration-two"></div>

        <span className="cta-label">YOUR FUTURE IS IN YOUR HANDS</span>
        <h2>
          Ready to Take the
          <br />
          Next Step?
        </h2>
        <p>
          Start your learning journey today.
          Discover what you are capable of achieving.
        </p>

        <Link to="/register" className="btn-cta">
          Get Started for Free <span>→</span>
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <span className="brand-icon">S</span>
              <span>SkillPath<span className="brand-highlight">.</span></span>
            </Link>
            <p>
              Empowering your journey through knowledge,
              skills, and continuous growth.
            </p>
          </div>

          <div className="footer-links">
            <div>
              <strong>Platform</strong>
              <a href="#features">Features</a>
              <a href="#about">About Us</a>
              <a href="#how-it-works">How It Works</a>
            </div>

            <div>
              <strong>Get Started</strong>
              <Link to="/login">Log In</Link>
              <Link to="/register">Create Account</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SkillPathWeb. All rights reserved.</span>
          <span>Learn. Develop. Achieve.</span>
        </div>
      </footer>

    </div>
  );
}

export default Landing;
