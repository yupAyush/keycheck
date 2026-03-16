import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

type Provider = 'openai' | 'claude' | 'gemini';
type Status = 'idle' | 'loading' | 'success' | 'error';

interface ProviderConfig {
  name: string;
  color: string;
  icon: string;
}

interface ModelInfo {
  id: string;
  name?: string;
}

const providers: Record<Provider, ProviderConfig> = {
  openai: {
    name: 'OpenAI',
    color: '#10a37f',
    icon: '',
  },
  claude: {
    name: 'Claude',
    color: '#cc785c',
    icon: '',
  },
  gemini: {
    name: 'Gemini',
    color: '#4285f4',
    icon: '',
  },
};

// Animated Background Doodles Component
const AnimatedBackground = () => {
  const doodles = [
    { type: 'circle', x: '10%', y: '20%', size: 40, delay: 0 },
    { type: 'square', x: '85%', y: '15%', size: 50, delay: 0.5 },
    { type: 'triangle', x: '75%', y: '70%', size: 35, delay: 1 },
    { type: 'star', x: '15%', y: '75%', size: 45, delay: 1.5 },
    { type: 'spiral', x: '90%', y: '85%', size: 30, delay: 2 },
    { type: 'zigzag', x: '5%', y: '50%', size: 60, delay: 0.3 },
    { type: 'circle', x: '50%', y: '10%', size: 25, delay: 0.8 },
    { type: 'square', x: '30%', y: '90%', size: 40, delay: 1.2 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {doodles.map((doodle, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: doodle.x, top: doodle.y }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ 
            opacity: [0.1, 0.3, 0.1],
            scale: [1, 1.1, 1],
            rotate: [0, 10, -10, 0],
          }}
          transition={{
            duration: 4,
            delay: doodle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <svg
            width={doodle.size}
            height={doodle.size}
            viewBox="0 0 50 50"
            className="text-ink/20"
          >
            {doodle.type === 'circle' && (
              <circle
                cx="25"
                cy="25"
                r="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="5,3"
              />
            )}
            {doodle.type === 'square' && (
              <rect
                x="8"
                y="8"
                width="34"
                height="34"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                rx="5"
              />
            )}
            {doodle.type === 'triangle' && (
              <polygon
                points="25,5 45,40 5,40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {doodle.type === 'star' && (
              <polygon
                points="25,2 31,18 48,18 35,29 40,46 25,36 10,46 15,29 2,18 19,18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {doodle.type === 'spiral' && (
              <path
                d="M25,25 m-15,0 a15,15 0 1,1 30,0 a15,15 0 1,1 -30,0 M25,25 m-10,0 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
            {doodle.type === 'zigzag' && (
              <polyline
                points="5,25 15,10 25,25 35,10 45,25"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        </motion.div>
      ))}
      
      {/* Floating pencil marks */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={`mark-${i}`}
          className="absolute w-16 h-1 bg-ink/10 rounded-full"
          style={{
            left: `${15 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
          }}
          animate={{
            x: [0, 20, 0],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: 5 + i,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
      
      {/* Scribble circles */}
      {[...Array(4)].map((_, i) => (
        <motion.div
          key={`scribble-${i}`}
          className="absolute"
          style={{
            right: `${10 + i * 20}%`,
            bottom: `${15 + (i % 2) * 30}%`,
          }}
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 20 + i * 5,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <svg width="30" height="30" viewBox="0 0 30 30" className="text-ink/15">
            <circle
              cx="15"
              cy="15"
              r="12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="2,4"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};

// API Testing Functions
const testOpenAIKey = async (apiKey: string): Promise<{ success: boolean; message: string; models: ModelInfo[] }> => {
  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      const models = data.data?.map((m: any) => ({ id: m.id, name: m.id })) || [];
      return { 
        success: true, 
        message: `Key is Active!`,
        models: models.sort((a: ModelInfo, b: ModelInfo) => a.id.localeCompare(b.id))
      };
    } else {
      const error = await response.json();
      if (response.status === 401) {
        return { 
          success: false, 
          message: 'API key doesn\'t work or expired',
          models: []
        };
      }
      return { 
        success: false, 
        message: error.error?.message || `Error: ${response.status} ${response.statusText}`,
        models: []
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Network error. Check your connection.',
      models: []
    };
  }
};

const testClaudeKey = async (apiKey: string): Promise<{ success: boolean; message: string; models: ModelInfo[] }> => {
  const claudeModels = [
    { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus' },
    { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet' },
    { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku' },
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet' },
    { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku' },
  ];

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      }),
    });

    if (response.ok) {
      return { 
        success: true, 
        message: 'Key is Active!',
        models: claudeModels
      };
    } else {
      const error = await response.json();
      if (response.status === 401 || (error.error?.type === 'authentication_error')) {
        return { 
          success: false, 
          message: 'API key doesn\'t work or expired',
          models: []
        };
      }
      return { 
        success: false, 
        message: error.error?.message || `Error: ${response.status} ${response.statusText}`,
        models: []
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Network error. Check your connection.',
      models: []
    };
  }
};

const testGeminiKey = async (apiKey: string): Promise<{ success: boolean; message: string; models: ModelInfo[] }> => {
  try {
    // Use listModels endpoint to check if API key is valid
    // This returns all models available to the key
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}&pageSize=100`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.ok) {
      const data = await response.json();
      const models = data.models?.map((m: any) => ({ 
        id: m.name.replace('models/', ''), 
        name: m.displayName || m.name.replace('models/', '') 
      })) || [];
      
      return { 
        success: true, 
        message: 'Key is Active!',
        models: models.sort((a: ModelInfo, b: ModelInfo) => a.id.localeCompare(b.id))
      };
    } else {
      const error = await response.json();
      if (response.status === 400 || response.status === 401 || response.status === 403) {
        return { 
          success: false, 
          message: 'API key doesn\'t work or expired',
          models: []
        };
      }
      return { 
        success: false, 
        message: error.error?.message || `Error: ${response.status} ${response.statusText}`,
        models: []
      };
    }
  } catch (error) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Network error. Check your connection.',
      models: []
    };
  }
};

const testAPIKey = async (
  provider: Provider, 
  apiKey: string
): Promise<{ success: boolean; message: string; models: ModelInfo[] }> => {
  switch (provider) {
    case 'openai':
      return testOpenAIKey(apiKey);
    case 'claude':
      return testClaudeKey(apiKey);
    case 'gemini':
      return testGeminiKey(apiKey);
    default:
      return { success: false, message: 'Unknown provider', models: [] };
  }
};

// Doodle Checkmark SVG Component
const DoodleCheckmark = () => (
  <motion.svg
    width="60"
    height="60"
    viewBox="0 0 60 60"
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    transition={{ type: "spring", stiffness: 200, damping: 15 }}
  >
    <motion.circle
      cx="30"
      cy="30"
      r="25"
      fill="none"
      stroke="#4caf50"
      strokeWidth="3"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    />
    <motion.path
      d="M18 30 L26 38 L42 22"
      fill="none"
      stroke="#4caf50"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
    />
  </motion.svg>
);

// Doodle Cross SVG Component
const DoodleCross = () => (
  <motion.svg
    width="60"
    height="60"
    viewBox="0 0 60 60"
    initial={{ scale: 0, rotate: -180 }}
    animate={{ scale: 1, rotate: 0 }}
    transition={{ type: "spring", stiffness: 200, damping: 15 }}
  >
    <motion.circle
      cx="30"
      cy="30"
      r="25"
      fill="none"
      stroke="#f44336"
      strokeWidth="3"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    />
    <motion.path
      d="M20 20 L40 40"
      fill="none"
      stroke="#f44336"
      strokeWidth="4"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, delay: 0.2, ease: "easeOut" }}
    />
    <motion.path
      d="M40 20 L20 40"
      fill="none"
      stroke="#f44336"
      strokeWidth="4"
      strokeLinecap="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, delay: 0.4, ease: "easeOut" }}
    />
  </motion.svg>
);

// Loading Spinner Component
const DoodleSpinner = () => (
  <motion.svg
    width="50"
    height="50"
    viewBox="0 0 50 50"
    animate={{ rotate: 360 }}
    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
  >
    <circle
      cx="25"
      cy="25"
      r="20"
      fill="none"
      stroke="#1a1a1a"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="60 100"
    />
  </motion.svg>
);

// Models List Component
const ModelsList = ({ models }: { models: ModelInfo[] }) => {
  if (models.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="mt-4 pt-4 border-t-2 border-dashed border-ink/20"
    >
      <p className="text-sm font-doodle font-bold text-ink/70 mb-2">
        Available Models ({models.length}):
      </p>
      <div className="max-h-40 overflow-y-auto pr-2 space-y-1">
        {models.map((model, index) => (
          <motion.div
            key={model.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center gap-2 text-sm font-handwritten"
          >
            <span className="text-xs">📌</span>
            <span className="text-ink/80">{model.name || model.id}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

function App() {
  const [selectedProvider, setSelectedProvider] = useState<Provider>('openai');
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [shakeInput, setShakeInput] = useState(false);

  const handleTest = async () => {
    if (!apiKey.trim()) {
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 500);
      return;
    }

    setStatus('loading');
    setMessage('');
    setModels([]);

    const result = await testAPIKey(selectedProvider, apiKey);
    
    setStatus(result.success ? 'success' : 'error');
    setMessage(result.message);
    setModels(result.models);
  };

  const handleProviderChange = (provider: Provider) => {
    setSelectedProvider(provider);
    setStatus('idle');
    setMessage('');
    setModels([]);
  };

  const clearKey = () => {
    setApiKey('');
    setStatus('idle');
    setMessage('');
    setModels([]);
  };

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />
      
      <div className="relative z-10 flex items-center justify-center p-4 min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg"
        >
          {/* Header */}
          <motion.div 
            className="text-center mb-8"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            <h1 className="text-6xl font-doodle font-bold text-yellow-400 mb-2">
              <span className="doodle-underline">check</span>key
            </h1>
            <p className="text-lg text-white font-handwritten">
              Test your API keys with a sketch! 
            </p>
          </motion.div>

          {/* Main Card */}
          <div className="doodle-card bg-white/90 backdrop-blur-sm">
            {/* Provider Tabs */}
            <div className="flex justify-center mb-6 -mt-2">
              <div className="flex gap-1 bg-paper/50 p-1 rounded-t-xl border-2 border-ink border-b-0">
                {(Object.keys(providers) as Provider[]).map((provider) => (
                  <motion.button
                    key={provider}
                    onClick={() => handleProviderChange(provider)}
                    className={`doodle-tab ${selectedProvider === provider ? 'doodle-tab-active' : ''}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      backgroundColor: selectedProvider === provider ? providers[provider].color : undefined,
                    }}
                  >
                    <span className="mr-1">{providers[provider].icon}</span>
                    {providers[provider].name}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Provider Info */}
            <motion.div
              key={selectedProvider}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="text-center mb-4"
            >
              <span 
                className="inline-block px-3 py-1 text-sm font-bold rounded-full"
                style={{ 
                  backgroundColor: `${providers[selectedProvider].color}20`,
                  color: providers[selectedProvider].color,
                  border: `2px solid ${providers[selectedProvider].color}`,
                }}
              >
                Testing {providers[selectedProvider].name} API Key
              </span>
            </motion.div>

            {/* API Key Input */}
            <div className="mb-6">
              <label className="block text-lg font-doodle font-bold text-ink mb-2">
                Paste your API key here:
              </label>
              <motion.div
                animate={shakeInput ? { x: [-5, 5, -5, 5, 0] } : {}}
                transition={{ duration: 0.4 }}
                className="relative"
              >
                <textarea
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={`Enter your ${providers[selectedProvider].name} API key...`}
                  className="doodle-input min-h-[100px] resize-none"
                  spellCheck={false}
                  autoComplete="off"
                />
                {apiKey && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={clearKey}
                    className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center bg-ink text-paper rounded-full text-sm hover:bg-doodle-error transition-colors"
                    title="Clear"
                  >
                    ×
                  </motion.button>
                )}
              </motion.div>
              <p className="text-sm text-ink/60 mt-2 font-handwritten">
                 Your key stays in your browser. No data is sent to our servers.
              </p>
            </div>

            {/* Test Button */}
            <motion.button
              onClick={handleTest}
              disabled={status === 'loading'}
              className={`doodle-btn doodle-btn-primary w-full text-xl ${status === 'loading' ? 'opacity-70 cursor-not-allowed' : 'scribble-hover'}`}
              whileHover={status !== 'loading' ? { scale: 1.02 } : {}}
              whileTap={status !== 'loading' ? { scale: 0.98 } : {}}
            >
              {status === 'loading' ? (
                <span className="flex items-center justify-center gap-2">
                  <DoodleSpinner />
                  Testing...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>🧪</span>
                  Test Key
                  <span>🔑</span>
                </span>
              )}
            </motion.button>

            {/* Status Display */}
            <AnimatePresence mode="wait">
              {status !== 'idle' && status !== 'loading' && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className={`mt-6 p-4 rounded-doodle border-3 ${
                    status === 'success' 
                      ? 'border-doodle-success bg-doodle-success/10' 
                      : 'border-doodle-error bg-doodle-error/10'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">
                      {status === 'success' ? <DoodleCheckmark /> : <DoodleCross />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-xl font-doodle font-bold ${
                        status === 'success' ? 'text-doodle-success' : 'text-doodle-error'
                      }`}>
                        {status === 'success' ? 'Key is Active!' : 'Test Failed'}
                      </h3>
                      <p className="text-ink/80 font-handwritten mt-1 text-lg">
                        {message}
                      </p>
                      
                      {/* Models List */}
                      {status === 'success' && <ModelsList models={models} />}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tips Section */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 pt-4 border-t-2 border-dashed border-ink/30"
            >
              <p className="text-sm text-ink/60 font-handwritten text-center">
                 Tip: You can find your API keys in your{' '}
                <a 
                  href={
                    selectedProvider === 'openai' 
                      ? 'https://platform.openai.com/api-keys'
                      : selectedProvider === 'claude'
                      ? 'https://console.anthropic.com/settings/keys'
                      : 'https://aistudio.google.com/app/apikey'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-highlighter hover:bg-ink px-1 rounded transition-colors"
                >
                  {providers[selectedProvider].name} dashboard
                </a>
              </p>
            </motion.div>
          </div>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-center mt-6 text-ink/50 font-handwritten text-sm"
          >
             All tests run client-side
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

export default App;
