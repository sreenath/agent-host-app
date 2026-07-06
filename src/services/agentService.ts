export class AgentService {
  private static instance: AgentService | null = null;
  private connectionMode: 'online' | 'mock' = 'online';
  private appName = 'book_and_bill_agent';
  private userId: string;
  private sessionId: string | null = null;
  private backendUrl = 'http://localhost:8000';

  private constructor() {
    // Generate a stable user ID for the session
    if (typeof window !== 'undefined' && window.localStorage) {
      this.userId = localStorage.getItem('agent_user_id') || `user_${Math.random().toString(36).substring(2, 11)}`;
      localStorage.setItem('agent_user_id', this.userId);
    } else {
      this.userId = 'test_user';
    }
  }

  public static getInstance(): AgentService {
    if (!AgentService.instance) {
      AgentService.instance = new AgentService();
    }
    return AgentService.instance;
  }

  public getConnectionMode(): 'online' | 'mock' {
    return this.connectionMode;
  }

  public setConnectionMode(mode: 'online' | 'mock'): void {
    this.connectionMode = mode;
  }

  public getSessionId(): string | null {
    return this.sessionId;
  }

  public getUserId(): string {
    return this.userId;
  }

  /**
   * Initializes a session with the ADK backend
   */
  private async ensureSession(): Promise<string> {
    console.log('#############',)
    if (this.sessionId) return this.sessionId;

    const url = `${this.backendUrl}/apps/${this.appName}/users/${this.userId}/sessions`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    console.log('#############', response)

    if (!response.ok) {
      throw new Error(`Failed to create session: ${response.statusText}`);
    }

    const data = await response.json();
    this.sessionId = data.id;
    return this.sessionId!;
  }

  /**
   * Sends a user query to the agent (either live backend or mock fallback)
   */
  public async sendMessage(text: string): Promise<string> {
    if (this.connectionMode === 'mock') {
      return this.sendMockMessage(text);
    }

    try {
      const sessionId = await this.ensureSession();
      const url = `${this.backendUrl}/run`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appName: this.appName,
          userId: this.userId,
          sessionId: sessionId,
          newMessage: {
            role: 'user',
            parts: [{ text }]
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Agent run failed: ${response.statusText}`);
      }

      const events = await response.json();
      if (!Array.isArray(events)) {
        throw new Error('Invalid response format from agent server');
      }

      // Extract model response parts
      const modelTexts: string[] = [];
      for (const event of events) {
        if (event.content && event.content.parts) {
          const role = event.content.role;
          // Accept messages from 'model' or from other agent names
          if (role === 'model' || event.author?.includes('agent')) {
            const partText = event.content.parts.map((p: any) => p.text || '').join('');
            if (partText) {
              modelTexts.push(partText);
            }
          }
        }
      }

      if (modelTexts.length > 0) {
        return modelTexts.join('\n\n');
      }

      return 'I received your request, but was unable to formulate a response. How else can I assist you?';
    } catch (error) {
      console.warn('ADK Agent server connection failed. Switching to Local Demo Mode.', error);
      this.connectionMode = 'mock';
      return this.sendMockMessage(text);
    }
  }

  /**
   * Formulates a realistic mock response for demo offline purposes
   */
  private async sendMockMessage(text: string): Promise<string> {
    // Add brief typing delay simulation
    await new Promise((resolve) => setTimeout(resolve, 600));

    const normalizedText = text.toLowerCase();

    // Greeting
    if (normalizedText.trim() === '' || normalizedText.includes('hello') || normalizedText.includes('hi') || normalizedText.includes('hey')) {
      return `Welcome to Tony & Guy Saloon! 🌟 I am your AI Stylist Assistant.

I can help you:
1. 📅 **Book appointments** (with Alice, Bob, or Charlie)
2. ✂️ **List services & pricing** (Haircuts, Coloring, Manicures, Pedicures, Facials)
3. 👤 **Introduce our creative team**
4. 🧾 **Create price quotes & invoices**

What can I create or schedule for you today?`;
    }

    // Services/Pricing
    if (normalizedText.includes('service') || normalizedText.includes('price') || normalizedText.includes('pricing') || normalizedText.includes('cost') || normalizedText.includes('how much') || normalizedText.includes('menu')) {
      return `Here is our current service menu & pricing:

💇‍♂️ **Hair Services**
- Haircut & Styling: $35 (30 mins)
- Hair Coloring: $85 (90 mins)

💅 **Nail Services**
- Manicure: $25 (30 mins)
- Pedicure: $40 (45 mins)

✨ **Skin Care**
- Facial & Skin Care: $60 (60 mins)

Would you like to book a slot for any of these treatments?`;
    }

    // Stylists
    if (normalizedText.includes('stylist') || normalizedText.includes('team') || normalizedText.includes('who works') || normalizedText.includes('alice') || normalizedText.includes('bob') || normalizedText.includes('charlie')) {
      return `Meet our creative styling team:

👩‍🎨 **Alice Smith** (Master Stylist & Colorist)
- Specialties: Haircut & Styling, Hair Coloring
- *\"Color and styling are my canvas. I design bespoke cuts and shades that illuminate your personality.\"*

👨‍🎨 **Bob Jones** (Stylist)
- Specialty: Haircut & Styling
- *\"Hair is structural. I shape contours to highlight your natural features.\"*

👨‍⚕️ **Charlie Brown** (Esthetician & Nail Specialist)
- Specialties: Manicure, Pedicure, Facial & Skin Care
- *\"Relax and rejuvenate. I pamper your skin and nails with absolute care.\"*

Let me know if you would like to book a session with a specific stylist!`;
    }

    // Booking appointment
    if (normalizedText.includes('book') || normalizedText.includes('appointment') || normalizedText.includes('reserve') || normalizedText.includes('schedule') || normalizedText.includes('slot')) {
      return `I would be happy to check availability and book an appointment for you!

To coordinate the booking, could you please provide:
1. **Your Full Name** and **Phone Number**
2. **The Service** you would like (e.g., Haircut & Styling, Hair Coloring)
3. **Preferred Stylist** (Alice, Bob, or Charlie)
4. **Target Date & Time** (We operate Monday–Sunday, 9:00 AM – 6:00 PM)

Once you provide these details, I will check the slot availability and confirm!`;
    }

    // Invoices / billing
    if (normalizedText.includes('invoice') || normalizedText.includes('bill') || normalizedText.includes('billing') || normalizedText.includes('receipt') || normalizedText.includes('quote')) {
      return `🧾 **Quote & Invoice Specialist Mode**

I have simulated a quote statement for you:
- **Client**: Demo Guest
- **Salon**: Tony & Guy Saloon
- **Estimated Service**: Haircut & Styling & Hair Coloring
- **Total Estimated Cost**: $120.00

You can download your mock PDF estimate statement here:
[Download Sample Invoice PDF](C:/capstone-project/book-and-bill/data/sample_invoice.pdf)

*(Note: In online mode, this PDF is generated dynamically using our PDFKit tool and saved to your storage backend!)*`;
    }

    // Fallback response
    return `Thank you for details! Since I am currently operating in **Local Demo Mode** (as the ADK backend server is offline), I cannot modify the database directly.

However, once you start the ADK agent server (` + '`npm run dev` in the book-and-bill folder' + `), I will connect instantly and perform real-time slot checking, appointment reservation, and PDF invoice generation!`;
  }
}
