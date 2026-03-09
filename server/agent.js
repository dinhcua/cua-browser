const OpenAI = require('openai');

const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'navigate',
      description: 'Navigate the browser to a URL',
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'The URL to navigate to' },
        },
        required: ['url'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'click',
      description:
        'Click on an interactive element by its ID from the accessibility tree',
      parameters: {
        type: 'object',
        properties: {
          elementId: {
            type: 'number',
            description:
              'The numeric ID of the element from the accessibility tree',
          },
          reason: {
            type: 'string',
            description: 'Why you are clicking this element',
          },
        },
        required: ['elementId', 'reason'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'type_text',
      description:
        'Type text into an input/textarea element by its ID from the accessibility tree',
      parameters: {
        type: 'object',
        properties: {
          elementId: {
            type: 'number',
            description: 'The numeric ID of the input element',
          },
          text: { type: 'string', description: 'The text to type' },
        },
        required: ['elementId', 'text'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'press_enter',
      description: 'Press the Enter key (e.g. to submit a form or search)',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'scroll',
      description: 'Scroll the page up or down',
      parameters: {
        type: 'object',
        properties: {
          direction: {
            type: 'string',
            enum: ['up', 'down'],
            description: 'Scroll direction',
          },
        },
        required: ['direction'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'extract_text',
      description:
        'Extract the main text content from the current page for reading/summarizing',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'done',
      description:
        'Call this when the task is complete. Provide a summary of what was accomplished and the information found.',
      parameters: {
        type: 'object',
        properties: {
          summary: {
            type: 'string',
            description:
              'A comprehensive summary of the task result and information found',
          },
        },
        required: ['summary'],
      },
    },
  },
];

const SYSTEM_PROMPT = `You are a browser automation agent. You control a web browser to complete tasks given by the user.

You will receive:
1. The user's task description
2. A screenshot of the current browser page (as an image)
3. An accessibility tree listing all interactive elements with numeric IDs

Your job is to analyze the current page state and decide the next action to complete the task.

Guidelines:
- Start by navigating to the appropriate website (e.g., google.com for searches)
- Use the accessibility tree element IDs to click or type into elements
- After typing in a search box, use press_enter to submit
- Verify each action was successful by checking the new screenshot
- When you find the relevant information, use extract_text to read the page content
- Call done() with a comprehensive summary when the task is complete
- Be efficient - take the most direct path to complete the task
- If a page doesn't load correctly, try navigating again
- Maximum 15 actions per task to prevent infinite loops`;

class Agent {
  constructor(apiKey) {
    this.client = new OpenAI({ apiKey });
    this.messages = [];
    this.aborted = false;
  }

  abort() {
    this.aborted = true;
  }

  async run(task, browserController, onStep) {
    this.aborted = false;
    this.messages = [{ role: 'system', content: SYSTEM_PROMPT }];

    // Get initial state
    await browserController.navigate('about:blank');
    const screenshot = await browserController.screenshot();
    const { tree } = await browserController.getAccessibilityTree();

    // Add initial user message with task + state
    this.messages.push({
      role: 'user',
      content: [
        {
          type: 'text',
          text: `Task: ${task}\n\nCurrent page accessibility tree:\n${tree || '(empty page)'}`,
        },
        {
          type: 'image_url',
          image_url: {
            url: `data:image/jpeg;base64,${screenshot}`,
            detail: 'low',
          },
        },
      ],
    });

    let stepCount = 0;
    const maxSteps = 15;

    while (stepCount < maxSteps && !this.aborted) {
      stepCount++;

      // Call OpenAI
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: this.messages,
        tools: TOOLS,
        tool_choice: 'auto',
        max_tokens: 1024,
      });

      const message = response.choices[0].message;
      this.messages.push(message);

      // If no tool calls, agent is thinking/responding
      if (!message.tool_calls || message.tool_calls.length === 0) {
        if (message.content) {
          onStep({
            type: 'thinking',
            description: message.content,
            screenshot: await browserController.screenshot(),
            url: (await browserController.getUrl()).url,
          });
        }
        break;
      }

      // Process each tool call
      for (const toolCall of message.tool_calls) {
        if (this.aborted) break;

        const fn = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);
        let result;
        let stepInfo = {
          type: fn,
          screenshot: null,
          url: null,
          details: args,
        };

        try {
          switch (fn) {
            case 'navigate':
              stepInfo.description = `Navigating to ${args.url}`;
              onStep({ ...stepInfo, status: 'running' });
              result = await browserController.navigate(args.url);
              break;
            case 'click':
              stepInfo.description = `Clicking element [${args.elementId}]: ${args.reason || ''}`;
              onStep({ ...stepInfo, status: 'running' });
              result = await browserController.click(args.elementId);
              break;
            case 'type_text':
              stepInfo.description = `Typing "${args.text}" into element [${args.elementId}]`;
              onStep({ ...stepInfo, status: 'running' });
              result = await browserController.type(args.elementId, args.text);
              break;
            case 'press_enter':
              stepInfo.description = 'Pressing Enter';
              onStep({ ...stepInfo, status: 'running' });
              result = await browserController.pressEnter();
              break;
            case 'scroll':
              stepInfo.description = `Scrolling ${args.direction}`;
              onStep({ ...stepInfo, status: 'running' });
              result = await browserController.scroll(args.direction);
              break;
            case 'extract_text':
              stepInfo.description = 'Extracting page content';
              onStep({ ...stepInfo, status: 'running' });
              result = await browserController.extractText();
              break;
            case 'done':
              stepInfo.description = 'Task completed';
              stepInfo.type = 'done';
              const finalScreenshot = await browserController.screenshot();
              const finalUrl = (await browserController.getUrl()).url;
              onStep({
                ...stepInfo,
                status: 'completed',
                screenshot: finalScreenshot,
                url: finalUrl,
              });
              // Add tool result to messages
              this.messages.push({
                role: 'tool',
                tool_call_id: toolCall.id,
                content: JSON.stringify({ status: 'done' }),
              });
              return { summary: args.summary };
            default:
              result = { error: `Unknown tool: ${fn}` };
          }

          // After action, get new state
          const newScreenshot = await browserController.screenshot();
          const newUrl = (await browserController.getUrl()).url;
          const { tree: newTree } =
            await browserController.getAccessibilityTree();

          // Emit completed step with new screenshot
          onStep({
            ...stepInfo,
            status: 'completed',
            screenshot: newScreenshot,
            url: newUrl,
          });

          // Add tool result + new state to messages
          this.messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify({ result, currentUrl: newUrl }),
          });

          // Add new state as user message for next iteration
          // Only add for the last tool call to avoid bloating
          if (
            toolCall === message.tool_calls[message.tool_calls.length - 1]
          ) {
            this.messages.push({
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `Action completed. Current page accessibility tree:\n${newTree || '(empty)'}`,
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${newScreenshot}`,
                    detail: 'low',
                  },
                },
              ],
            });
          }
        } catch (err) {
          onStep({
            ...stepInfo,
            status: 'error',
            description: `Error: ${err.message}`,
          });
          this.messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify({ error: err.message }),
          });
        }
      }
    }

    if (this.aborted) {
      return { summary: 'Task was stopped by user.' };
    }

    return { summary: 'Task reached maximum steps without completion.' };
  }
}

module.exports = Agent;
