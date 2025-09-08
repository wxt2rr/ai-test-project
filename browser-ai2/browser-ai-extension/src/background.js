class BackgroundService {
  constructor() {
    this.settings = {
      voiceWakeWord: false,
      wakeWord: 'Browser AI'
    };
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.setupVoiceWakeWord();
    this.setupMessageListener();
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

  setupVoiceWakeWord() {
    // Listen for changes to settings
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'sync' && changes.aiSettings) {
        this.settings = { ...this.settings, ...changes.aiSettings.newValue };
        // Re-setup voice wake word if settings changed
        // In a full implementation, you would re-initialize the wake word detection
      }
    });
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'executeCommand') {
        this.executeCommand(request.command)
          .then(result => sendResponse({ success: true, result }))
          .catch(error => sendResponse({ success: false, error: error.message }));
        return true; // Keep message channel open for async response
      } else if (request.action === 'getCurrentTab') {
        this.getCurrentTab()
          .then(tab => sendResponse({ success: true, tab }))
          .catch(error => sendResponse({ success: false, error: error.message }));
        return true;
      }
    });
  }

  async executeCommand(command) {
    // This is where we would implement the actual browser command execution
    // For now, we'll just log the command
    console.log('Executing command:', command);
    
    // Example commands that would be implemented:
    switch (command.type) {
      case 'openUrl':
        return await this.openUrl(command.url);
      case 'search':
        return await this.performSearch(command.query, command.engine);
      case 'playMedia':
        return await this.playMedia();
      case 'adjustVolume':
        return await this.adjustVolume(command.direction, command.amount);
      default:
        throw new Error(`Unknown command type: ${command.type}`);
    }
  }

  async getCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
  }

  async openUrl(url) {
    // Implementation would go here
    console.log(`Opening URL: ${url}`);
    // In a real implementation:
    // await chrome.tabs.create({ url });
    return `Opened ${url}`;
  }

  async performSearch(query, engine = 'google') {
    // Implementation would go here
    console.log(`Searching for: ${query} using ${engine}`);
    // In a real implementation:
    // const searchUrl = `https://www.${engine}.com/search?q=${encodeURIComponent(query)}`;
    // await chrome.tabs.create({ url: searchUrl });
    return `Searched for "${query}" using ${engine}`;
  }

  async playMedia() {
    // Implementation would go here
    console.log('Playing media');
    // This would require content script interaction
    return 'Playing media';
  }

  async adjustVolume(direction, amount) {
    // Implementation would go here
    console.log(`Adjusting volume ${direction} by ${amount}`);
    // This would require content script interaction
    return `Adjusted volume ${direction} by ${amount}%`;
  }
}

// Initialize the background service
const backgroundService = new BackgroundService();

// Listen for extension icon clicks
chrome.action.onClicked.addListener((tab) => {
  // Open popup when extension icon is clicked
  // Note: In Manifest V3, this doesn't directly open the popup
  // The popup opens automatically when the icon is clicked
  console.log('Extension icon clicked');
});