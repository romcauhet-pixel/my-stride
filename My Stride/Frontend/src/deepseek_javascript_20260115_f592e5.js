import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Activity, 
  Brain,
  User,
  Zap,
  Clock,
  Target,
  Heart,
  TrendingUp,
  Loader2,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import './index.css';

const App = () => {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('mystride_chat');
    return saved ? JSON.parse(saved) : [
      {
        id: Date.now(),
        role: 'assistant',
        content: `# 🏃‍♂️ Bienvenue sur **MyStride AI** !

**Votre coach running personnel propulsé par DeepSeek AI.** 🤖

Je suis là pour vous aider à :
✅ **Créer des plans d'entraînement** personnalisés
✅ **Comprendre la physiologie** de la course
✅ **Progresser intelligemment** sans blessure
✅ **Atteindre vos objectifs** (5km, 10km, semi, marathon)

## 🎯 **Pour commencer :**
Dites-moi simplement :
- Votre **niveau** (débutant, intermédiaire, confirmé)
- Votre **objectif** et échéance
- Votre **disponibilité** hebdomadaire

*Exemple : "Je suis débutant, je veux courir 5km en 2 mois"*`,
        timestamp: new Date().toISOString(),
        type: 'welcome'
      }
    ];
  });
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const messagesEndRef = useRef(null);

  // Sauvegarder les messages
  useEffect(() => {
    localStorage.setItem('mystride_chat', JSON.stringify(messages));
  }, [messages]);

  // Vérifier la connexion
  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const response = await fetch('/api/health');
      if (response.ok) {
        setConnectionStatus('connected');
      } else {
        setConnectionStatus('error');
      }
    } catch (error) {
      setConnectionStatus('error');
    }
  };

  // Défilement automatique
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Rendu Markdown simplifié
  const renderContent = (content) => {
    const lines = content.split('\n');
    return lines.map((line, i) => {
      if (line.startsWith('# ')) {
        return <h1 key={i} className="text-2xl md:text-3xl font-bold text-purple-300 mb-4">{line.slice(2)}</h1>;
      } else if (line.startsWith('## ')) {
        return <h2 key={i} className="text-xl md:text-2xl font-bold text-purple-200 mb-3 mt-6">{line.slice(3)}</h2>;
      } else if (line.startsWith('✅') || line.startsWith('🎯') || line.startsWith('🏃')) {
        return <p key={i} className="text-gray-200 mb-3 flex items-start gap-2">
          <span className="text-purple-400 mt-1">{line.charAt(0)}</span>
          <span>{line.slice(1)}</span>
        </p>;
      } else if (line.startsWith('- ')) {
        return <li key={i} className="text-gray-200 mb-2 ml-4 flex">
          <span className="text-purple-400 mr-2">•</span>
          {line.slice(2)}
        </li>;
      } else if (line.trim() === '') {
        return <br key={i} />;
      } else {
        return <p key={i} className="text-gray-200 mb-3 leading-relaxed">{line}</p>;
      }
    });
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.filter(m => m.type !== 'welcome').map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      const data = await response.json();
      
      const assistantMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.message,
        timestamp: new Date().toISOString(),
        demo: data.demo
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Erreur:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Désolé, une erreur est survenue. Voici mes conseils généraux :

**Pour les débutants** : Commencez par 3 séances de 20-30min par semaine en alternance marche/course.

**Pour progresser** : Suivez la règle 80/20 (80% à allure facile, 20% à intensité).

**Prévention** : Écoutez votre corps et augmentez progressivement.

Réessayez dans quelques instants !`,
        timestamp: new Date().toISOString(),
        error: true
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    if (window.confirm('Voulez-vous effacer toute la conversation ?')) {
      const welcomeMessage = {
        id: Date.now(),
        role: 'assistant',
        content: `# Nouvelle conversation ! 🆕

**Bonjour ! Je suis votre coach running MyStride.**

Prêt à créer votre plan d'entraînement personnalisé ?

Dites-moi :
1. Votre niveau et expérience
2. Vos objectifs running
3. Votre disponibilité`,
        timestamp: new Date().toISOString(),
        type: 'welcome'
      };
      
      setMessages([welcomeMessage]);
      localStorage.setItem('mystride_chat', JSON.stringify([welcomeMessage]));
    }
  };

  const quickQuestions = [
    "Je suis débutant, plan pour 5km",
    "Comment améliorer mon 10km ?",
    "Préparation marathon 4h",
    "Blessure au genou en courant",
    "Calculer ma VMA facilement",
    "Nutrition avant une course"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      {/* Header */}
      <header className="bg-gray-900/80 backdrop-blur border-b border-purple-500/30 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Activity className="text-purple-400" size={32} />
                <div className="absolute -top-1 -right-1">
                  <div className={`w-2 h-2 rounded-full ${
                    connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                    connectionStatus === 'error' ? 'bg-red-500' :
                    'bg-yellow-500 animate-pulse'
                  }`} />
                </div>
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-white">
                  MyStride <span className="text-purple-400">AI</span>
                </h1>
                <p className="text-gray-400 text-sm">Coach Running Intelligent</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-gray-800/50 rounded-full">
                <Brain size={16} className="text-purple-400" />
                <span className="text-sm text-gray-300">DeepSeek AI</span>
              </div>
              
              <button
                onClick={clearChat}
                className="text-sm text-gray-400 hover:text-red-400 transition-colors px-3 py-1 bg-gray-800/50 rounded-lg"
              >
                Nouveau
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Messages */}
        <div className="space-y-6 mb-8">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
            >
              <div
                className={`max-w-[90%] md:max-w-[80%] rounded-2xl p-5 ${
                  msg.role === 'user'
                    ? 'bg-purple-600 text-white'
                    : msg.error
                    ? 'bg-red-900/30 border border-red-500/30'
                    : msg.demo
                    ? 'bg-yellow-900/20 border border-yellow-500/30'
                    : msg.type === 'welcome'
                    ? 'bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-500/30'
                    : 'bg-gray-800/80 backdrop-blur border border-gray-700'
                }`}
              >
                {/* En-tête du message */}
                <div className="flex items-center gap-2 mb-3">
                  <div className={`p-1.5 rounded-full ${
                    msg.role === 'user' ? 'bg-purple-500' : 'bg-purple-600'
                  }`}>
                    {msg.role === 'user' ? (
                      <User size={14} className="text-white" />
                    ) : (
                      <Brain size={14} className="text-white" />
                    )}
                  </div>
                  <span className="text-sm font-medium">
                    {msg.role === 'user' ? 'Vous' : 'Coach MyStride'}
                  </span>
                  <span className="text-xs text-gray-400 ml-auto">
                    {new Date(msg.timestamp).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </span>
                </div>
                
                {/* Contenu */}
                <div className="prose prose-invert max-w-none">
                  {renderContent(msg.content)}
                </div>
                
                {/* Badge démo */}
                {msg.demo && (
                  <div className="mt-3 pt-3 border-t border-yellow-500/30">
                    <span className="text-xs text-yellow-400 flex items-center gap-1">
                      <AlertCircle size={12} />
                      Mode démo - Réponse générique
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {/* Indicateur de chargement */}
          {isLoading && (
            <div className="flex justify-start animate-fade-in">
              <div className="bg-gray-800/80 backdrop-blur rounded-2xl p-5 border border-purple-500/30 max-w-[80%]">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-10 h-10 border-3 border-purple-500/30 rounded-full"></div>
                    <div className="absolute top-0 left-0 w-10 h-10 border-3 border-t-purple-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                  </div>
                  <div>
                    <p className="text-purple-300 font-medium">Coach analyse...</p>
                    <p className="text-gray-400 text-sm">DeepSeek AI en action</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Questions rapides */}
        {!isLoading && input === '' && (
          <div className="mb-6">
            <p className="text-gray-400 text-sm mb-3 flex items-center gap-2">
              <Zap size={16} />
              Questions rapides :
            </p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((question, idx) => (
                <button
                  key={idx}
                  onClick={() => setInput(question)}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition-colors hover:scale-[1.02] active:scale-[0.98]"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Zone de saisie */}
        <div className="sticky bottom-0 bg-gray-900/80 backdrop-blur pt-4 pb-6 border-t border-gray-800">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Parlez à votre coach AI (objectifs, questions, données physiologiques...)"
                className="w-full bg-gray-800 text-white rounded-xl px-4 py-3 border border-gray-700 focus:border-purple-500 focus:outline-none resize-none placeholder-gray-500 pr-12"
                rows="2"
                disabled={isLoading}
              />
              <div className="absolute right-3 bottom-3 text-gray-500">
                <MessageSquare size={20} />
              </div>
            </div>
            
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:from-gray-700 disabled:to-gray-800 text-white rounded-xl px-5 py-3 transition-all duration-200 flex items-center gap-2 font-medium self-end disabled:cursor-not-allowed hover:shadow-lg hover:shadow-purple-500/20"
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span className="hidden md:inline">Envoi...</span>
                </>
              ) : (
                <>
                  <Send size={20} />
                  <span className="hidden md:inline">Envoyer</span>
                </>
              )}
            </button>
          </div>
          
          {/* Informations */}
          <div className="mt-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                  connectionStatus === 'error' ? 'bg-red-500' :
                  'bg-yellow-500'
                }`} />
                <span className="text-gray-400">
                  {connectionStatus === 'connected' ? 'DeepSeek AI connecté' :
                   connectionStatus === 'error' ? 'Mode démo actif' :
                   'Connexion...'}
                </span>
              </div>
              
              <div className="hidden md:flex items-center gap-2 text-gray-500">
                <Heart size={14} />
                <span>Coach personnalisé</span>
              </div>
            </div>
            
            <div className="text-xs text-gray-500">
              <p>Propulsé par DeepSeek AI • Messages sauvegardés localement</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-gray-900/50 py-6">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <h3 className="text-lg font-bold text-white mb-2 flex items-center justify-center md:justify-start gap-2">
                <Sparkles className="text-purple-400" size={20} />
                MyStride AI
              </h3>
              <p className="text-gray-400 text-sm">
                Coach running intelligent pour tous les niveaux
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <a
                href="https://platform.deepseek.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-purple-400 transition-colors text-sm flex items-center gap-2"
              >
                <Brain size={16} />
                DeepSeek API
              </a>
              
              <button
                onClick={() => window.location.reload()}
                className="text-gray-400 hover:text-purple-400 transition-colors text-sm"
              >
                Actualiser
              </button>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-800 text-center">
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} MyStride AI • Tous droits réservés
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;