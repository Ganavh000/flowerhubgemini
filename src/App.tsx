import React, { useState, useRef, useEffect } from 'react';
import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import './App.css';

interface Garland {
  id: number;
  name: string;
  image: string;
  category: 'daily' | 'bridal' | 'temple';
}

const ALL_GARLANDS: Garland[] = [
  { id: 1, name: 'Marigold Delight', image: 'https://images.unsplash.com/photo-1596199050105-6d5d32222916?q=80&w=400&auto=format&fit=crop', category: 'daily' },
  { id: 2, name: 'Jasmine Fragrance', image: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?q=80&w=400&auto=format&fit=crop', category: 'daily' },
  { id: 3, name: 'Royal Rose Bridal', image: 'https://images.unsplash.com/photo-1562690862-30bb54a65b4f?q=80&w=400&auto=format&fit=crop', category: 'bridal' },
  { id: 4, name: 'Muhurtham Special', image: 'https://images.unsplash.com/photo-1583321500900-82807e458f3c?q=80&w=400&auto=format&fit=crop', category: 'bridal' },
  { id: 5, name: 'Temple Veni', image: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?q=80&w=400&auto=format&fit=crop', category: 'temple' },
];

function App() {
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [selectedGarland, setSelectedGarland] = useState<Garland | null>(null);
  const [garlandPos, setGarlandPos] = useState({ x: 50, y: 50, scale: 1 });
  const [activeSection, setActiveSection] = useState<'home' | 'gallery' | 'bridal' | 'matcher' | 'about' | 'contact'>('home');
  const [isDetecting, setIsDetecting] = useState(false);
  
  const photoRef = useRef<HTMLImageElement>(null);
  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);

  // Initialize MediaPipe Pose Landmarker
  useEffect(() => {
    const initPose = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );
      poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
          delegate: "GPU"
        },
        runningMode: "IMAGE",
        numPoses: 1
      });
    };
    initPose();
  }, []);

  const detectShoulders = async () => {
    if (!poseLandmarkerRef.current || !photoRef.current) return;
    
    setIsDetecting(true);
    const result = await poseLandmarkerRef.current.detect(photoRef.current);
    
    if (result.landmarks && result.landmarks[0]) {
      const leftShoulder = result.landmarks[0][11];
      const rightShoulder = result.landmarks[0][12];
      
      // Calculate center point between shoulders
      const centerX = (leftShoulder.x + rightShoulder.x) / 2 * 100;
      const centerY = (leftShoulder.y + rightShoulder.y) / 2 * 100;
      
      // Calculate width based on shoulder distance
      const shoulderDist = Math.abs(leftShoulder.x - rightShoulder.x);
      const newScale = shoulderDist * 2.5; // Multiplier for garland size
      
      setGarlandPos({ x: centerX, y: centerY + 10, scale: newScale });
    }
    setIsDetecting(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUserPhoto(event.target?.result as string);
        setActiveSection('matcher');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="app-container">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-logo" onClick={() => setActiveSection('home')}>Flower hub</div>
        <div className="nav-links">
          <button onClick={() => setActiveSection('gallery')}>Daily Wear</button>
          <button onClick={() => setActiveSection('bridal')}>Bridal & Events</button>
          <button onClick={() => setActiveSection('matcher')}>Garland Matcher</button>
          <button onClick={() => setActiveSection('about')}>Our Story</button>
          <button onClick={() => setActiveSection('contact')}>Contact</button>
        </div>
      </nav>

      {/* Hero Section */}
      {activeSection === 'home' && (
        <>
          <header className="hero">
            <div className="hero-particles">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="floating-petal"></div>
              ))}
            </div>
            <div className="hero-content">
              <h1>Authentic Chennai Floral Artistry</h1>
              <p>Bringing the fragrance of tradition to your doorstep since 1995.</p>
              <div className="hero-buttons">
                <button className="primary-btn" onClick={() => setActiveSection('bridal')}>Explore Bridal Sets</button>
                <label className="secondary-btn">
                  Virtual Try-On
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
                </label>
              </div>
            </div>
          </header>
          <section className="highlights">
            <div className="highlight-card">
              <h3>Fresh Daily</h3>
              <p>Flowers sourced every morning from Koyambedu market.</p>
            </div>
            <div className="highlight-card">
              <h3>Custom Designs</h3>
              <p>We craft garlands specifically for your height and outfit.</p>
            </div>
            <div className="highlight-card">
              <h3>Fast Delivery</h3>
              <p>Same-day delivery across all areas in Chennai.</p>
            </div>
          </section>
        </>
      )}

      {/* Gallery Section */}
      {activeSection === 'gallery' && (
        <section className="page-section">
          <h2>Daily Fragrance</h2>
          <div className="gallery-grid">
            {ALL_GARLANDS.filter(g => g.category !== 'bridal').map(garland => (
              <div key={garland.id} className="gallery-item">
                <img src={garland.image} alt={garland.name} />
                <div className="item-info">
                  <h3>{garland.name}</h3>
                  <button className="try-on-btn" onClick={() => {
                    setSelectedGarland(garland);
                    setActiveSection('matcher');
                  }}>Try This On</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bridal Section */}
      {activeSection === 'bridal' && (
        <section className="page-section bridal-theme">
          <div className="section-header">
            <h2>Bridal & Event Collections</h2>
            <p>Elegant Muhurtham sets and venue decor for your big day.</p>
          </div>
          <div className="gallery-grid">
            {ALL_GARLANDS.filter(g => g.category === 'bridal').map(garland => (
              <div key={garland.id} className="gallery-item bridal-item">
                <img src={garland.image} alt={garland.name} />
                <div className="item-info">
                  <h3>{garland.name}</h3>
                  <p>Hand-woven with premium roses and orchid petals.</p>
                  <button className="try-on-btn" onClick={() => {
                    setSelectedGarland(garland);
                    setActiveSection('matcher');
                  }}>Virtual Try-On</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Garland Matcher Section */}
      {activeSection === 'matcher' && (
        <section className="matcher-section">
          <h2>AI Garland Matcher</h2>
          <div className="matcher-alerts">
            <p className="privacy-note">🔒 Your photos are processed locally and NOT stored on any server.</p>
            <p className="tip-note">💡 <strong>AI Tip:</strong> Click <strong>"Auto-Align"</strong> to automatically place the garland on your shoulders!</p>
          </div>
          <div className="matcher-container">
            <div className="upload-controls">
              {!userPhoto ? (
                <div className="upload-placeholder">
                  <p>Upload your photo to see how a garland looks on you!</p>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} />
                </div>
              ) : (
                <div className="canvas-wrapper">
                  <div className="photo-display">
                    <img 
                      ref={photoRef}
                      src={userPhoto} 
                      alt="User uploaded" 
                      className="base-photo"
                      onLoad={detectShoulders}
                    />
                    {selectedGarland && (
                      <img 
                        src={selectedGarland.image} 
                        alt="Selected Garland" 
                        className="overlay-garland"
                        style={{ 
                          left: `${garlandPos.x}%`, 
                          top: `${garlandPos.y}%`,
                          width: `${garlandPos.scale * 600}px`,
                          transform: `translate(-50%, -50%)`
                        }}
                      />
                    )}
                    {isDetecting && <div className="ai-scanning">AI Scanning Shoulders...</div>}
                  </div>
                  <div className="adjust-controls">
                    <button className="auto-btn" onClick={detectShoulders} disabled={isDetecting}>
                      {isDetecting ? 'Detecting...' : '✨ Auto-Align Now'}
                    </button>
                    <label>Manual X: <input type="range" min="0" max="100" value={garlandPos.x} onChange={e => setGarlandPos({...garlandPos, x: Number(e.target.value)})} /></label>
                    <label>Manual Y: <input type="range" min="0" max="100" value={garlandPos.y} onChange={e => setGarlandPos({...garlandPos, y: Number(e.target.value)})} /></label>
                    <label>Scale: <input type="range" min="0.1" max="2" step="0.1" value={garlandPos.scale} onChange={e => setGarlandPos({...garlandPos, scale: Number(e.target.value)})} /></label>
                  </div>
                </div>
              )}
            </div>
            <div className="garland-selector">
              <h3>Select a Garland</h3>
              <div className="selector-grid">
                {ALL_GARLANDS.map(garland => (
                  <div 
                    key={garland.id} 
                    className={`selector-item ${selectedGarland?.id === garland.id ? 'active' : ''}`}
                    onClick={() => setSelectedGarland(garland)}
                  >
                    <img src={garland.image} alt={garland.name} />
                    <span>{garland.name}</span>
                  </div>
                ))}
              </div>
              {userPhoto && <button className="reset-btn" onClick={() => setUserPhoto(null)}>Change Photo</button>}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      {activeSection === 'about' && (
        <section className="page-section about-section">
          <div className="about-content">
            <h2>Our Story</h2>
            <p>For over 25 years, <strong>Flower hub</strong> has been a cornerstone of floral tradition in the heart of Chennai. What started as a small stall near the Mylapore temple has grown into a premier destination for bridal and ceremonial garlands.</p>
            <p>Our artisans are master weavers who understand the nuances of flower longevity and aesthetic balance. We believe every garland tells a story of tradition, love, and celebration.</p>
            <div className="care-tips">
              <h3>Floral Care Tips</h3>
              <ul>
                <li>Keep garlands in a cool, shaded place.</li>
                <li>Mist lightly with cool water every 4 hours.</li>
                <li>Wrap in a banana leaf or damp cotton cloth for overnight storage.</li>
                <li>Avoid direct contact with perfumes or strong sprays.</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      {activeSection === 'contact' && (
        <section className="page-section contact-section">
          <h2>Visit Our Shop</h2>
          <div className="contact-grid">
            <div className="contact-info">
              <h3>Get In Touch</h3>
              <p>📍 No. 45, Flower Bazaar St, Chennai - 600001</p>
              <p>📞 +91 98765 43210</p>
              <p>⏰ Open Daily: 6:00 AM - 9:00 PM</p>
              <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="whatsapp-btn">Chat on WhatsApp</a>
            </div>
            <div className="contact-map">
              <div className="map-animation-container">
                <div className="flower-loader">
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="center"></div>
                </div>
                <p className="animation-text">Located in the Heart of Chennai</p>
                <div className="location-pulse"></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">Flower hub</div>
          <p>© 2026 Flower hub Flower Shop. Handcrafted with love in Chennai.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
