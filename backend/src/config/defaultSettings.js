/**
 * Default System Settings for EmbedX Solutions Lead Engine
 */

export const DEFAULT_SETTINGS = {
  // AI Configuration
  aiProvider: 'simulation', // Options: 'simulation' | 'gemini' | 'openai' | 'ollama'
  geminiApiKey: '',
  geminiModel: 'gemini-1.5-pro',
  openaiApiKey: '',
  openaiModel: 'gpt-4o',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'llama3',

  // Workflow & Qualification Rules
  autoApproveEmails: false, // Default to Manual Review / Draft Mode
  highPriorityThreshold: 75,
  mediumPriorityThreshold: 50,
  stage1FastFilterEnabled: true,

  // Email Sending Controls & Safeguards
  sendingMode: 'mock', // Options: 'mock' | 'smtp'
  dailySendLimit: 50,
  sendDelaySeconds: 30, // Mandatory delay between sends
  smtpHost: 'smtp.gmail.com',
  smtpPort: 587,
  smtpSecure: false,
  smtpUser: '',
  smtpPass: '',
  senderName: 'EmbedX Solutions Engineering Team',
  senderEmail: 'contact@embedxsolutions.in',

  // Reply Tracking (IMAP)
  imapHost: 'imap.gmail.com',
  imapPort: 993,
  imapUser: '',
  imapPass: '',

  // Worker & Batch Settings
  batchSize: 50,
  workerIntervalMs: 5000
};
