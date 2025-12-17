import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import { anthropic } from '@ai-sdk/anthropic';

// Types
export interface UserInput {
  text: string;
  userId?: string;
  context?: any;
  mode?: 'text' | 'voice' | 'image';
  language?: string;
  requiresSpeed?: boolean;
}

export interface UnderstandingResult {
  text: string;
  model: string;
  confidence: number;
  entities: string[];
  intent: string;
  emotion?: string;
  urgency?: 'low' | 'medium' | 'high';
}

export class NeuralLLM {
  private models: {
    local: any;
    openai: any;
    google: any;
    anthropic: any;
  };
  
  constructor() {
    this.models = {
      local: null, // Will be initialized if local model available
      openai: openai('gpt-4-turbo'),
      google: google('gemini-1.5-pro'),
      anthropic: anthropic('claude-3-5-sonnet-20241022')
    };
  }
  
  async understand(input: UserInput): Promise<UnderstandingResult> {
    try {
      // Choose best model based on input
      const model = this.selectBestModel(input);
      
      // Generate understanding
      const { text } = await generateText({
        model,
        prompt: this.createUnderstandingPrompt(input),
        temperature: 0.3, // Low temperature for analysis
        maxTokens: 1000
      });
      
      // Parse the JSON response
      const parsed = this.parseAnalysis(text);
      
      return {
        text: parsed.understanding || text,
        model: model.modelId || 'unknown',
        confidence: this.calculateConfidence(parsed),
        entities: this.extractEntities(parsed),
        intent: this.extractIntent(parsed),
        emotion: parsed.emotion,
        urgency: parsed.urgency
      };
    } catch (error) {
      console.error('❌ NeuralLLM understanding failed:', error);
      
      // Fallback response
      return {
        text: "I understand you're saying something, but I need more context.",
        model: 'fallback',
        confidence: 0.3,
        entities: [],
        intent: 'unknown',
        emotion: 'neutral',
        urgency: 'low'
      };
    }
  }
  
  private selectBestModel(input: UserInput): any {
    // Language-based selection
    if (input.language === 'zh' || this.containsChinese(input.text)) {
      return this.models.google; // Better Chinese support
    }
    
    // Mode-based selection
    if (input.mode === 'creative' || this.isCreativeTask(input.text)) {
      return this.models.anthropic; // Better for creative tasks
    }
    
    if (input.mode === 'reasoning' || this.isReasoningTask(input.text)) {
      return this.models.openai; // Better for reasoning
    }
    
    // Speed requirement
    if (input.requiresSpeed || input.text.length < 50) {
      if (this.models.local) {
        return this.models.local; // Fast local model
      }
      return this.models.google; // Gemini is generally faster
    }
    
    // Default to OpenAI
    return this.models.openai;
  }
  
  private containsChinese(text: string): boolean {
    return /[\u4e00-\u9fff]/.test(text);
  }
  
  private isCreativeTask(text: string): boolean {
    const lower = text.toLowerCase();
    return lower.includes('write') || 
           lower.includes('create') || 
           lower.includes('story') ||
           lower.includes('imagine') ||
           lower.includes('poem') ||
           lower.includes('song');
  }
  
  private isReasoningTask(text: string): boolean {
    const lower = text.toLowerCase();
    return lower.includes('why') || 
           lower.includes('how') || 
           lower.includes('explain') ||
           lower.includes('reason') ||
           lower.includes('logic') ||
           lower.includes('solve');
  }
  
  private createUnderstandingPrompt(input: UserInput): string {
    return `Analyze this user input and return ONLY valid JSON:

User Input: "${input.text}"
Context: ${JSON.stringify(input.context || {})}

Analyze these aspects:
1. Understanding: Brief summary of what the user wants (max 2 sentences)
2. Intent: Primary goal (chat, question, command, request, etc.)
3. Entities: Array of key entities mentioned (people, places, things)
4. Emotion: How the user might feel (happy, sad, angry, neutral, excited, etc.)
5. Urgency: How quickly needed (low, medium, high)
6. Topics: Array of relevant topics

Example response format:
{
  "understanding": "The user is asking about...",
  "intent": "question",
  "entities": ["weather", "tomorrow"],
  "emotion": "neutral",
  "urgency": "medium",
  "topics": ["weather", "forecast"]
}

Return ONLY the JSON object, no other text.`;
  }
  
