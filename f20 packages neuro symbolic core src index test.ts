import { UltimateAIBrain } from './index';

describe('UltimateAIBrain', () => {
  let brain: UltimateAIBrain;
  
  beforeAll(async () => {
    brain = UltimateAIBrain.getInstance();
    await brain.initialize();
  });
  
  test('should process text input', async () => {
    const response = await brain.process({
      text: 'Hello, how are you?',
      userId: 'test-user'
    });
    
    expect(response).toBeDefined();
    expect(response.text).toBeDefined();
  });
  
  test('should handle voice input', async () => {
    const response = await brain.process({
      text: 'What is the weather today?',
      mode: 'voice',
      userId: 'test-user'
    });
    
    expect(response).toBeDefined();
  });
});