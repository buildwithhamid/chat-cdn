# n8n Webhook Integration Guide

This guide explains how to connect the Chat Widget with your n8n webhook to enable real-time chat functionality.

## Overview

The chat widget communicates with n8n using HTTP POST requests. When a user sends a message, the widget:
1. Sends the message to your n8n webhook endpoint
2. Waits for the response from your n8n workflow
3. Displays the bot's response to the user

## Quick Setup

### Step 1: Configure the Widget

Add your n8n webhook URL when initializing the widget:

```html
<script src="https://cdn.jsdelivr.net/gh/buildwithhamid/chat-cdn@main/chat-widget.js"></script>
<script>
  ChatWidget.init({
    apiEndpoint: 'https://your-n8n-instance.com/webhook/your-webhook-id'
  });
</script>
```

### Step 2: Create n8n Webhook

1. **Open n8n** and create a new workflow
2. **Add a Webhook node**:
   - HTTP Method: `POST`
   - Response Mode: `Respond to Webhook`
   - Path: Leave default or set custom path
   - Authentication: Configure if needed

3. **Copy the Webhook URL** from the webhook node (it will look like):
   ```
   https://your-n8n-instance.com/webhook/abc123def456
   ```

### Step 3: Process the Message

Your n8n workflow will receive a POST request with this payload:

```json
{
  "message": "Hello, I need help",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "messages": [
    {
      "text": "Hello, I need help",
      "type": "user",
      "timestamp": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

**Access the message in n8n:**

To get the user's text message, use:
```javascript
{{ $json.message }}
```

**All available fields:**
- Current message: `{{ $json.message }}` ⬅️ **Use this for user text**
- Timestamp: `{{ $json.timestamp }}`
- Full conversation history: `{{ $json.messages }}`
- Latest message from array: `{{ $json.messages[0].text }}`

> 💡 **Quick Tip:** The simplest way to get user text is `{{ $json.message }}`
> 
> See [ACCESS_USER_MESSAGE.md](./ACCESS_USER_MESSAGE.md) for detailed examples and use cases.

### Step 4: Return Response

Your n8n workflow must return a JSON response with the bot's message. The widget accepts multiple response formats:

**Format 1 (Recommended):**
```json
{
  "message": "Hi! How can I help you today?"
}
```

**Format 2:**
```json
{
  "response": "Hi! How can I help you today?"
}
```

**Format 3:**
```json
{
  "text": "Hi! How can I help you today?"
}
```

## n8n Workflow Examples

### Example 1: Simple Echo Bot

```
Webhook (POST)
  ↓
Set (Set bot response)
  - message = "You said: " + {{ $json.message }}
  ↓
HTTP Response
  - Response Code: 200
  - Response Body: {{ { "message": $json.message } }}
```

### Example 2: AI Chat Bot with OpenAI

```
Webhook (POST)
  ↓
OpenAI Chat Model
  - Messages: [
      {
        "role": "system",
        "content": "You are a helpful assistant"
      },
      {
        "role": "user",
        "content": {{ $json.message }}
      }
    ]
  ↓
Code (Transform response)
  - Return: {
      message: $json.choices[0].message.content
    }
  ↓
HTTP Response
  - Response Code: 200
  - Response Body: {{ $json }}
```

### Example 3: Rule-Based Bot

```
Webhook (POST)
  ↓
IF (Check message content)
  - Condition: {{ $json.message }} contains "hello"
  - True: Set message = "Hello! How can I help?"
  - False: Set message = "I'm here to help!"
  ↓
HTTP Response
  - Response Code: 200
  - Response Body: {{ { "message": $json.message } }}
```

### Example 4: Using Conversation History

```
Webhook (POST)
  ↓
Code (Process with history)
  - Previous messages: {{ $json.messages }}
  - Current message: {{ $json.message }}
  - Build context from conversation
  ↓
OpenAI Chat Model
  - Use full conversation history
  ↓
HTTP Response
  - Response Code: 200
  - Response Body: {{ { "message": $json.choices[0].message.content } }}
