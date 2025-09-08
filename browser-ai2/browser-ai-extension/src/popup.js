class BrowserAIExtension {
  constructor() {
    this.isListening = false;
    this.settings = {
      llmProvider: 'openai',
      apiKey: '',
      continuousConversation: false,
      voiceWakeWord: false,
      wakeWord: 'Browser AI',
      darkMode: false
    };
    this.conversationHistory = [];
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.bindEvents();
    this.displayWelcomeMessage();
    this.applyDarkMode(); // Apply dark mode based on settings
  }

  applyDarkMode() {
    const body = document.body;
    if (this.settings.darkMode) {
      body.classList.add('dark');
    } else {
      body.classList.remove('dark');
    }
  }

  toggleDarkMode() {
    this.settings.darkMode = !this.settings.darkMode;
    this.applyDarkMode();
    this.saveSettings();
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['aiSettings']);
      if (result.aiSettings) {
        this.settings = { ...this.settings, ...result.aiSettings };
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  async saveSettings() {
    try {
      await chrome.storage.sync.set({ aiSettings: this.settings });
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  bindEvents() {
    // Command input events
    const commandInput = document.getElementById('command-input');
    const sendBtn = document.getElementById('send-btn');
    const voiceBtn = document.getElementById('voice-btn');
    
    commandInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.handleCommand(commandInput.value);
        commandInput.value = '';
      }
    });
    
    sendBtn.addEventListener('click', () => {
      if (commandInput.value.trim()) {
        this.handleCommand(commandInput.value);
        commandInput.value = '';
      }
    });
    
    voiceBtn.addEventListener('click', () => {
      this.toggleVoiceInput();
    });
    
    // Settings events
    const settingsBtn = document.getElementById('settings-btn');
    const closeSettingsBtn = document.getElementById('close-settings');
    const saveSettingsBtn = document.getElementById('save-settings');
    
    settingsBtn.addEventListener('click', () => {
      this.openSettings();
    });
    
    closeSettingsBtn.addEventListener('click', () => {
      this.closeSettings();
    });
    
    saveSettingsBtn.addEventListener('click', () => {
      this.saveSettingsFromUI();
    });
    
    // Add event listener for dark mode toggle
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    darkModeToggle.addEventListener('click', () => {
      this.toggleDarkMode();
    });
  }

  displayWelcomeMessage() {
    this.addMessage('ai', 'Hello! I\'m your Browser AI Assistant. How can I help you today?');
  }

  addMessage(sender, text) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    messageDiv.classList.add(sender === 'user' ? 'user-message' : 'ai-message');
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  addProcessingIndicator() {
    const chatMessages = document.getElementById('chat-messages');
    const indicatorDiv = document.createElement('div');
    indicatorDiv.classList.add('message', 'ai-message');
    indicatorDiv.id = 'processing-indicator';
    indicatorDiv.innerHTML = '<div class="processing-indicator"></div> Processing your request...';
    chatMessages.appendChild(indicatorDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  removeProcessingIndicator() {
    const indicator = document.getElementById('processing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  async handleCommand(command) {
    if (!command.trim()) return;
    
    // Add user message to chat
    this.addMessage('user', command);
    
    // Add processing indicator
    this.addProcessingIndicator();
    
    // Add to conversation history if continuous conversation is enabled
    if (this.settings.continuousConversation) {
      this.conversationHistory.push({ role: 'user', content: command });
    }
    
    try {
      // In a real implementation, this would call the AI API
      // For now, we'll simulate a response
      const response = await this.getAIResponse(command);
      
      // Remove processing indicator
      this.removeProcessingIndicator();
      
      // Add AI response to chat
      this.addMessage('ai', response);
      
      // Add to conversation history if continuous conversation is enabled
      if (this.settings.continuousConversation) {
        this.conversationHistory.push({ role: 'assistant', content: response });
      }
    } catch (error) {
      this.removeProcessingIndicator();
      this.addMessage('ai', 'Sorry, I encountered an error processing your request.');
      console.error('Error processing command:', error);
    }
  }

  async getAIResponse(command) {
    // This is a placeholder implementation
    // In a real implementation, this would call the selected LLM API
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simple command handling for demo purposes
    if (command.toLowerCase().includes('hello') || command.toLowerCase().includes('hi')) {
      return "Hello there! How can I assist you today?";
    } else if (command.toLowerCase().includes('youtube')) {
      return "I can help you with YouTube. Would you like me to open YouTube or search for something specific?";
    } else if (command.toLowerCase().includes('search')) {
      const match = command.match(/search for (.+)/i);
      if (match) {
        return `I'll search for "${match[1]}". Would you like me to open Google or another search engine?`;
      }
      return "What would you like me to search for?";
    } else if (command.toLowerCase().includes('play')) {
      return "I can help you play media. Are you looking to play a video, music, or something else?";
    } else if (command.toLowerCase().includes('volume')) {
      return "I can adjust the volume for you. Would you like to increase or decrease the volume?";
    } else {
      return "I understand your command. In a full implementation, I would execute this action for you. For now, this is a demonstration of how the assistant would work.";
    }
  }

  toggleVoiceInput() {
    const voiceBtn = document.getElementById('voice-btn');
    
    if (!this.isListening) {
      // Start listening
      this.isListening = true;
      voiceBtn.style.color = '#4a6cf7';
      
      // Check if speech recognition is supported
      if ('webkitSpeechRecognition' in window) {
        this.startSpeechRecognition();
      } else {
        this.addMessage('ai', 'Speech recognition is not supported in your browser. Please try Chrome or Edge.');
        this.isListening = false;
        voiceBtn.style.color = '';
      }
    } else {
      // Stop listening
      this.isListening = false;
      voiceBtn.style.color = '';
      if (this.recognition) {
        this.recognition.stop();
      }
    }
  }

  startSpeechRecognition() {
    this.recognition = new webkitSpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';
    
    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      document.getElementById('command-input').value = transcript;
      this.handleCommand(transcript);
      this.isListening = false;
      document.getElementById('voice-btn').style.color = '';
    };
    
    this.recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      this.addMessage('ai', 'Sorry, I couldn\'t understand that. Please try again.');
      this.isListening = false;
      document.getElementById('voice-btn').style.color = '';
    };
    
    this.recognition.onend = () => {
      this.isListening = false;
      document.getElementById('voice-btn').style.color = '';
    };
    
    this.recognition.start();
  }

  openSettings() {
    const settingsPanel = document.getElementById('settings-panel');
    settingsPanel.classList.remove('hidden');
    
    // Populate settings form
    document.getElementById('llm-provider').value = this.settings.llmProvider;
    document.getElementById('api-key').value = this.settings.apiKey;
    document.getElementById('continuous-conversation').checked = this.settings.continuousConversation;
    document.getElementById('voice-wake-word').checked = this.settings.voiceWakeWord;
    document.getElementById('wake-word').value = this.settings.wakeWord;
  }

  closeSettings() {
    const settingsPanel = document.getElementById('settings-panel');
    settingsPanel.classList.add('hidden');
  }

  async saveSettingsFromUI() {
    this.settings.apiUrl = document.getElementById('api-url').value;
    this.settings.apiKey = document.getElementById('api-key').value;
    this.settings.continuousConversation = document.getElementById('continuous-conversation').checked;
    this.settings.voiceWakeWord = document.getElementById('voice-wake-word').checked;
    this.settings.wakeWord = document.getElementById('wake-word').value;
    
    this.saveSettings();
    this.closeSettings();
    this.addMessage('ai', 'Settings saved successfully!');
  }
}

// Initialize the extension when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new BrowserAIExtension();
});