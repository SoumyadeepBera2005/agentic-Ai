const axios = require('axios');
const env = require('../config/env');

// Deterministic rule-based fallback builder
const buildDeterministicWorkflow = (prompt) => {
  const lowerPrompt = prompt.toLowerCase();

  const nodes = [
    {
      id: 'node-trigger-1',
      type: 'trigger',
      position: { x: 100, y: 150 },
      data: {
        label: 'Webhook Trigger',
        triggerType: 'webhook',
        config: { event: 'incoming_request', path: '/webhook/trigger' }
      }
    }
  ];

  const edges = [];
  let yOffset = 150;

  if (lowerPrompt.includes('email') || lowerPrompt.includes('gmail')) {
    nodes.push({
      id: 'node-email-2',
      type: 'integration',
      position: { x: 400, y: yOffset },
      data: {
        label: 'Send Gmail Email',
        provider: 'gmail',
        action: 'send_email',
        config: {
          to: 'recipient@example.com',
          subject: 'Automated Notification',
          body: 'Automated message triggered by Agentflow AI system.'
        }
      }
    });
    edges.push({ id: 'edge-1-2', source: 'node-trigger-1', target: 'node-email-2' });
  }

  if (lowerPrompt.includes('slack')) {
    const prevId = nodes[nodes.length - 1].id;
    const nextId = `node-slack-${nodes.length + 1}`;
    nodes.push({
      id: nextId,
      type: 'integration',
      position: { x: 700, y: yOffset },
      data: {
        label: 'Post to Slack Channel',
        provider: 'slack',
        action: 'post_message',
        config: {
          channel: '#operations',
          message: 'Workflow notification: Event processed successfully.'
        }
      }
    });
    edges.push({ id: `edge-${prevId}-${nextId}`, source: prevId, target: nextId });
  }

  if (lowerPrompt.includes('discord')) {
    const prevId = nodes[nodes.length - 1].id;
    const nextId = `node-discord-${nodes.length + 1}`;
    nodes.push({
      id: nextId,
      type: 'integration',
      position: { x: 700, y: yOffset + 120 },
      data: {
        label: 'Post to Discord',
        provider: 'discord',
        action: 'post_message',
        config: {
          webhookUrl: 'https://discord.com/api/webhooks/demo',
          message: 'Alert from Agentflow AI: Step complete.'
        }
      }
    });
    edges.push({ id: `edge-${prevId}-${nextId}`, source: prevId, target: nextId });
  }

  if (lowerPrompt.includes('sheet') || lowerPrompt.includes('invoice') || lowerPrompt.includes('row')) {
    const prevId = nodes[nodes.length - 1].id;
    const nextId = `node-sheet-${nodes.length + 1}`;
    nodes.push({
      id: nextId,
      type: 'integration',
      position: { x: 1000, y: yOffset },
      data: {
        label: 'Append to Google Sheet',
        provider: 'google-sheets',
        action: 'append_row',
        config: {
          spreadsheetId: 'sheet_123456',
          range: 'Sheet1!A:E',
          values: ['={{input.date}}', '={{input.id}}', 'Processed', 'Automated']
        }
      }
    });
    edges.push({ id: `edge-${prevId}-${nextId}`, source: prevId, target: nextId });
  }

  // If no specific keywords matched, add a standard AI Analysis node + Slack action
  if (nodes.length === 1) {
    nodes.push({
      id: 'node-ai-2',
      type: 'ai',
      position: { x: 400, y: 150 },
      data: {
        label: 'AI Data Parser',
        action: 'ai_process',
        config: {
          prompt: `Analyze the following payload and extract key metadata: ${prompt}`,
          outputFormat: 'json'
        }
      }
    });
    nodes.push({
      id: 'node-slack-3',
      type: 'integration',
      position: { x: 700, y: 150 },
      data: {
        label: 'Post Summary to Slack',
        provider: 'slack',
        action: 'post_message',
        config: { channel: '#general', message: '={{node-ai-2.output}}' }
      }
    });
    edges.push({ id: 'edge-1-2', source: 'node-trigger-1', target: 'node-ai-2' });
    edges.push({ id: 'edge-2-3', source: 'node-ai-2', target: 'node-slack-3' });
  }

  return {
    name: prompt.length > 40 ? `${prompt.substring(0, 40)}...` : prompt,
    description: `AI-generated workflow based on prompt: "${prompt}"`,
    triggerConfig: { type: 'webhook', config: {} },
    nodes,
    edges,
    tags: ['ai-generated', 'automation'],
    generationEngine: 'deterministic-fallback'
  };
};

const generateWorkflowFromPrompt = async (prompt) => {
  if (!prompt || !prompt.trim()) {
    throw new Error('Prompt string is required');
  }

  const systemInstruction = `You are an expert AI Operations Workflow Generator. Convert the user's natural language request into a valid JSON workflow representation containing "name", "description", "nodes" array, and "edges" array.
Available node types: "trigger", "integration" (providers: gmail, slack, discord, google-sheets), "ai", "condition".
Ensure nodes have x,y positions for canvas layout.
Return ONLY valid JSON matching this format:
{
  "name": "Workflow Title",
  "description": "Description",
  "nodes": [
    { "id": "node-1", "type": "trigger", "position": { "x": 100, "y": 150 }, "data": { "label": "Label", "config": {} } }
  ],
  "edges": [
    { "id": "edge-1-2", "source": "node-1", "target": "node-2" }
  ]
}`;

  // 1. Try OpenRouter API if key available
  if (env.OPENROUTER_API_KEY) {
    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'google/gemini-2.5-flash',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: prompt }
          ],
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Authorization': `Bearer ${env.OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );
      const content = response.data.choices[0].message.content;
      const parsed = JSON.parse(content);
      parsed.generationEngine = 'openrouter';
      return parsed;
    } catch (err) {
      console.warn('[AIService] OpenRouter call failed, falling back:', err.message);
    }
  }

  // 2. Try Google Gemini SDK if key available
  if (env.GEMINI_API_KEY) {
    try {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(`${systemInstruction}\nUser Prompt: ${prompt}`);
      const text = result.response.text();
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      parsed.generationEngine = 'gemini';
      return parsed;
    } catch (err) {
      console.warn('[AIService] Gemini SDK call failed, falling back:', err.message);
    }
  }

  // 3. Fallback to Deterministic Builder
  console.log('[AIService] Using deterministic rule-based builder fallback.');
  return buildDeterministicWorkflow(prompt);
};

module.exports = { generateWorkflowFromPrompt, buildDeterministicWorkflow };
