import { RealtimeSession } from '@humeai/voice';
import { ElevenLabsClient } from 'elevenlabs';

export class VoiceEngine {
  private humeSession: RealtimeSession;
  private elevenlabs: ElevenLabsClient;
  
  constructor() {
    this.humeSession = new RealtimeSession({
      apiKey: process.env.HUME_API_KEY!,
      settings: {
        language: 'auto-detect',
        interruptibility: 'high',
        latency: 'ultra-low'
      }
    });
    
    this.elevenlabs = new ElevenLabsClient({
      apiKey: process.env.ELEVENLABS_API_KEY!
    });
  }
  
  async startListening(callbacks: {
    onTranscript: (text: string) => void;
    onEmotion: (emotion: string) => void;
    onListeningChanged: (isListening: boolean) => void;
  }) {
    this.humeSession.on('message', (message) => {
      if (message.type === 'user_message') {
        // Get transcript
        const text = message.text;
        callbacks.onTranscript(text);
        
        // Get emotion
        const emotions = message.models?.prosody?.scores || {};
        const dominantEmotion = this.getDominantEmotion(emotions);
        callbacks.onEmotion(dominantEmotion);
      }
    });
    
    // Start listening
    await this.humeSession.start();
    callbacks.onListeningChanged(true);
  }
  
  async stopListening() {
    await this.humeSession.stop();
  }
  
  async speak(text: string, options: VoiceOptions = {}) {
    const audio = await this.elevenlabs.generate({
      voice: options.voice || 'Rachel',
      text: text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: options.stability || 0.7,
        similarity_boost: options.similarity_boost || 0.8
      }
    });
    
    // Play audio
    await this.playAudio(audio);
  }
  
  private getDominantEmotion(emotions: any): string {
    const entries = Object.entries(emotions);
    if (entries.length === 0) return 'neutral';
    
    const sorted = entries.sort((a, b) => (b[1] as number) - (a[1] as number));
    return sorted[0][0];
  }
  
  private async playAudio(audio: ArrayBuffer) {
    // Implement audio playback based on platform
    // Web: AudioContext
    // Mobile: Native audio player
    // Desktop: System audio
  }
}