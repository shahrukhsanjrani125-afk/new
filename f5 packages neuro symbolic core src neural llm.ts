import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createOpenAI } from '@ai-sdk/openai';

// DeepSeek uses OpenAI-compatible API
import { DeepSeek } from './providers/deepseek';

// Types
interface Route {
  provider: string;
  model: string;
  task?: string; // Fixed: Added task property
}

interface AIResult {
  provider: string;
  model: string;
  result: any;
  latency: number;
  success: boolean;
  error?: any;
}

interface TaskAnalysis {
  complexity: number;
  domain: string;
  language: string;
  requiresCreativity: boolean;
  requiresReasoning: boolean;
  requiresSpeed: boolean;
}

export class AIOrchestrator {
  private providers: {
    openai?: OpenAI;
    anthropic?: Anthropic;
    google?: GoogleGenerativeAI;
    deepseek?: any;
  } = {};
  
  // Performance tracking
  private metrics = {
    totalRequests: 0,
    successRate: 0,
    avgLatency: 0,
    costPerRequest: 0
  };
  
  constructor() {
    this.initializeProviders();
  }
  
  private initializeProviders() {
    // Initialize only if API keys exist
    if (process.env.OPENAI_API_KEY) {
      this.providers.openai = new OpenAI({ 
        apiKey: process.env.OPENAI_API_KEY 
      });
    }
    
    if (process.env.ANTHROPIC_API_KEY) {
      this.providers.anthropic = new Anthropic({ 
        apiKey: process.env.ANTHROPIC_API_KEY 
      });
    }
    
    if (process.env.GOOGLE_AI_KEY) {
      this.providers.google = new GoogleGenerativeAI(
        process.env.GOOGLE_AI_KEY
      );
    }
    
    if (process.env.DEEPSEEK_API_KEY) {
      this.providers.deepseek = createOpenAI({
        baseURL: 'https://api.deepseek.com',
        apiKey: process.env.DEEPSEEK_API_KEY
      });
    }
    
    console.log(`🤖 Initialized ${Object.keys(this.providers).length} AI providers`);
  }
  
  async orchestrate(task: string, context: any = {}) {
    console.log('🎭 Orchestrating AI task:', task.substring(0, 50) + '...');
    
    // 1. Analyze task
    const analysis = await this.analyzeTask(task);
    
    // 2. Route to best AI(s)
    const routes = this.routeTask(analysis, task);
    
    // 3. Execute in parallel
    const results = await this.executeParallel(routes);
    
    // 4. Synthesize results
    const synthesized = await this.synthesizeResults(results);
    
    // 5. Update metrics
    this.updateMetrics(results, synthesized);
    
    return synthesized;
  }
  
  private async analyzeTask(task: string): Promise<TaskAnalysis> {
    // Quick analysis to determine best AI
    return {
      complexity: this.estimateComplexity(task),
      domain: this.detectDomain(task),
      language: this.detectLanguage(task),
      requiresCreativity: this.needsCreativity(task),
      requiresReasoning: this.needsReasoning(task),
      requiresSpeed: this.needsSpeed(task)
    };
  }
  