  private parseAnalysis(text: string): any {
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback parsing
      return {
        understanding: text,
        intent: this.extractIntentFromText(text),
        entities: this.extractEntitiesFromText(text),
        emotion: this.detectEmotion(text),
        urgency: 'medium',
        topics: []
      };
    } catch (error) {
      console.error('Failed to parse analysis:', error);
      return {
        understanding: text,
        intent: 'unknown',
        entities: [],
        emotion: 'neutral',
        urgency: 'low',
        topics: []
      };
    }
  }
  
  private calculateConfidence(parsed: any): number {
    let confidence = 0.7; // Base confidence
    
    // Higher confidence if we have clear intent
    const clearIntents = ['question', 'command', 'request'];
    if (clearIntents.includes(parsed.intent)) {
      confidence += 0.2;
    }
    
    // Higher confidence if we extracted entities
    if (parsed.entities && parsed.entities.length > 0) {
      confidence += 0.1;
    }
    
    // Cap at 1.0
    return Math.min(1.0, confidence);
  }
  
  private extractEntities(parsed: any): string[] {
    if (parsed.entities && Array.isArray(parsed.entities)) {
      return parsed.entities.slice(0, 10); // Limit to 10 entities
    }
    
    // Fallback extraction
    return this.extractEntitiesFromText(parsed.understanding || '');
  }
  
  private extractEntitiesFromText(text: string): string[] {
    // Simple entity extraction (in production, use NLP library)
    const entities: string[] = [];
    
    // Extract capitalized words (proper nouns)
    const words = text.split(/\s+/);
    words.forEach(word => {
      if (word.length > 2 && word[0] === word[0].toUpperCase()) {
        entities.push(word.replace(/[^a-zA-Z0-9]/g, ''));
      }
    });
    
    // Extract quoted phrases
    const quoted = text.match(/["'](.*?)["']/g);
    if (quoted) {
      quoted.forEach(q => entities.push(q.replace(/["']/g, '')));
    }
    
    return [...new Set(entities)]; // Remove duplicates
  }
  
  private extractIntent(parsed: any): string {
    if (parsed.intent && typeof parsed.intent === 'string') {
      return parsed.intent.toLowerCase();
    }
    
    return this.extractIntentFromText(parsed.understanding || '');
  }
  
  private extractIntentFromText(text: string): string {
    const lower = text.toLowerCase();
    
    if (lower.includes('?') || 
        lower.startsWith('what') || 
        lower.startsWith('how') || 
        lower.startsWith('why') ||
        lower.startsWith('when') ||
        lower.startsWith('where')) {
      return 'question';
    }
    
    if (lower.includes('please') || 
        lower.includes('can you') || 
        lower.includes('could you') ||
        lower.includes('help me')) {
      return 'request';
    }
    
    if (lower.includes('do ') || 
        lower.includes('make ') || 
        lower.includes('create ') ||
        lower.includes('show me') ||
        lower.includes('tell me')) {
      return 'command';
    }
    
    if (lower.includes('hi') || 
        lower.includes('hello') || 
        lower.includes('hey') ||
        text.length < 20) {
      return 'greeting';
    }
    
    return 'chat';
  }
  
  private detectEmotion(text: string): string {
    const lower = text.toLowerCase();
    
    const emotionIndicators: Record<string, string[]> = {
      'happy': ['happy', 'great', 'awesome', 'excited', 'love', 'joy'],
      'sad': ['sad', 'unhappy', 'depressed', 'cry', 'tears', 'miss'],
      'angry': ['angry', 'mad', 'hate', 'annoyed', 'frustrated', 'upset'],
      'excited': ['wow', 'amazing', 'incredible', 'fantastic', 'wonderful'],
      'neutral': ['ok', 'fine', 'alright', 'normal', 'regular']
    };
    
    for (const [emotion, words] of Object.entries(emotionIndicators)) {
      if (words.some(word => lower.includes(word))) {
        return emotion;
      }
    }
    
    return 'neutral';
  }
  
  // Initialize local model (if available)
  async initializeLocalModel(modelPath?: string): Promise<void> {
    try {
      // In production, load local model here
      // Example: using Ollama, Transformers.js, etc.
      console.log('⚠️  Local model initialization not implemented');
      console.log('📚 To add local models:');
      console.log('   - Install Ollama: https://ollama.ai');
      console.log('   - Or use Transformers.js: https://github.com/xenova/transformers.js');
      this.models.local = null;
    } catch (error) {
      console.error('Failed to initialize local model:', error);
      this.models.local = null;
    }
  }
  
  // Get available models
  getAvailableModels(): string[] {
    const models = [];
    if (this.models.local) models.push('local');
    if (this.models.openai) models.push('openai');
    if (this.models.google) models.push('google');
    if (this.models.anthropic) models.push('anthropic');
    return models;
  }
}