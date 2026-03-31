import { Target, Zap, Circle } from 'lucide-react';

interface CoachingAdviceProps {
  advice: {
    stroke: string;
    effect: string;
    thickness: string;
  };
}

const CoachingAdvice = ({ advice }: CoachingAdviceProps) => {
  return (
    <div className="bg-gray-800 rounded-2xl shadow-2xl p-6 border border-green-900/30">
      <h2 className="text-xl font-semibold text-green-400 mb-6">
        Coaching Advies
      </h2>

      <div className="space-y-6">
        <div className="bg-gray-900/50 rounded-xl p-5 border border-green-900/20">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-900/30 rounded-lg">
              <Target className="w-6 h-6 text-green-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2">Afstoot</h3>
              <p className="text-gray-300 leading-relaxed">{advice.stroke}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-5 border border-green-900/20">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-900/30 rounded-lg">
              <Zap className="w-6 h-6 text-green-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2">Effect</h3>
              <p className="text-gray-300 leading-relaxed">{advice.effect}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-5 border border-green-900/20">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-900/30 rounded-lg">
              <Circle className="w-6 h-6 text-green-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2">Dikte</h3>
              <p className="text-gray-300 leading-relaxed">{advice.thickness}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <div className="bg-green-900/20 rounded-xl p-4 border border-green-900/30">
            <p className="text-sm text-green-300 leading-relaxed">
              <span className="font-semibold">Pro Tip:</span> Visualiseer de baan voordat je stoot.
              Neem de tijd om je opstelling te controleren en focus op een vloeiende beweging.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoachingAdvice;
