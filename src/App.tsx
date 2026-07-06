import { useState, useEffect, useRef } from 'react';
import type { FormEvent } from 'react';
import { AgentService } from './services/agentService';
import salonInterior from './assets/salon_interior.jpg';
import haircutDetail from './assets/haircut_detail.jpg';
import bobStylist from './assets/bob_stylist.png';
import charlieStylist from './assets/charlie_stylist.png';

interface Message {
  sender: 'user' | 'agent';
  text: string;
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'agent',
      text: `Welcome to Tony & Guy Salon! 🌟 I am your AI Stylist Assistant.

I can help you:
1. 📅 **Book appointments** (with Alice, Bob, or Charlie)
2. ✂️ **List services & pricing** (Haircuts, Coloring, Manicures, Pedicures, Facials)
3. 👤 **Introduce our creative team**
4. 🧾 **Create price quotes & invoices**

What can I create or schedule for you today?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [connectionMode, setConnectionMode] = useState<'online' | 'mock'>('online');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const agentService = AgentService.getInstance();

  // Scroll chat to bottom when messages or typing state changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  // Periodically check if connection mode changed (e.g. after a message switches it)
  useEffect(() => {
    setConnectionMode(agentService.getConnectionMode());
  }, []);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add user message
    setMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    setIsTyping(true);

    try {
      // Send to AgentService (handles REST backend call or simulated local response)
      const reply = await agentService.sendMessage(textToSend);
      setMessages((prev) => [...prev, { sender: 'agent', text: reply }]);
    } catch (err) {
      console.error('Failed to get response', err);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'agent',
          text: 'Oops, I encountered a connection issue. I am running in local Demo Mode. How can I help you?'
        }
      ]);
    } finally {
      setIsTyping(false);
      setConnectionMode(agentService.getConnectionMode());
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input;
    setInput('');
    handleSendMessage(text);
  };

  const triggerBookingFlow = (promptText: string) => {
    setChatOpen(true);
    // Add a slight delay before sending the message to make the UI transition smooth
    setTimeout(() => {
      handleSendMessage(promptText);
    }, 400);
  };

  return (
    <div className="app-container">
      {/* Header Navigation */}
      <nav className="navbar">
        <a href="#home" className="nav-logo">
          <div className="logo-icon">T</div>
          TONY & GUY
        </a>
        
        <button 
          className="nav-toggle" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          ☰
        </button>

        <ul className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
          <li><a href="#home" onClick={() => setMobileMenuOpen(false)}>Home</a></li>
          <li><a href="#services" onClick={() => setMobileMenuOpen(false)}>Services</a></li>
          <li><a href="#team" onClick={() => setMobileMenuOpen(false)}>Creative Team</a></li>
          <li><a href="#contact" onClick={() => setMobileMenuOpen(false)}>Hours & Contact</a></li>
        </ul>
      </nav>

      {/* Hero Section */}
      <header id="home" className="hero" style={{ backgroundImage: `url(${salonInterior})` }}>
        <div className="hero-content">
          <p className="hero-subtitle">Est. Melbourne 1963</p>
          <h1 className="hero-title">Sculpting Your <em>Identity</em>.</h1>
          <p className="hero-desc">
            Experience premium British hairdressing and couture styling. Our elite stylists deliver 
            bespoke cuts, runway-inspired coloring, and deep scalp restructuring.
          </p>
          <button 
            className="btn-gold"
            onClick={() => triggerBookingFlow("I want to book an appointment")}
          >
            Book Appointment
          </button>
        </div>
      </header>

      {/* Services Section */}
      <section id="services">
        <h2 className="section-title">Signature <span>Services</span></h2>
        <div className="services-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          <div className="service-card">
            <div className="service-icon">✂️</div>
            <h3 className="service-name">Haircut & Styling</h3>
            <p className="service-desc">
              Professional precision haircut and custom styling to suit your unique look.
            </p>
            <div className="service-price-row">
              <span className="price-label">Starting at</span>
              <span className="price-value">$35</span>
            </div>
            <button 
              className="btn-gold" 
              style={{ width: '100%', marginTop: '20px', padding: '10px' }}
              onClick={() => triggerBookingFlow("I want to book a Haircut & Styling appointment")}
            >
              Book Cut
            </button>
          </div>

          <div className="service-card">
            <div className="service-icon">🎨</div>
            <h3 className="service-name">Hair Coloring</h3>
            <p className="service-desc">
              Bespoke coloring, highlights, and vibrant permanent shades applied by our master colorist.
            </p>
            <div className="service-price-row">
              <span className="price-label">Starting at</span>
              <span className="price-value">$85</span>
            </div>
            <button 
              className="btn-gold" 
              style={{ width: '100%', marginTop: '20px', padding: '10px' }}
              onClick={() => triggerBookingFlow("I want to book a Hair Coloring appointment")}
            >
              Book Color
            </button>
          </div>

          <div className="service-card">
            <div className="service-icon">💅</div>
            <h3 className="service-name">Manicure</h3>
            <p className="service-desc">
              Classic nail shaping, cuticle care, and professional polish or buffing for pristine hands.
            </p>
            <div className="service-price-row">
              <span className="price-label">Starting at</span>
              <span className="price-value">$25</span>
            </div>
            <button 
              className="btn-gold" 
              style={{ width: '100%', marginTop: '20px', padding: '10px' }}
              onClick={() => triggerBookingFlow("I want to book a Manicure appointment")}
            >
              Book Manicure
            </button>
          </div>

          <div className="service-card">
            <div className="service-icon">👣</div>
            <h3 className="service-name">Pedicure</h3>
            <p className="service-desc">
              Rejuvenating foot soak, scrub, nail shaping, and massage for complete foot relaxation.
            </p>
            <div className="service-price-row">
              <span className="price-label">Starting at</span>
              <span className="price-value">$40</span>
            </div>
            <button 
              className="btn-gold" 
              style={{ width: '100%', marginTop: '20px', padding: '10px' }}
              onClick={() => triggerBookingFlow("I want to book a Pedicure appointment")}
            >
              Book Pedicure
            </button>
          </div>

          <div className="service-card">
            <div className="service-icon">✨</div>
            <h3 className="service-name">Facial & Skin Care</h3>
            <p className="service-desc">
              Deep cleansing, exfoliating, and hydrating facial treatment to restore natural skin radiance.
            </p>
            <div className="service-price-row">
              <span className="price-label">Starting at</span>
              <span className="price-value">$60</span>
            </div>
            <button 
              className="btn-gold" 
              style={{ width: '100%', marginTop: '20px', padding: '10px' }}
              onClick={() => triggerBookingFlow("I want to book a Facial & Skin Care appointment")}
            >
              Book Facial
            </button>
          </div>
        </div>
      </section>

      {/* Stylists Section */}
      <section id="team" style={{ backgroundColor: 'var(--color-bg-secondary)', width: '100vw', maxWidth: 'none', paddingLeft: 'calc((100vw - 1200px)/2 + 20px)', paddingRight: 'calc((100vw - 1200px)/2 + 20px)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 className="section-title">Creative <span>Elite Team</span></h2>
          <div className="stylists-container">
            <div className="stylist-card">
              <div className="stylist-img-container">
                <img src={bobStylist} alt="Bob Jones - Styling Specialist" className="stylist-image" />
                <div className="stylist-overlay"></div>
              </div>
              <div className="stylist-bio">
                <span className="stylist-specialty">Stylist</span>
                <h3 className="stylist-name">Bob Jones</h3>
                <p className="stylist-quote">
                  "Hair is structural. I shape contours to highlight your natural features and construct architectural volume."
                </p>
                <button 
                  className="btn-gold" 
                  style={{ width: '100%', marginTop: '20px', padding: '10px 15px', fontSize: '0.8rem' }}
                  onClick={() => triggerBookingFlow("I want to book an appointment with Bob")}
                >
                  Book with Bob
                </button>
              </div>
            </div>

            <div className="stylist-card">
              <div className="stylist-img-container">
                <img src={haircutDetail} alt="Alice Smith - Color Master" className="stylist-image" style={{ filter: 'hue-rotate(60deg)' }} />
                <div className="stylist-overlay"></div>
              </div>
              <div className="stylist-bio">
                <span className="stylist-specialty">Master Stylist & Colorist</span>
                <h3 className="stylist-name">Alice Smith</h3>
                <p className="stylist-quote">
                  "Color and styling are my canvas. I design bespoke cuts and shades that illuminate your personality."
                </p>
                <button 
                  className="btn-gold" 
                  style={{ width: '100%', marginTop: '20px', padding: '10px 15px', fontSize: '0.8rem' }}
                  onClick={() => triggerBookingFlow("I want to book a session with Alice")}
                >
                  Book with Alice
                </button>
              </div>
            </div>

            <div className="stylist-card">
              <div className="stylist-img-container">
                <img src={charlieStylist} alt="Charlie Brown - Spa Specialist" className="stylist-image" style={{ filter: 'hue-rotate(240deg)' }} />
                <div className="stylist-overlay"></div>
              </div>
              <div className="stylist-bio">
                <span className="stylist-specialty">Esthetician & Nail Specialist</span>
                <h3 className="stylist-name">Charlie Brown</h3>
                <p className="stylist-quote">
                  "Relax and rejuvenate. I pamper your skin and nails with absolute care and premium organic treatments."
                </p>
                <button 
                  className="btn-gold" 
                  style={{ width: '100%', marginTop: '20px', padding: '10px 15px', fontSize: '0.8rem' }}
                  onClick={() => triggerBookingFlow("I want to book an appointment with Charlie")}
                >
                  Book with Charlie
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact">
        <h2 className="section-title">Hours & <span>Location</span></h2>
        <div className="contact-container">
          <div className="contact-info">
            <div className="contact-item">
              <div className="contact-icon">📍</div>
              <div className="contact-details">
                <h3>Our Address</h3>
                <p>161 Collins St, Melbourne VIC 3000, Australia</p>
              </div>
            </div>
            
            <div className="contact-item">
              <div className="contact-icon">🕒</div>
              <div className="contact-details">
                <h3>Opening Hours</h3>
                <p>Monday - Sunday: 9:00 AM – 6:00 PM</p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">📞</div>
              <div className="contact-details">
                <h3>Contact Info</h3>
                <p>Phone: +44 20 7409 2617</p>
                <p>Email: appointments@tonyguy.com</p>
              </div>
            </div>
          </div>

          <div className="map-placeholder">
            <div className="map-text">
              <i>🗺️</i>
              <h3>Collins Street, Melbourne</h3>
              <p>Map view is filter-locked in Noir mode.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <h3 className="footer-logo">TONY & GUY</h3>
        <p className="footer-copy">© 2026 Tony & Guy Salon. For demonstration purposes only. Powered by Google ADK AI Agent.</p>
      </footer>

      {/* Floating Chat Widget */}
      <div className="chat-widget">
        {chatOpen && (
          <div className="chat-box">
            <div className="chat-header">
              <div className="chat-header-info">
                <div className="chat-agent-avatar">AI</div>
                <div className="chat-agent-meta">
                  <span className="chat-agent-name">Stylist Assistant</span>
                  <div className="chat-status-badge">
                    <span className={`status-dot ${connectionMode}`}></span>
                    {connectionMode === 'online' ? 'Agent Online' : 'Local Demo Mode'}
                  </div>
                </div>
              </div>
              <button className="chat-close-btn" onClick={() => setChatOpen(false)}>×</button>
            </div>

            <div className="chat-messages">
              {messages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`chat-msg ${msg.sender}`}
                  dangerouslySetInnerHTML={{ 
                    __html: msg.text.replace(
                      /\[([^\]]+)\]\(([^)]+)\)/g, 
                      '<a href="$2" target="_blank">$1</a>'
                    ).replace(/\n/g, '<br/>') 
                  }}
                />
              ))}
              
              {isTyping && (
                <div className="typing-indicator">
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                  <span className="typing-dot"></span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
              <form onSubmit={onSubmit} className="chat-form">
                <input
                  type="text"
                  className="chat-input"
                  placeholder="Ask about booking, prices, invoices..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isTyping}
                />
                <button 
                  type="submit" 
                  className="chat-send-btn"
                  disabled={isTyping}
                >
                  ➤
                </button>
              </form>
            </div>
          </div>
        )}

        <button 
          className="chat-fab" 
          onClick={() => setChatOpen(!chatOpen)}
          aria-label="Toggle chat assistant"
        >
          💬
        </button>
      </div>
    </div>
  );
}
