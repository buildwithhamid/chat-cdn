(function() {
  'use strict';

  // Default configuration
  const defaultConfig = {
    apiEndpoint: null,
    position: 'bottom-right',
    primaryColor: '#007bff',
    title: 'Chat with us',
    placeholder: 'Type your message...',
    welcomeMessage: 'Hello! How can I help you today?',
    zIndex: 9999
  };

  // Widget state
  let config = {};
  let isOpen = false;
  let messages = [];

  // Create and inject styles
  function injectStyles() {
    const styleId = 'chat-widget-styles';
    if (document.getElementById(styleId)) return;

    const styles = `
      /* Chat Widget Styles */
      #chat-widget-container {
        position: fixed;
        z-index: ${config.zIndex};
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      }

      /* Chat Button */
      #chat-widget-button {
        position: fixed;
        ${config.position === 'bottom-right' ? 'right: 20px;' : 'left: 20px;'}
        bottom: 20px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background-color: ${config.primaryColor};
        color: white;
        border: none;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        z-index: ${config.zIndex + 1};
      }

      #chat-widget-button:hover {
        transform: scale(1.1);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
      }

      #chat-widget-button:active {
        transform: scale(0.95);
      }

      @keyframes pulse {
        0%, 100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.05);
        }
      }

      #chat-widget-button.pulse {
        animation: pulse 2s ease-in-out infinite;
      }

      /* Chat Window */
      #chat-widget-window {
        position: fixed;
        ${config.position === 'bottom-right' ? 'right: 20px;' : 'left: 20px;'}
        bottom: 90px;
        width: 380px;
        max-width: calc(100vw - 40px);
        height: 600px;
        max-height: calc(100vh - 120px);
        background-color: white;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        opacity: 0;
        transform: translateY(20px) scale(0.95);
        transition: opacity 0.3s ease, transform 0.3s ease;
        z-index: ${config.zIndex};
      }

      #chat-widget-window.open {
        opacity: 1;
        transform: translateY(0) scale(1);
      }

      /* Chat Header */
      #chat-widget-header {
        background-color: ${config.primaryColor};
        color: white;
        padding: 16px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      #chat-widget-header h3 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
      }

      #chat-widget-close {
        background: none;
        border: none;
        color: white;
        font-size: 24px;
        cursor: pointer;
        padding: 0;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: transform 0.2s ease, background-color 0.2s ease;
      }

      #chat-widget-close:hover {
        transform: rotate(90deg);
        background-color: rgba(255, 255, 255, 0.2);
      }

      /* Messages Area */
      #chat-widget-messages {
        flex: 1;
        overflow-y: auto;
        padding: 20px;
        background-color: #f8f9fa;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      /* Message Bubble */
      .chat-widget-message {
        display: flex;
        flex-direction: column;
        max-width: 75%;
        animation: fadeIn 0.3s ease;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .chat-widget-message.user {
        align-self: flex-end;
        align-items: flex-end;
      }

      .chat-widget-message.bot {
        align-self: flex-start;
        align-items: flex-start;
      }

      .chat-widget-message-bubble {
        padding: 12px 16px;
        border-radius: 18px;
        word-wrap: break-word;
        line-height: 1.4;
      }

      .chat-widget-message.user .chat-widget-message-bubble {
        background-color: ${config.primaryColor};
        color: white;
        border-bottom-right-radius: 4px;
      }

      .chat-widget-message.bot .chat-widget-message-bubble {
        background-color: white;
        color: #333;
        border-bottom-left-radius: 4px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
      }

      .chat-widget-message-time {
        font-size: 11px;
        color: #999;
        margin-top: 4px;
        padding: 0 4px;
      }

      /* Typing Indicator */
      .chat-widget-typing {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 12px 16px;
        background-color: white;
        border-radius: 18px;
        border-bottom-left-radius: 4px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        max-width: 75px;
        align-self: flex-start;
      }

      .chat-widget-typing-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: #999;
        animation: typing 1.4s infinite ease-in-out;
      }

      .chat-widget-typing-dot:nth-child(1) {
        animation-delay: -0.32s;
      }

      .chat-widget-typing-dot:nth-child(2) {
        animation-delay: -0.16s;
      }

      @keyframes typing {
        0%, 80%, 100% {
          transform: scale(0.8);
          opacity: 0.5;
        }
        40% {
          transform: scale(1);
          opacity: 1;
        }
      }

      /* Input Area */
      #chat-widget-input-area {
        padding: 16px;
        background-color: white;
        border-top: 1px solid #e9ecef;
        display: flex;
        gap: 8px;
      }

      #chat-widget-input {
        flex: 1;
        padding: 12px 16px;
        border: 1px solid #e9ecef;
        border-radius: 24px;
        font-size: 14px;
        outline: none;
        transition: border-color 0.2s ease;
      }

      #chat-widget-input:focus {
        border-color: ${config.primaryColor};
      }

      #chat-widget-send {
        padding: 12px 24px;
        background-color: ${config.primaryColor};
        color: white;
        border: none;
        border-radius: 24px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        transition: background-color 0.2s ease, transform 0.1s ease;
      }

      #chat-widget-send:hover {
        background-color: ${darkenColor(config.primaryColor, 10)};
        transform: scale(1.05);
      }

      #chat-widget-send:active {
        transform: scale(0.95);
      }

      #chat-widget-send:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none;
      }

      /* Scrollbar Styling */
      #chat-widget-messages::-webkit-scrollbar {
        width: 6px;
      }

      #chat-widget-messages::-webkit-scrollbar-track {
        background: transparent;
      }

      #chat-widget-messages::-webkit-scrollbar-thumb {
        background: #ccc;
        border-radius: 3px;
      }

      #chat-widget-messages::-webkit-scrollbar-thumb:hover {
        background: #999;
      }

      /* Mobile Responsive */
      @media (max-width: 480px) {
        #chat-widget-window {
          width: calc(100vw - 20px);
          height: calc(100vh - 100px);
          bottom: 80px;
          ${config.position === 'bottom-right' ? 'right: 10px;' : 'left: 10px;'}
        }

        #chat-widget-button {
          ${config.position === 'bottom-right' ? 'right: 10px;' : 'left: 10px;'}
          bottom: 10px;
        }
      }
    `;

    const styleSheet = document.createElement('style');
    styleSheet.id = styleId;
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
  }

  // Helper function to darken color
  function darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + percent * 2.55));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + percent * 2.55));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + percent * 2.55));
    return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // Create HTML structure
  function createWidgetHTML() {
    const container = document.createElement('div');
    container.id = 'chat-widget-container';

    // Chat Button
    const button = document.createElement('button');
    button.id = 'chat-widget-button';
    button.className = 'pulse';
    button.setAttribute('aria-label', 'Open chat');
    button.innerHTML = '💬';
    button.addEventListener('click', toggleChat);

    // Chat Window
    const window = document.createElement('div');
    window.id = 'chat-widget-window';

    // Header
    const header = document.createElement('div');
    header.id = 'chat-widget-header';
    const title = document.createElement('h3');
    title.textContent = config.title;
    const closeBtn = document.createElement('button');
    closeBtn.id = 'chat-widget-close';
    closeBtn.innerHTML = '×';
    closeBtn.setAttribute('aria-label', 'Close chat');
    closeBtn.addEventListener('click', closeChat);
    header.appendChild(title);
    header.appendChild(closeBtn);

    // Messages Area
    const messagesArea = document.createElement('div');
    messagesArea.id = 'chat-widget-messages';

    // Input Area
    const inputArea = document.createElement('div');
    inputArea.id = 'chat-widget-input-area';
    const input = document.createElement('input');
    input.id = 'chat-widget-input';
    input.type = 'text';
    input.placeholder = config.placeholder;
    input.setAttribute('aria-label', 'Message input');
    const sendBtn = document.createElement('button');
    sendBtn.id = 'chat-widget-send';
    sendBtn.textContent = 'Send';
    sendBtn.addEventListener('click', handleSendMessage);
    input.addEventListener('keypress', function(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    });

    inputArea.appendChild(input);
    inputArea.appendChild(sendBtn);

    window.appendChild(header);
    window.appendChild(messagesArea);
    window.appendChild(inputArea);

    container.appendChild(button);
    container.appendChild(window);

    return container;
  }

  // Toggle chat window
  function toggleChat() {
    if (isOpen) {
      closeChat();
    } else {
      openChat();
    }
  }

  // Open chat window
  function openChat() {
    const window = document.getElementById('chat-widget-window');
    const button = document.getElementById('chat-widget-button');
    
    if (window && button) {
      isOpen = true;
      window.classList.add('open');
      button.classList.remove('pulse');
      
      // Focus input
      const input = document.getElementById('chat-widget-input');
      if (input) {
        setTimeout(() => input.focus(), 300);
      }

      // Show welcome message if no messages
      if (messages.length === 0 && config.welcomeMessage) {
        receiveMessage(config.welcomeMessage, 'bot');
      }

      // Scroll to bottom
      scrollToBottom();
    }
  }

  // Close chat window
  function closeChat() {
    const window = document.getElementById('chat-widget-window');
    
    if (window) {
      isOpen = false;
      window.classList.remove('open');
    }
  }

  // Handle send message
  async function handleSendMessage() {
    const input = document.getElementById('chat-widget-input');
    const sendBtn = document.getElementById('chat-widget-send');
    
    if (!input || !sendBtn) return;

    const message = input.value.trim();
    if (!message) return;

    // Disable input and send button
    input.disabled = true;
    sendBtn.disabled = true;

    // Clear input
    input.value = '';

    // Add user message
    addMessage(message, 'user');

    // Scroll to bottom
    scrollToBottom();

    try {
      // Send to API if configured
      if (config.apiEndpoint) {
        await sendMessageToAPI(message);
      } else {
        // Mock response for demo
        setTimeout(() => {
          receiveMessage('Thanks for your message! This is a demo response. Configure the API endpoint to connect with n8n.', 'bot');
        }, 1000);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      receiveMessage('Sorry, there was an error sending your message. Please try again.', 'bot');
    } finally {
      // Re-enable input and send button
      input.disabled = false;
      sendBtn.disabled = false;
      input.focus();
    }
  }

  // Show typing indicator
  function showTypingIndicator() {
    const messagesArea = document.getElementById('chat-widget-messages');
    if (!messagesArea) return null;

    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-widget-message bot';
    typingDiv.id = 'chat-widget-typing-indicator';

    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-widget-typing';
    
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('div');
      dot.className = 'chat-widget-typing-dot';
      typingBubble.appendChild(dot);
    }

    typingDiv.appendChild(typingBubble);
    messagesArea.appendChild(typingDiv);
    scrollToBottom();

    return typingDiv;
  }

  // Remove typing indicator
  function removeTypingIndicator() {
    const typingIndicator = document.getElementById('chat-widget-typing-indicator');
    if (typingIndicator) {
      typingIndicator.remove();
    }
  }

  // Send message to n8n webhook API
  async function sendMessageToAPI(message) {
    if (!config.apiEndpoint) {
      throw new Error('API endpoint not configured');
    }

    // Show typing indicator
    const typingIndicator = showTypingIndicator();

    try {
      // Prepare request payload for n8n webhook
      const payload = {
        message: message,
        timestamp: new Date().toISOString(),
        messages: messages // Send full conversation history for context
      };

      // Send POST request to n8n webhook
      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      // Remove typing indicator
      removeTypingIndicator();

      // Check if response is OK
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      // Parse JSON response from n8n
      const data = await response.json();
      
      // Extract bot message from response
      // n8n can return message in different formats, handle all common ones
      let botMessage = null;
      
      if (typeof data === 'string') {
        // If response is a plain string
        botMessage = data;
      } else if (data.message) {
        // Standard format: { "message": "..." }
        botMessage = data.message;
      } else if (data.response) {
        // Alternative format: { "response": "..." }
        botMessage = data.response;
      } else if (data.text) {
        // Alternative format: { "text": "..." }
        botMessage = data.text;
      } else if (data.body && typeof data.body === 'string') {
        // n8n sometimes wraps in body
        botMessage = data.body;
      } else if (Array.isArray(data) && data.length > 0) {
        // If response is an array, take first item
        botMessage = typeof data[0] === 'string' ? data[0] : JSON.stringify(data[0]);
      } else if (data.data && data.data.message) {
        // Nested format: { "data": { "message": "..." } }
        botMessage = data.data.message;
      }

      // If no message found, use default or stringify the response
      if (!botMessage) {
        console.warn('Unexpected response format from n8n:', data);
        botMessage = typeof data === 'object' ? JSON.stringify(data) : 'Message received';
      }

      // Display the bot's response
      receiveMessage(botMessage, 'bot');

    } catch (error) {
      // Remove typing indicator on error
      removeTypingIndicator();
      
      console.error('n8n Webhook Error:', error);
      
      // Show user-friendly error message
      let errorMessage = 'Sorry, there was an error processing your message. Please try again.';
      
      if (error.message && error.message.includes('Failed to fetch')) {
        errorMessage = 'Unable to connect to the server. Please check your internet connection.';
      } else if (error.message && error.message.includes('404')) {
        errorMessage = 'The webhook endpoint was not found. Please check your n8n webhook URL.';
      } else if (error.message && error.message.includes('500')) {
        errorMessage = 'Server error occurred. Please try again later.';
      }
      
      receiveMessage(errorMessage, 'bot');
      throw error;
    }
  }

  // Add message to UI
  function addMessage(text, type) {
    const messagesArea = document.getElementById('chat-widget-messages');
    if (!messagesArea) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-widget-message ${type}`;

    const bubble = document.createElement('div');
    bubble.className = 'chat-widget-message-bubble';
    bubble.textContent = text;

    const time = document.createElement('div');
    time.className = 'chat-widget-message-time';
    time.textContent = formatTime(new Date());

    messageDiv.appendChild(bubble);
    messageDiv.appendChild(time);
    messagesArea.appendChild(messageDiv);

    // Store message
    messages.push({
      text: text,
      type: type,
      timestamp: new Date().toISOString()
    });

    // Scroll to bottom
    scrollToBottom();
  }

  // Receive message (for API responses)
  function receiveMessage(text, type = 'bot') {
    addMessage(text, type);
  }

  // Scroll to bottom of messages
  function scrollToBottom() {
    const messagesArea = document.getElementById('chat-widget-messages');
    if (messagesArea) {
      setTimeout(() => {
        messagesArea.scrollTop = messagesArea.scrollHeight;
      }, 100);
    }
  }

  // Format time
  function formatTime(date) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  }

  // Initialize widget
  function init(userConfig = {}) {
    // Merge config
    config = { ...defaultConfig, ...userConfig };

    // Check if already initialized
    if (document.getElementById('chat-widget-container')) {
      console.warn('Chat widget already initialized');
      return;
    }

    // Inject styles
    injectStyles();

    // Create and append widget
    const widget = createWidgetHTML();
    document.body.appendChild(widget);

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() {
        // Widget is already appended, just ensure it's visible
      });
    }
  }

  // Expose to global scope
  window.ChatWidget = {
    init: init,
    open: openChat,
    close: closeChat,
    sendMessage: function(message) {
      const input = document.getElementById('chat-widget-input');
      if (input) {
        input.value = message;
        handleSendMessage();
      }
    },
    receiveMessage: receiveMessage,
    getMessages: function() {
      return messages;
    },
    clearMessages: function() {
      messages = [];
      const messagesArea = document.getElementById('chat-widget-messages');
      if (messagesArea) {
        messagesArea.innerHTML = '';
      }
    }
  };

})();

