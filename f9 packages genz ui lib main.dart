import 'package:flutter/material.dart';
import 'package:glassmorphism/glassmorphism.dart';
import 'package:rive/rive.dart';
import 'package:genz_ui/ai_companion.dart';

void main() {
  runApp(const UltimateAIApp());
}

class UltimateAIApp extends StatelessWidget {
  const UltimateAIApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AI Pal',
      theme: ThemeData.dark().copyWith(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF00D4FF),
          brightness: Brightness.dark,
        ),
      ),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late AICompanion aiCompanion;
  bool isListening = false;
  String aiResponse = '';
  
  @override
  void initState() {
    super.initState();
    aiCompanion = AICompanion();
    aiCompanion.initialize();
  }
  
  void processInput(String text) {
    aiCompanion.process(text).then((response) {
      setState(() {
        aiResponse = response.text;
      });
    });
  }
  
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              Color(0xFF0A0A0F),
              Color(0xFF1A1A2E),
              Color(0xFF16213E),
            ],
          ),
        ),
        child: Stack(
          children: [
            // Background
            Positioned.fill(
              child: RiveAnimation.asset(
                'assets/space_background.riv',
                fit: BoxFit.cover,
              ),
            ),
            
            // UI Content
            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                children: [
                  // Header
                  _buildHeader(),
                  
                  const SizedBox(height: 20),
                  
                  // Chat Area
                  Expanded(
                    child: _buildChatArea(),
                  ),
                  
                  // Input Area
                  _buildInputArea(),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
  
  Widget _buildHeader() {
    return GlassmorphicContainer(
      width: double.infinity,
      height: 80,
      borderRadius: 20,
      blur: 20,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            // AI Avatar
            Container(
              width: 50,
              height: 50,
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF00D4FF), Color(0xFF7A00FF)],
                ),
                borderRadius: BorderRadius.circular(25),
              ),
              child: const Icon(Icons.smart_toy, color: Colors.white),
            ),
            
            const SizedBox(width: 16),
            
            // AI Info
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'AI PAL',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Text('Your ultimate companion'),
              ],
            ),
            
            const Spacer(),
            
            // Status
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(20),
                gradient: const LinearGradient(
                  colors: [Color(0xFF00D4FF), Color(0xFF7A00FF)],
                ),
              ),
              child: const Text(
                'Online',
                style: TextStyle(fontSize: 12),
              ),
            ),
          ],
        ),
      ),
    );
  }
  
  Widget _buildChatArea() {
    return GlassmorphicContainer(
      width: double.infinity,
      borderRadius: 20,
      blur: 20,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            // Messages
            Expanded(
              child: ListView(
                children: [
                  _buildMessage(
                    'Hey! I\'m your AI Pal. Ready to make today awesome? 😎',
                    isAI: true,
                  ),
                  if (aiResponse.isNotEmpty)
                    _buildMessage(aiResponse, isAI: true),
                ],
              ),
            ),
            
            // Quick Actions
            _buildQuickActions(),
          ],
        ),
      ),
    );
  }
  
  Widget _buildMessage(String text, {bool isAI = false}) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (isAI)
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF00D4FF), Color(0xFF7A00FF)],
                ),
                borderRadius: BorderRadius.circular(20),
              ),
              child: const Icon(Icons.smart_toy, size: 20, color: Colors.white),
            )
          else
            const CircleAvatar(
              radius: 20,
              child: Icon(Icons.person),
            ),
          
          const SizedBox(width: 12),
          
          Expanded(
            child: GlassmorphicContainer(
              width: double.infinity,
              borderRadius: 20,
              blur: 10,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Text(
                  text,
                  style: const TextStyle(fontSize: 16),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
  
  Widget _buildQuickActions() {
    final actions = [
      {'icon': Icons.calendar_today, 'label': 'Plan Day'},
      {'icon': Icons.music_note, 'label': 'Play Music'},
      {'icon': Icons.lightbulb, 'label': 'Get Ideas'},
      {'icon': Icons.code, 'label': 'Code Help'},
    ];
    
    return Wrap(
      spacing: 12,
      runSpacing: 12,
      children: actions.map((action) {
        return GestureDetector(
          onTap: () => processInput(action['label']!),
          child: GlassmorphicContainer(
            width: 80,
            height: 80,
            borderRadius: 20,
            blur: 10,
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(action['icon'], color: Colors.white),
                const SizedBox(height: 8),
                Text(
                  action['label']!,
                  style: const TextStyle(fontSize: 12),
                ),
              ],
            ),
          ),
        );
      }).toList(),
    );
  }
  
  Widget _buildInputArea() {
    return GlassmorphicContainer(
      width: double.infinity,
      height: 120,
      borderRadius: 20,
      blur: 20,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            // Voice Button
            GestureDetector(
              onTap: () {
                setState(() {
                  isListening = !isListening;
                });
              },
              child: Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: const LinearGradient(
                    colors: [Color(0xFF00D4FF), Color(0xFF7A00FF)],
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.blue.withOpacity(0.5),
                      blurRadius: 10,
                      spreadRadius: 2,
                    ),
                  ],
                ),
                child: Icon(
                  isListening ? Icons.mic_off : Icons.mic,
                  color: Colors.white,
                  size: 30,
                ),
              ),
            ),
            
            const SizedBox(height: 12),
            
            // Text Input
            TextField(
              decoration: InputDecoration(
                hintText: 'Type or say anything...',
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(15),
                  borderSide: BorderSide.none,
                ),
                filled: true,
                fillColor: Colors.white.withOpacity(0.1),
                suffixIcon: IconButton(
                  icon: const Icon(Icons.send, color: Color(0xFF00D4FF)),
                  onPressed: () {
                    if (aiResponse.isNotEmpty) {
                      processInput(aiResponse);
                    }
                  },
                ),
              ),
              onSubmitted: (text) {
                processInput(text);
              },
            ),
          ],
        ),
      ),
    );
  }
}