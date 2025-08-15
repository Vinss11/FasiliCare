function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Brand & Description */}
        <div className="footer-brand">
          <h1 className="brand-logo">
            Fasili<span>Care</span>
          </h1>
          <p className="brand-description">
            Smart City Facility Reporting Platform <br /> for Better Urban Living.
          </p>
        </div>

        {/* Facilities */}
        <div className="footer-column">
          <h4>Services</h4>
          <ul>
            <li>Report Damage</li>
            <li>Track Reports</li>
            <li>Feedback System</li>
            <li>Responsive Team</li>
          </ul>
        </div>

        {/* About */}
        <div className="footer-column">
          <h4>About</h4>
          <ul>
            <li>Our Vision</li>
            <li>Mission</li>
            <li>Team</li>
            <li>FAQ</li>
          </ul>
        </div>

        {/* Social */}
        <div className="footer-column">
          <h4>Connect</h4>
          <div className="footer-socials">
            <button>Instagram</button>
            <button>Facebook</button>
            <button>LinkedIn</button>
            <button>YouTube</button>
          </div>
        </div>

        {/* Newsletter */}
        <div className="footer-column">
          <h4>Stay in Touch</h4>
          <input type="email" placeholder="Your email..." />
          <input type="text" placeholder="Your name..." />
          <select>
            <option>Feedback</option>
            <option>Suggestion</option>
            <option>Partnership</option>
          </select>
          <button className="footer-submit">
            Send
            <span className="arrow">➤</span>
          </button>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Fasilicare. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
