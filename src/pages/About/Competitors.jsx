import "./Competitors.css";

export default function Competitors() {
  return (
    <section class="competitor-section">
      <h2 class="section-title">Why Choose Us</h2>
      <p class="section-subtitle">
        See how we stack up against the competition
      </p>

      <div class="comparison-container">
        <div class="floating-elements">
          <div class="floating-element"></div>
          <div class="floating-element"></div>
          <div class="floating-element"></div>
        </div>

        <div class="comparison-table">
          <div class="table-header feature-header">Features</div>
          <div class="table-header us">
            Us
            <span class="badge">Best Choice</span>
          </div>
          <div class="table-header">Competitor A</div>
          <div class="table-header">Competitor B</div>

          <div class="table-row">
            <div class="table-cell feature" data-label="Feature">
              Response Time
            </div>
            <div class="table-cell us" data-label="Us">
              <div>
                <div class="stat-number">2s</div>
                <div class="stat-label">Lightning Fast</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor A">
              <div>
                <div class="stat-number">5-10s</div>
                <div class="stat-label">Standard</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor B">
              <div>
                <div class="stat-number">8-15s</div>
                <div class="stat-label">Slow</div>
              </div>
            </div>
          </div>

          <div class="table-row">
            <div class="table-cell feature" data-label="Feature">
              Customer Support
            </div>
            <div class="table-cell us" data-label="Us">
              <div>
                <div class="stat-number">24/7</div>
                <div class="stat-label">Always Available</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor A">
              <div>
                <div class="stat-number">9-5</div>
                <div class="stat-label">Business Hours</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor B">
              <div>
                <div class="stat-number">9-5</div>
                <div class="stat-label">Limited Hours</div>
              </div>
            </div>
          </div>

          <div class="table-row">
            <div class="table-cell feature" data-label="Feature">
              Uptime Guarantee
            </div>
            <div class="table-cell us" data-label="Us">
              <div>
                <div class="stat-number">99.9%</div>
                <div class="stat-label">Industry Leading</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor A">
              <div>
                <div class="stat-number">99.5%</div>
                <div class="stat-label">Standard</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor B">
              <div>
                <div class="stat-number">99.0%</div>
                <div class="stat-label">Basic</div>
              </div>
            </div>
          </div>

          <div class="table-row">
            <div class="table-cell feature" data-label="Feature">
              Advanced Analytics
            </div>
            <div class="table-cell us" data-label="Us">
              <span class="checkmark">✓</span>
            </div>
            <div class="table-cell competitor" data-label="Competitor A">
              <span class="crossmark">✗</span>
            </div>
            <div class="table-cell competitor" data-label="Competitor B">
              <span class="checkmark">✓</span>
            </div>
          </div>

          <div class="table-row">
            <div class="table-cell feature" data-label="Feature">
              API Integrations
            </div>
            <div class="table-cell us" data-label="Us">
              <div>
                <div class="stat-number">500+</div>
                <div class="stat-label">Extensive</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor A">
              <div>
                <div class="stat-number">50+</div>
                <div class="stat-label">Limited</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor B">
              <div>
                <div class="stat-number">100+</div>
                <div class="stat-label">Moderate</div>
              </div>
            </div>
          </div>

          <div class="table-row">
            <div class="table-cell feature" data-label="Feature">
              Free Trial
            </div>
            <div class="table-cell us" data-label="Us">
              <div>
                <div class="stat-number">30</div>
                <div class="stat-label">Days Free</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor A">
              <div>
                <div class="stat-number">14</div>
                <div class="stat-label">Days Free</div>
              </div>
            </div>
            <div class="table-cell competitor" data-label="Competitor B">
              <span class="crossmark">✗</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
