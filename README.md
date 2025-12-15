# Chat Widget CDN Script

A lightweight, vanilla JavaScript chat widget that can be embedded on any website via a script tag. Features smooth animations, message handling, and is ready for n8n webhook integration.

## Features

- 🎨 Modern, clean design with default styling
- ✨ Smooth open/close animations
- 💬 Real-time message sending and receiving
- 🔌 API-ready structure for n8n webhook integration
- 📱 Fully responsive and mobile-friendly
- 🎯 Zero dependencies - pure vanilla JavaScript
- ⚡ Lightweight and fast

## Quick Start

### Basic Usage

```html
<!DOCTYPE html>
<html>
<head>
  <title>My Website</title>
</head>
<body>
  <!-- Your website content -->
  
  <!-- Include the chat widget -->
  <script src="https://your-cdn.com/chat-widget.js"></script>
  <script>
    ChatWidget.init({
      apiEndpoint: 'https://your-n8n-webhook-url.com/webhook'
    });
  </script>
</body>
</html>
```

### Without API (Demo Mode)

```html
<script src="https://your-cdn.com/chat-widget.js"></script>
<script>
  ChatWidget.init();
</script>
```

## Configuration Options

The `ChatWidget.init()` function accepts a configuration object with the following options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiEndpoint` | string | `null` | URL of your n8n webhook endpoint |
| `position` | string | `'bottom-right'` | Position of chat button (`'bottom-right'` or `'bottom-left'`) |
| `primaryColor` | string | `'#007bff'` | Primary color for the widget (hex color) |
| `title` | string | `'Chat with us'` | Title displayed in chat window header |
| `placeholder` | string | `'Type your message...'` | Placeholder text for message input |
| `welcomeMessage` | string | `'Hello! How can I help you today?'` | Initial welcome message shown when chat opens |
| `zIndex` | number | `9999` | CSS z-index for the widget |

### Example Configuration

```javascript
ChatWidget.init({
  apiEndpoint: 'https://your-n8n-instance.com/webhook/chat',
  position: 'bottom-left',
  primaryColor: '#28a745',
  title: 'Support Chat',
  placeholder: 'Ask us anything...',
  welcomeMessage: 'Hi! Welcome to our support chat. How can we help you?',
  zIndex: 10000
});
```

## API Integration with n8n

### Expected Request Format

When a user sends a message, the widget sends a POST request to your configured `apiEndpoint` with the following payload:

```json
{
  "message": "User's message text",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "messages": [
    {
      "text": "Previous message",
      "type": "user",
      "timestamp": "2024-01-15T10:29:00.000Z"
    }
  ]
}
```

### Expected Response Format

Your n8n webhook should return a JSON response with the bot's message:

```json
{
  "message": "Bot's response message"
}
```

Alternatively, the widget will accept responses with any of these fields:
- `message`
- `response`
- `text`

### n8n Workflow Example

1. Create a webhook node in n8n
2. Set the webhook URL as your `apiEndpoint`
3. Process the incoming message
4. Return a JSON response with the `message` field

Example n8n workflow response:

```javascript
// In n8n Code node or HTTP Response node
return {
  message: "Thanks for your message! We'll get back to you soon."
};
```

## Public API Methods

The widget exposes several methods that can be called programmatically:

### `ChatWidget.init(config)`

Initialize the chat widget with configuration options.

```javascript
ChatWidget.init({
  apiEndpoint: 'https://your-webhook.com/chat'
});
```

### `ChatWidget.open()`

Programmatically open the chat window.

```javascript
ChatWidget.open();
```

### `ChatWidget.close()`

Programmatically close the chat window.

```javascript
ChatWidget.close();
```

### `ChatWidget.sendMessage(message)`

Send a message programmatically.

```javascript
ChatWidget.sendMessage('Hello from code!');
```

### `ChatWidget.receiveMessage(message, type)`

Receive and display a message (useful for custom integrations).

```javascript
ChatWidget.receiveMessage('Hello from the server!', 'bot');
// type can be 'user' or 'bot'
```

### `ChatWidget.getMessages()`

Get the current message history.

```javascript
const messages = ChatWidget.getMessages();
console.log(messages);
```

### `ChatWidget.clearMessages()`

Clear all messages from the chat window.

```javascript
ChatWidget.clearMessages();
```

## Styling

The widget includes default styling that is automatically injected. The styles are scoped to prevent conflicts with your website's CSS.

To customize colors, use the `primaryColor` configuration option. For more advanced customization, you can override CSS styles:

```css
/* Override chat button color */
#chat-widget-button {
  background-color: #your-color !important;
}

/* Override message bubble colors */
.chat-widget-message.user .chat-widget-message-bubble {
  background-color: #your-color !important;
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment

### Upload to CDN

1. Upload `chat-widget.js` to your CDN
2. Use the CDN URL in your script tag:

```html
<script src="https://cdn.yoursite.com/chat-widget.js"></script>
```

### Self-Hosted

Simply include the script from your own server:

```html
<script src="/path/to/chat-widget.js"></script>
```

## License

This project is open source and available for use in your projects.

## Support

For issues, questions, or contributions, please refer to the project repository.

