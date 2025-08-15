import react from "react";
import { Link } from "react-router-dom";
import Footer from "./Footer";

function LandingPage() {
  return (
    <div className="landing-page">
      <nav>
        <div className="nav-container">
          <div className="nav-logo">
            <h1>FasiliCare</h1>
          </div>
          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#report">Report</a>
          </div>
        </div>
      </nav>

      <main>
        <div className="home" id="home">
          <div className="home-overlay" />
          <div className="home-container">
            <div className="welcome">
              <h1>Welcome to</h1>
              <h1 className="highlight">FasiliCare</h1>
            </div>
            <div className="description">
              <p>Laporkan Fasilitas Rusak dengan Mudah dan Cepat.</p>
            </div>
            <div className="home-button-container">
              <a href="#about" className="home-button">
                Jelajahi Sekarang
              </a>
            </div>
          </div>
        </div>
      </main>

      <section className="about-section">
        <div className="about" id="about">
          <div className="about-container">
            <div className="about-content-left">
              <h1 className="highlight">Fasilicare</h1>
              <h1>For a Better Future</h1>
            </div>
            <div className="about-content-right">
              <p>Pernahkah Anda menemukan fasilitas umum yang rusak, tapi bingung harus melapor ke mana?</p>
              <br></br>
              <p>Kami percaya bahwa kota yang baik adalah kota yang mendengar warganya.</p>
              <br></br>
              <p>Dengan Fasilicare, laporan Anda menjadi bagian dari solusi.</p>
              <p>Melalui platform ini, kami ingin menciptakan ekosistem kota yang lebih responsif, transparan, dan penuh perhatian terhadap kebutuhan masyarakat.</p>
              <br></br>
              <p>Mari berkontribusi dalam membangun kota yang kita banggakan bersama.</p>
              <div className="about-button-container">
                <a href="#services" className="about-button">
                  Explore Our Key Functionalities
                </a>
              </div>
            </div>
          </div>
          <div className="about-image-container">
            <div className="about-image-left">
              <div className="image-wrapper">
                <img src="working.jpg" alt=""></img>
                <div className="overlay-text">
                  <h3>Laporkan. Tindak. Perbaiki.</h3>
                  <p>Setiap laporan Anda adalah langkah menuju kota yang lebih baik.</p>
                </div>
              </div>
              <div className="image-wrapper">
                <img src="fasilicare3.jpeg" alt="City would be great if we fix it together"></img>
                <div className="overlay-text">
                  <h3>Bersama Kita Jaga Kota Tetap Nyaman dan Aman</h3>
                  <p>Kami percaya bahwa kota yang baik adalah kota yang mendengar warganya</p>
                </div>
              </div>
            </div>
            <div className="about-image-right">
              <div className="image-wrapper">
                <img src="working1.jpg" alt="City Road under construction"></img>
                <div className="overlay-text">
                  <h3>Laporkan Fasilitas Rusak</h3>
                  <p>Dengan Fasilicare pelaporan fasilitas jadi lebih cepat dan mudah</p>
                </div>
              </div>
              <div className="image-wrapper">
                <img src="fasilicare6.jpeg" alt=""></img>
                <div className="overlay-text">
                  <h3>Satu Suara, Satu Perubahan</h3>
                  <p>Dengan Fasilicare, laporan Anda menjadi solusi nyata.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="services-section">
        <div className="services" id="services">
          <div className="services-container">
            <div className="services-header">
              <h1>
                What You Can Do with <span className="highlight">Fasilicare</span>
              </h1>
            </div>
            <div className="service-card-container">
              <div className="service-card" style={{ backgroundImage: "url('reporting.jpg')" }}>
                <div className="card-overlay">
                  <h2>Pelaporan Fasilitas</h2>
                  <p>Laporkan fasilitas umum yang rusak atau tidak berfungsi dengan baik.</p>
                </div>
              </div>
              <div className="service-card" style={{ backgroundImage: "url('monitoring.jpg')" }}>
                <div className="card-overlay">
                  <h2>Monitoring</h2>
                  <p>Tim kami akan memantau laporan Anda dan memberikan update secara berkala.</p>
                </div>
              </div>
              <div className="service-card" style={{ backgroundImage: "url('feedback.jpg')" }}>
                <div className="card-overlay">
                  <h2>Feedback</h2>
                  <p>Kami menghargai setiap masukan dari Anda untuk meningkatkan layanan kami.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="report-section" id="report">
        <div className="report-container">
          <div className="report-header">
            <p>Make Your Voice Heard</p>
            <h1>Take Your Action Now</h1>
            <h1>And Make Our City Better</h1>
          </div>
          <div className="report-button-container">
            <Link to="/report" className="report-button">
              Laporkan Sekarang
            </Link>
            {/* <a href="#report" className="report-button">
              Laporkan Sekarang
            </a> */}
          </div>
        </div>
      </section>
      <Footer></Footer>
    </div>
  );
}

export default LandingPage;