```

## Complete n8n Workflow Template (JSON)

Here's a complete n8n workflow JSON you can import:

```json
{
  "name": "Chat Widget Webhook",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "chat",
        "responseMode": "responseNode",
        "options": {}
      },
      "id": "webhook-node",
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [250, 300],
      "webhookId": "your-webhook-id"
    },
    {
      "parameters": {
        "jsCode": "// Get the user's message\nconst userMessage = $input.item.json.message;\n\n// Get conversation history\nconst messages = $input.item.json.messages || [];\n\n// Process the message (add your logic here)\nlet botResponse = `You said: ${userMessage}`;\n\n// Return the response\nreturn {\n  json: {\n    message: botResponse\n  }\n};"
      },
      "id": "code-node",
      "name": "Process Message",
      "type": "n8n-nodes-base.code",
      "typeVersion": 1,
      "position": [450, 300]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ $json }}",
        "options": {}
      },
      "id": "response-node",
      "name": "HTTP Response",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1,
      "position": [650, 300]
    }
  ],
  "connections": {
    "Webhook": {
      "main": [[{"node": "Process Message", "type": "main", "index": 0}]]
    },
    "Process Message": {
      "main": [[{"node": "HTTP Response", "type": "main", "index": 0}]]
    }
  }
}
```

## Request Format Details

### Headers
The widget sends requests with these headers:
- `Content-Type: application/json`
- `Accept: application/json`

### Request Body Structure

```json
{
  "message": "The current user message",
  "timestamp": "ISO 8601 timestamp",
  "messages": [
    {
      "text": "Previous message text",
      "type": "user" | "bot",
      "timestamp": "ISO 8601 timestamp"
    }
  ]
}
```

### Response Requirements

- **Status Code**: 200 (OK) for success
- **Content-Type**: `application/json`
- **Body**: JSON object with message field

## Error Handling

The widget handles various error scenarios:

- **Network Errors**: Shows "Unable to connect to the server"
- **404 Not Found**: Shows "The webhook endpoint was not found"
- **500 Server Error**: Shows "Server error occurred"
- **Invalid Response**: Shows generic error message

## Testing Your Integration

### Test with cURL

```bash
curl -X POST https://your-n8n-instance.com/webhook/your-webhook-id \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hello, test message",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "messages": []
  }'
```

### Test in Browser Console

```javascript
// Test the widget
ChatWidget.init({
  apiEndpoint: 'https://your-n8n-instance.com/webhook/your-webhook-id'
});

// Send a test message
ChatWidget.sendMessage('Test message');
```

## Advanced Features

### Using Conversation History

The widget sends the full conversation history in the `messages` array. Use this to:
- Maintain context in AI conversations
- Implement conversation memory
- Analyze conversation patterns

### Custom Headers (if needed)

To add custom headers, modify the widget's `sendMessageToAPI` function or use n8n's authentication features.

### Webhook Authentication

If your n8n webhook requires authentication:
- Use n8n's built-in authentication options
- Or modify the widget to send auth headers (requires code changes)

## Troubleshooting

### Widget shows "Unable to connect"
- Check if your n8n instance is accessible
- Verify the webhook URL is correct
- Check browser console for CORS errors

### Messages not appearing
- Check n8n workflow execution logs
- Verify the HTTP Response node returns proper JSON
- Check browser console for errors

### Wrong response format
- Ensure your n8n workflow returns `{ "message": "..." }`
- Check the response body structure matches expected format

## Security Considerations

1. **CORS**: Ensure your n8n instance allows requests from your website domain
2. **Rate Limiting**: Consider implementing rate limiting in n8n
3. **Input Validation**: Validate and sanitize user input in your n8n workflow
4. **Authentication**: Use n8n's authentication features for production

## Next Steps

1. Set up your n8n workflow
2. Configure the widget with your webhook URL
3. Test the integration
4. Customize the bot responses based on your needs

For more information, refer to the [n8n documentation](https://docs.n8n.io/).