  private estimateComplexity(task: string): number {
    // Simple word count + special characters
    const words = task.split(/\s+/).length;
    const specialChars = (task.match(/[!@#$%^&*(),.?":{}|<>]/g) || []).length;
    return Math.min(1, (words / 100) + (specialChars / 10));
  }
  
  private detectDomain(task: string): string {
    const lowerTask = task.toLowerCase();
    if (lowerTask.includes('code') || lowerTask.includes('programming') || 
        lowerTask.includes('function') || lowerTask.includes('bug')) {
      return 'code';
    }
    if (lowerTask.includes('write') || lowerTask.includes('story') || 
        lowerTask.includes('creative') || lowerTask.includes('poem')) {
      return 'creative';
    }
    if (lowerTask.includes('math') || lowerTask.includes('solve') || 
        lowerTask.includes('calculate') || lowerTask.includes('logic')) {
      return 'reasoning';
    }
    return 'general';
  }
  
  private detectLanguage(task: string): string {
    // Simple language detection
    const chineseChars = (task.match(/[\u4e00-\u9fff]/g) || []).length;
    if (chineseChars > 0) return 'zh';
    return 'en'; // Default to English
  }
  
  private needsCreativity(task: string): boolean {
    const lowerTask = task.toLowerCase();
    return lowerTask.includes('write') || 
           lowerTask.includes('create') || 
           lowerTask.includes('story') ||
           lowerTask.includes('imagine') ||
           lowerTask.includes('poem') ||
           lowerTask.includes('song');
  }
  
  private needsReasoning(task: string): boolean {
    const lowerTask = task.toLowerCase();
    return lowerTask.includes('why') || 
           lowerTask.includes('how') || 
           lowerTask.includes('explain') ||
           lowerTask.includes('reason') ||
           lowerTask.includes('logic');
  }
  
  private needsSpeed(task: string): boolean {
    const lowerTask = task.toLowerCase();
    return lowerTask.includes('quick') || 
           lowerTask.includes('fast') || 
           lowerTask.includes('urgent') ||
           lowerTask.includes('asap') ||
           task.length < 20; // Short tasks
  }
  
  private routeTask(analysis: TaskAnalysis, task: string): Route[] {
    const routes: Route[] = [];
    
    // Add routes based on analysis
    if (analysis.requiresCreativity && this.providers.anthropic) {
      routes.push({ 
        provider: 'anthropic', 
        model: 'claude-3-5-sonnet-20241022',
        task: task
      });
    }
    
    if (analysis.requiresReasoning && this.providers.openai) {
      routes.push({ 
        provider: 'openai', 
        model: 'gpt-4o',
        task: task
      });
    }
    
    if (analysis.domain === 'code') {
      if (this.providers.deepseek) {
        routes.push({ 
          provider: 'deepseek', 
          model: 'deepseek-coder',
          task: task
        });
      } else if (this.providers.openai) {
        // Fallback to OpenAI for code
        routes.push({ 
          provider: 'openai', 
          model: 'gpt-4o',
          task: task
        });
      }
    }
    
    if (analysis.requiresSpeed && this.providers.google) {
      routes.push({ 
        provider: 'google', 
        model: 'gemini-1.5-flash',
        task: task
      });
    }
    
    // Default route if no specific routes
    if (routes.length === 0) {
      if (this.providers.openai) {
        routes.push({ 
          provider: 'openai', 
          model: 'gpt-4-turbo',
          task: task
        });
      } else if (this.providers.google) {
        routes.push({ 
          provider: 'google', 
          model: 'gemini-1.5-pro',
          task: task
        });
      }
    }
    
    console.log(`🛣️  Routed to ${routes.length} AI(s):`, 
      routes.map(r => `${r.provider} (${r.model})`).join(', '));
    
    return routes;
  }
  
  private async executeParallel(routes: Route[]): Promise<AIResult[]> {
    const promises = routes.map(async (route) => {
      const startTime = Date.now();
      
      try {
        const result = await this.executeWithProvider(route);
        
        return {
          provider: route.provider,
          model: route.model,
          result,
          latency: Date.now() - startTime,
          success: true
        };
      } catch (error: any) {
        console.error(`❌ ${route.provider} failed:`, error.message);
        
        return {
          provider: route.provider,
          model: route.model,
          result: null,
          error: error.message,
          latency: Date.now() - startTime,
          success: false
        };
      }
    });
    
    // Execute with timeout
    const timeoutPromise = new Promise<AIResult[]>((_, reject) => {
      setTimeout(() => reject(new Error('AI execution timeout')), 30000);
    });
    
    return await Promise.race([
      Promise.all(promises),
      timeoutPromise
    ]);
  }
  
  private async executeWithProvider(route: Route): Promise<any> {
    if (!route.task) {
      throw new Error('No task provided for execution');
    }
    
    switch (route.provider) {
      case 'openai':
        if (!this.providers.openai) throw new Error('OpenAI not initialized');
        return await this.providers.openai.chat.completions.create({
          model: route.model,
          messages: [{ role: 'user', content: route.task }],
          temperature: 0.7,
          max_tokens: 2000
        });

      case 'anthropic':
        if (!this.providers.anthropic) throw new Error('Anthropic not initialized');
        return await this.providers.anthropic.messages.create({
          model: route.model,
          max_tokens: 2000,
          messages: [{ role: 'user', content: route.task }]
        });

      case 'google':
        if (!this.providers.google) throw new Error('Google AI not initialized');
        const model = this.providers.google.getGenerativeModel({ 
          model: route.model 
        });
        const result = await model.generateContent(route.task);
        return await result.response;

      case 'deepseek':
        if (!this.providers.deepseek) throw new Error('DeepSeek not initialized');
        return await this.providers.deepseek.chat.completions.create({
          model: route.model,
          messages: [{ role: 'user', content: route.task }]
        });

      default:
        throw new Error(`Unknown provider: ${route.provider}`);
    }
  }
  
  private async synthesizeResults(results: AIResult[]): Promise<any> {
    // Filter successful results
    const successful = results.filter(r => r.success && r.result);
    
    if (successful.length === 0) {
      throw new Error('All AI providers failed');
    }
    
    if (successful.length === 1) {
      return this.extractContent(successful[0]);
    }
    
    // Multiple successful results - synthesize
    return await this.synthesizeMultiple(successful);
  }
  
  private extractContent(result: AIResult): string {
    switch (result.provider) {
      case 'openai':
        return result.result.choices[0]?.message?.content || '';
      case 'anthropic':
        return result.result.content[0]?.text || '';
      case 'google':
        return result.result.text() || '';
      case 'deepseek':
        return result.result.choices[0]?.message?.content || '';
      default:
        return '';
    }
  }
  
  private async synthesizeMultiple(results: AIResult[]): Promise<string> {
    // Use the best result based on score
    const bestResult = this.selectBestResult(results);
    
    // If we have multiple good results, combine insights
    if (results.length > 1) {
      return await this.combineInsights(results);
    }
    
    return this.extractContent(bestResult);
  }
  
  private selectBestResult(results: AIResult[]): AIResult {
    // Score each result
    const scored = results.map(result => ({
      ...result,
      score: this.scoreResult(result)
    }));
    
    // Return highest score
    return scored.sort((a, b) => b.score - a.score)[0];
  }
  
  private scoreResult(result: AIResult): number {
    let score = 0;
    
    // Lower latency = higher score (max 100 points)
    score += Math.max(0, 1000 - result.latency) / 10;
    
    // Provider quality scores
    const providerScores: Record<string, number> = {
      'openai': 90,
      'anthropic': 85,
      'google': 80,
      'deepseek': 75
    };
    
    score += providerScores[result.provider] || 50;
    
    // Penalize errors
    if (!result.success) score -= 100;
    
    return score;
  }
  
  private async combineInsights(results: AIResult[]): Promise<string> {
    // Extract all content
    const contents = results.map(r => this.extractContent(r));
    
    // Use the first provider to combine insights
    if (this.providers.openai) {
      const combinedPrompt = `
        Combine these AI responses into one coherent answer:
        
        ${contents.map((c, i) => `Response ${i + 1}:\n${c}`).join('\n\n')}
        
        Instructions:
        1. Take the best parts of each response
        2. Remove contradictions
        3. Keep it concise and helpful
        4. Maintain original intent
        
        Return only the combined response.
      `;
      
      const combined = await this.providers.openai.chat.completions.create({
        model: 'gpt-4-turbo',
        messages: [{ role: 'user', content: combinedPrompt }],
        temperature: 0.5
      });
      
      return combined.choices[0]?.message?.content || contents[0];
    }
    
    // Fallback to first response
    return contents[0];
  }
  
  private updateMetrics(results: AIResult[], finalResult: any): void {
    this.metrics.totalRequests++;
    
    const successful = results.filter(r => r.success).length;
    this.metrics.successRate = (successful / results.length) * 100;
    
    const totalLatency = results.reduce((sum, r) => sum + r.latency, 0);
    this.metrics.avgLatency = totalLatency / results.length;
    
    // Simple cost estimation (in cents)
    let cost = 0;
    results.forEach(r => {
      if (r.success) {
        // Approximate costs per 1K tokens
        const costMap: Record<string, number> = {
          'gpt-4o': 5, // $0.05 per 1K output tokens
          'gpt-4-turbo': 3,
          'claude-3-5-sonnet': 4,
          'gemini-1.5-flash': 0.5,
          'deepseek-coder': 0.2
        };
        cost += costMap[r.model] || 1;
      }
    });
    
    this.metrics.costPerRequest = cost / 100; // Convert to dollars
  }
  
  // Public method to get metrics
  getMetrics() {
    return { ...this.metrics };
  }
  
  // Public method to list available providers
  getAvailableProviders(): string[] {
    return Object.keys(this.providers);
  }
}