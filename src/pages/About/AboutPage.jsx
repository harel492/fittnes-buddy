import { Link } from "react-router-dom";
import "./AboutPage.css";
import Competitors from "./Competitors";

export default function AboutPage() {
  const stats = [
    { numbers: "100+", label: "Active Users" },
    { numbers: "100+", label: "Plans Generated" },
    { numbers: "100%", label: "Satisfaction Rate" },
    { numbers: "24/7", label: "System Availability" },
  ];

  const howItWorks = [
    {
      step: "01",
      title: "Sign Up And Create Your Profile",
      description:
        "Get started by creating your account. Set your data, tell us about your lifestyle, fitness level, and preferences.",
    },

    {
      step: "02",
      title: "Set Your Personal Goals",
      description:
        "Define your fitness objectives whether it's losing weight, building muscle, or improving endurance.",
    },

    {
      step: "03",
      title: "Receive Your Personalized Plan",
      description:
        "Our AI builds a custom workout and nutrition plan tailored to your goals, schedule, and abilities.",
    },

    {
      step: "04",
      title: "Track Progress And Adjust",
      description:
        "Monitor your results, get real-time feedback 24/7, and let the app adapt your plan as you improve.",
    },
  ];

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container">
          <h1 className="hero-title fade-in">
            About <span className="highlight"> Fitness Buddy</span>
          </h1>
          <div className="hero-content">
            <p className="hero-subtitle fade-in">
              At Fitness Buddy, we believe that everyone has the power to
              transform their life and achieve their fitness goals. Our mission
              is to support and guide you on that journey through cutting-edge
              AI technology—making progress smarter, faster, and more personal,
              so you can reach your goals in the most efficient and enjoyable
              way possible. We combine the latest advancements in artificial
              intelligence with expert-driven fitness methodologies to deliver
              fully customized workout and wellness plans tailored to your
              unique needs, lifestyle, and preferences. Whether you're just
              starting out or looking to take your training to the next level,
              Fitness Buddy is here to provide the structure, motivation, and
              insights you need to succeed. With a focus on innovation, user
              experience, and real-world results, we’re redefining the way
              people approach fitness.
            </p>
          </div>
        </div>
      </section>

      <section className="mission-section">
        <div className="container">
          <div className="mission-content">
            <div className="mission-text">
              <h2 className="section-title">Our Mission</h2>
              <p className="mission-description">
                For years, people have struggled with one-size-fits-all fitness
                programs that fail to deliver real results. At Fitness Buddy,
                we're changing that. Our platform leverages advanced AI
                technology to create personalized fitness experiences tailored
                to each user's unique goals, body type, and lifestyle. By
                combining data-driven insights with expert-designed training
                plans, we empower our users to stay motivated, track progress,
                and achieve lasting results. Backed by a passionate team of
                fitness professionals, engineers, and health experts, Fitness
                Buddy is redefining how people approach wellness—making smarter,
                more effective training accessible to everyone.
              </p>
              <p className="mission-description">
                Our goal at Fitness Buddy is to make the fitness journey
                accessible, effective, and enjoyable for everyone. We are
                committed to removing the barriers that prevent people from
                reaching their health and wellness goals by delivering fully
                personalized plans that align with each user’s lifestyle,
                preferences, and objectives. As a company, we strive to bridge
                the gap between technology and human potential—empowering
                individuals with the tools, support, and insights they need to
                create sustainable, long-term change. Through innovation, and a
                deep commitment to user success, we aim to transform how people
                experience fitness around the world.
              </p>
            </div>
            <div className="mission-image">
              <div className="mission-illustration">
                <i className="fas fa-bullseye"></i>
                <div className="floating-icons">
                  <i className="fas fa-star"></i>
                  <i className="fas fa-heart"></i>
                  <i className="fas fa-trophy"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* stats */}
      <section className="stat-section">
        <div className="container">
          <h2 className="section-title">Numbers That Speak For Themselves</h2>
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-card">
                <div className="stat-number">{stat.numbers}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Competitors />

      <section className="features-section">
        <div className="container">
          <h2 className="section-title">How The App Works</h2>
          <div className="features-grid">
            {howItWorks.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-step">{feature.step}</div>
                <div className="feature-title">{feature.title}</div>
                <div className="feature-description">{feature.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section">
        <div className="container">
          <div className="contact-content">
            <h2 className="section-title text-center">
              We'd Love to Hear From You
            </h2>
            <p>Have questions, suggestions, or ideas? we're here for you</p>

            <div className="contact-grid">
              <div className="contact-card">
                <i className="fas fa-envelope contact-icon"></i>
                <h3>Email</h3>
                <p>Harel@fitai.com</p>
                <p>support@fitai.com</p>
              </div>

              <div className="contact-card">
                <i className="fas fa-envelope contact-icon"></i>
                <h3>Phone</h3>
                <p>03-1234567</p>
                <p>Sunday-Thursday 9:00-18:00</p>
              </div>

              <div className="contact-card">
                <i className="fas fa-envelope contact-icon"></i>
                <h3>Address</h3>
                <p>123 Bear Sheva</p>
                <p>Ben gurion</p>
              </div>

              <div className="contact-card">
                <i className="fas fa-envelope contact-icon"></i>
                <h3>Address</h3>
                <p>123 Bear Sheva</p>
                <p>Ben gurion</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Get Started?</h2>
            <p
              style={{
                marginBottom: "2rem",
                color: "white",
                fontSize: "1.3rem",
              }}
            >
              Join us and start your journey to towards your Goals.
            </p>

            <Link
              to="/register"
              className="btn btn-praimary btn-large"
              style={{ backgroundColor: "white", color: "#45a049" }}
            >
              <i className="fas fa-rocket"></i>
              Start Now for Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
