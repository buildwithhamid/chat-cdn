# How to Access User Text in n8n

When a user sends a message through the chat widget, it's sent to your n8n webhook as a POST request with the following structure:

## Request Payload Structure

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

## Accessing User Text in n8n

### Method 1: Direct Access (Current Message)

To get the current user message, use:

```
{{ $json.message }}
```

**Example:**
- User types: "Hello, I need help"
- `{{ $json.message }}` returns: `"Hello, I need help"`

### Method 2: From Messages Array

You can also access it from the messages array:

```
{{ $json.messages[0].text }}
```

**Note:** The latest message is always at index `0` (first in the array).

### Method 3: Using n8n Expression

In any n8n node that supports expressions, you can use:

```javascript
// Get current message
const userMessage = $json.message;

// Or from array
const userMessage = $json.messages[0].text;
```

## Practical Examples in n8n Nodes

### Example 1: Using in a Set Node

1. Add a **Set** node after your Webhook node
2. Add a field:
   - **Name**: `userMessage`
   - **Value**: `{{ $json.message }}`

### Example 2: Using in a Code Node

```javascript
// Get the user's message
const userMessage = $input.item.json.message;

// Get timestamp
const timestamp = $input.item.json.timestamp;

// Get full conversation history
const allMessages = $input.item.json.messages;

// Process the message
let response = `You said: ${userMessage}`;

// Return result
return {
  json: {
    message: response
  }
};
```

### Example 3: Using in an IF Node (Conditional Logic)

1. Add an **IF** node after your Webhook node
2. Condition: `String` contains
   - **Value 1**: `{{ $json.message }}`
   - **Operation**: contains
   - **Value 2**: `hello`

### Example 4: Using in Function Node

```javascript
// Access user message
const userText = $input.item.json.message;

// Access conversation history
const conversationHistory = $input.item.json.messages;

// Process with all messages for context
let context = conversationHistory.map(msg => `${msg.type}: ${msg.text}`).join('\n');

return {
  json: {
    originalMessage: userText,
    context: context,
    message: `Processing: ${userText}`
  }
};
```

### Example 5: Using with OpenAI/AI Nodes

When sending to AI services, you can use:

```
User message: {{ $json.message }}

Conversation history:
{{ $json.messages }}
```

Or in a Code node to format for AI:

```javascript
const userMessage = $input.item.json.message;
const history = $input.item.json.messages;

// Format for OpenAI chat format
const messages = history.map(msg => ({
  role: msg.type === 'user' ? 'user' : 'assistant',
  content: msg.text
}));

// Add current message
messages.push({
  role: 'user',
  content: userMessage
});

return {
  json: {
    messages: messages
  }
};
```

## Accessing Conversation History

### Get All Previous Messages

```
{{ $json.messages }}
```

This returns an array of all messages in the conversation.

### Get Specific Message

```
{{ $json.messages[0].text }}  // Latest message
{{ $json.messages[1].text }}  // Previous message
{{ $json.messages[2].text }}  // Message before that
```

### Get Message Count

In a Code node:

```javascript
const messageCount = $input.item.json.messages.length;
```

## Complete n8n Workflow Example

Here's a simple workflow that accesses and processes the user message:

```
1. Webhook (POST) - Receives the request
   ↓
2. Set Node
   - Field: userMessage
   - Value: {{ $json.message }}
   ↓
3. Code Node (Process message)
   JavaScript:
   ```javascript
   const userText = $input.item.json.message;
   
   // Your processing logic here
   let response = `I received: ${userText}`;
   
   return {
     json: {
       message: response
     }
   };
   ```
   ↓
4. HTTP Response Node
   - Response Body: {{ $json }}
```

## Quick Reference

| What You Need | n8n Expression |
|---------------|----------------|
| Current user message | `{{ $json.message }}` |
| Current timestamp | `{{ $json.timestamp }}` |
| Full conversation array | `{{ $json.messages }}` |
| Latest message text | `{{ $json.messages[0].text }}` |
| Latest message type | `{{ $json.messages[0].type }}` |
| Latest message timestamp | `{{ $json.messages[0].timestamp }}` |
| Previous message | `{{ $json.messages[1].text }}` |

## Testing

To test in n8n:

1. Use the **Execute Workflow** button
2. In the webhook node, you can manually enter test data:
   ```json
   {
     "message": "Test message",
     "timestamp": "2024-01-15T10:30:00.000Z",
     "messages": [
       {
         "text": "Test message",
         "type": "user",
         "timestamp": "2024-01-15T10:30:00.000Z"
       }
     ]
   }
   ```

## Common Use Cases

### Echo Bot
```javascript
const userMessage = $input.item.json.message;
return { json: { message: `You said: ${userMessage}` } };
```

### Keyword Detection
```javascript
const userMessage = $input.item.json.message.toLowerCase();

if (userMessage.includes('hello') || userMessage.includes('hi')) {
  return { json: { message: 'Hello! How can I help?' } };
} else {
  return { json: { message: 'I\'m here to help!' } };
}
```

### Conversation Length Check
```javascript
const messageCount = $input.item.json.messages.length;
const userMessage = $input.item.json.message;

if (messageCount > 10) {
  return { json: { message: 'This is a long conversation!' } };
}

return { json: { message: `Message ${messageCount}: ${userMessage}` } };
```

