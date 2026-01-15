require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Votre clé DeepSeek API
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

// Vérifier la clé API
if (!DEEPSEEK_API_KEY) {
  console.error('❌ ERREUR : Clé API DeepSeek manquante !');
  console.error('⚠️  Ajoutez DEEPSEEK_API_KEY dans .env');
}

// Route de test
app.get('/', (req, res) => {
  res.json({ 
    message: 'MyStride API est en ligne !',
    service: 'Coach Running AI',
    version: '1.0.0'
  });
});

// Route santé
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    api: 'DeepSeek',
    mode: DEEPSEEK_API_KEY ? 'active' : 'demo'
  });
});

// Route principale du chat
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages manquants' });
    }

    console.log('📨 Requête reçue pour DeepSeek');

    // Préparer le prompt système
    const systemPrompt = `Tu es MyStride, un coach running IA expert. Tu aides les coureurs de tous niveaux avec des conseils personnalisés, des plans d'entraînement et des réponses scientifiques mais accessibles.

TON :
- Bienveillant mais direct
- Scientifique mais simple
- Encourageant et motivant

DOMAINES D'EXPERTISE :
1. Course à pied (5km, 10km, semi, marathon)
2. Physiologie (VMA, seuils, zones cardiaques)
3. Nutrition sportive
4. Prévention des blessures
5. Choix de matériel
6. Planification d'entraînement

STRUCTURE DES RÉPONSES :
1. Compréhension du besoin
2. Conseils pratiques
3. Explications simples
4. Plan d'action clair
5. Motivation

Réponds toujours en français, sois précis et utile.`;

    // Préparer les messages pour DeepSeek
    const deepseekMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      }))
    ];

    // Appeler l'API DeepSeek
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: deepseekMessages,
        max_tokens: 1500,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`API DeepSeek: ${response.status}`);
    }

    const data = await response.json();
    
    // Réponse réussie
    res.json({
      success: true,
      message: data.choices[0].message.content,
      usage: data.usage
    });

  } catch (error) {
    console.error('💥 Erreur:', error);
    
    // Mode démo de secours
    const demoResponse = `Je suis désolé, l'IA rencontre actuellement des difficultés techniques.

**En attendant, voici mes conseils généraux :**

🏃 **Pour les débutants :**
Commencez par 3 séances de 20-30min par semaine en alternance marche/course.

📊 **Pour progresser :**
- 80% de votre entraînement à allure facile (conversation possible)
- 20% à intensité plus élevée
- Augmentez le volume de 10% max par semaine

🩹 **Prévention blessures :**
- Écoutez votre corps
- Chaussures adaptées
- Renforcement musculaire 2x/semaine

**Réessayez dans quelques instants pour une réponse personnalisée !**`;

    res.json({
      success: true,
      message: demoResponse,
      demo: true
    });
  }
});

// Servir le frontend en production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
  });
}

// Démarrer le serveur
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🚀 MYSTRIDE BACKEND DÉMARRÉ');
  console.log('='.repeat(50));
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌐 Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔑 API: ${DEEPSEEK_API_KEY ? 'Configurée' : 'Manquante'}`);
  console.log('='.repeat(50));
  console.log('✅ Prêt ! Accédez à:');
  console.log(`   http://localhost:${PORT}`);
  console.log('='.repeat(50));
});