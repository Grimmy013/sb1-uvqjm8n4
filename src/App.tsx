import { useState } from 'react';
import { Camera, Upload } from 'lucide-react';
import BilliardTable from './components/BilliardTable';
import CoachingAdvice from './components/CoachingAdvice';

interface BallPosition {
  color: 'white' | 'yellow' | 'red';
  x: number;
  y: number;
}

interface AnalysisResult {
  balls: BallPosition[];
  shotPath: { fromX: number; fromY: number; toX: number; toY: number; viaX?: number; viaY?: number };
  advice: {
    stroke: string;
    effect: string;
    thickness: string;
  };
}

function App() {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImage(result);
        analyzeImage(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      await new Promise((resolve) => {
        video.onloadedmetadata = resolve;
      });

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);

      stream.getTracks().forEach(track => track.stop());

      const imageData = canvas.toDataURL('image/jpeg');
      setImage(imageData);
      analyzeImage(imageData);
    } catch (error) {
      console.error('Camera access denied:', error);
      alert('Camera toegang geweigerd. Gebruik de upload knop.');
    }
  };

  const analyzeImage = async (imageData: string) => {
    setAnalyzing(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-billiard`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ image: imageData }),
        }
      );

      if (!response.ok) {
        throw new Error('Analyse mislukt');
      }

      const result = await response.json();
      setAnalysis(result);
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Er is een fout opgetreden bij de analyse. Probeer het opnieuw.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-green-400 mb-2">Biljart Coach</h1>
          <p className="text-gray-300 text-lg">AI-gestuurde analyse voor de perfecte carambole</p>
        </div>

        {!image ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-gray-800 rounded-2xl shadow-2xl p-12 border border-green-900/30">
              <div className="text-center mb-8">
                <div className="inline-block p-6 bg-green-900/20 rounded-full mb-4">
                  <Camera className="w-16 h-16 text-green-400" />
                </div>
                <h2 className="text-2xl font-semibold text-white mb-2">
                  Start je analyse
                </h2>
                <p className="text-gray-400">
                  Maak een foto of upload een afbeelding van de biljartopstelling
                </p>
              </div>

              <div className="space-y-4">
                <button
                  onClick={handleCameraCapture}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg shadow-green-900/50"
                >
                  <Camera className="w-6 h-6" />
                  Maak een foto
                </button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-gray-800 text-gray-400">of</span>
                  </div>
                </div>

                <label className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer border-2 border-dashed border-gray-600 hover:border-green-600">
                  <Upload className="w-6 h-6" />
                  Upload een foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto">
            {analyzing ? (
              <div className="bg-gray-800 rounded-2xl shadow-2xl p-12 text-center border border-green-900/30">
                <div className="inline-block p-6 bg-green-900/20 rounded-full mb-4 animate-pulse">
                  <Camera className="w-16 h-16 text-green-400" />
                </div>
                <h2 className="text-2xl font-semibold text-white mb-2">
                  Analyseren...
                </h2>
                <p className="text-gray-400">
                  AI detecteert de ballen en berekent de optimale stoot
                </p>
              </div>
            ) : analysis ? (
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-gray-800 rounded-2xl shadow-2xl p-6 border border-green-900/30">
                  <h2 className="text-xl font-semibold text-green-400 mb-4">
                    Biljart Analyse
                  </h2>
                  <BilliardTable
                    image={image}
                    balls={analysis.balls}
                    shotPath={analysis.shotPath}
                  />
                  <button
                    onClick={() => {
                      setImage(null);
                      setAnalysis(null);
                    }}
                    className="w-full mt-4 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
                  >
                    Nieuwe analyse
                  </button>
                </div>

                <CoachingAdvice advice={analysis.advice} />
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
