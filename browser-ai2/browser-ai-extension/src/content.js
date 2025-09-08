// Content script for interacting with web pages
// This script is injected into web pages to interact with DOM elements

console.log('Browser AI Extension content script loaded');

class ContentScript {
  constructor() {
    this.init();
  }

  init() {
    // Listen for messages from the background script or popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'getPageInfo') {
        const pageInfo = this.getPageInfo();
        sendResponse({ success: true, pageInfo });
      } else if (request.action === 'clickElement') {
        this.clickElement(request.selector)
          .then(result => sendResponse({ success: true, result }))
          .catch(error => sendResponse({ success: false, error: error.message }));
        return true; // Keep message channel open for async response
      } else if (request.action === 'getElementByDescription') {
        this.getElementByDescription(request.description)
          .then(elementInfo => sendResponse({ success: true, elementInfo }))
          .catch(error => sendResponse({ success: false, error: error.message }));
        return true;
      }
    });
  }

  getPageInfo() {
    return {
      title: document.title,
      url: window.location.href,
      domain: window.location.hostname,
      description: document.querySelector('meta[name="description"]')?.content || '',
      keywords: document.querySelector('meta[name="keywords"]')?.content || '',
      language: document.documentElement.lang || 'unknown',
      favicon: document.querySelector('link[rel="icon"]')?.href || ''
    };
  }

  async clickElement(selector) {
    const element = document.querySelector(selector);
    if (!element) {
      throw new Error(`Element with selector "${selector}" not found`);
    }
    
    element.click();
    return `Clicked element with selector "${selector}"`;
  }

  async getElementByDescription(description) {
    // This is a simplified implementation
    // A full implementation would use more sophisticated element detection
    
    // Try to find elements that match the description
    const lowerDesc = description.toLowerCase();
    
    // Look for buttons
    if (lowerDesc.includes('button')) {
      const buttons = Array.from(document.querySelectorAll('button, [role="button"]'));
      for (const button of buttons) {
        if (button.textContent.toLowerCase().includes(lowerDesc) || 
            button.getAttribute('aria-label')?.toLowerCase().includes(lowerDesc)) {
          return this.getElementInfo(button);
        }
      }
    }
    
    // Look for links
    if (lowerDesc.includes('link')) {
      const links = Array.from(document.querySelectorAll('a'));
      for (const link of links) {
        if (link.textContent.toLowerCase().includes(lowerDesc) || 
            link.getAttribute('aria-label')?.toLowerCase().includes(lowerDesc)) {
          return this.getElementInfo(link);
        }
      }
    }
    
    // Look for form elements
    if (lowerDesc.includes('input') || lowerDesc.includes('field')) {
      const inputs = Array.from(document.querySelectorAll('input, textarea, select'));
      for (const input of inputs) {
        if (input.placeholder?.toLowerCase().includes(lowerDesc) || 
            input.getAttribute('aria-label')?.toLowerCase().includes(lowerDesc)) {
          return this.getElementInfo(input);
        }
      }
    }
    
    // Generic search
    const allElements = Array.from(document.querySelectorAll('*'));
    for (const element of allElements) {
      if (element.textContent.toLowerCase().includes(lowerDesc)) {
        return this.getElementInfo(element);
      }
    }
    
    throw new Error(`Element matching description "${description}" not found`);
  }

  getElementInfo(element) {
    // Get element information for the AI to understand what it is
    const rect = element.getBoundingClientRect();
    
    return {
      tagName: element.tagName.toLowerCase(),
      textContent: element.textContent.trim().substring(0, 100),
      attributes: {
        id: element.id,
        className: element.className,
        role: element.getAttribute('role'),
        ariaLabel: element.getAttribute('aria-label'),
        type: element.getAttribute('type'),
        placeholder: element.getAttribute('placeholder')
      },
      position: {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height
      },
      selector: this.generateSelector(element)
    };
  }

  generateSelector(element) {
    // Generate a CSS selector for the element
    if (element.id) {
      return `#${element.id}`;
    }
    
    const path = [];
    while (element && element.nodeType === Node.ELEMENT_NODE) {
      let selector = element.nodeName.toLowerCase();
      if (element.id) {
        selector += `#${element.id}`;
        path.unshift(selector);
        break;
      } else {
        let sibling = element;
        let nth = 1;
        while ((sibling = sibling.previousElementSibling)) {
          if (sibling.nodeName.toLowerCase() === selector) nth++;
        }
        if (nth !== 1) {
          selector += `:nth-child(${nth})`;
        }
      }
      path.unshift(selector);
      element = element.parentNode;
    }
    return path.join(' > ');
  }
}

// Initialize the content script
const contentScript = new ContentScript();