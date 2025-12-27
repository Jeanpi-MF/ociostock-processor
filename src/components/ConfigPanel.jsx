import React from 'react';
import { Settings, Info } from 'lucide-react';

const ConfigPanel = ({ config }) => {
    return (
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20 mb-6">
            <div className="flex items-center gap-3 mb-4">
                <Settings className="w-6 h-6 text-purple-400" />
                <h3 className="text-lg font-bold">Configuración</h3>
            </div>

            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg mb-3">
                <p className="text-sm text-blue-200">
                    ⚙️ <strong>Precio multiplier:</strong> {config.PRECIO_MULTIPLIER}x + ${config.PRECIO_INCREMENTO}
                </p>
                <p className="text-sm text-blue-200 mt-1">
                    💰 <strong>Precio mínimo web:</strong> ${config.PRECIO_MINIMO_WEB}
                </p>
            </div>

            <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
                <div className="flex items-start gap-2">
                    <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm text-indigo-200 font-semibold mb-1">
                            Columnas procesadas:
                        </p>
                        <p className="text-xs text-indigo-300">
                            Se mantienen 17 columnas originales + 17 columnas procesadas = <strong>34 columnas totales</strong>
                        </p>
                        <p className="text-xs text-indigo-300 mt-1">
                            Las columnas innecesarias del CSV original se filtran automáticamente (igual que Python)
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfigPanel;