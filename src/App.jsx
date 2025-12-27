import React, { useState, useRef } from 'react';
import { Settings, Loader } from 'lucide-react';
import FileUploader from './components/FileUploader';
import ProgressBar from './components/ProgressBar';
import ResultsDisplay from './components/ResultsDisplay';
import ErrorDisplay from './components/ErrorDisplay';
import ConfigPanel from './components/ConfigPanel';
import { parseCSV } from './utils/csvParser';
import { procesarTodosLosProductos } from './utils/dataProcessor';
import { validarEstructura } from './utils/validators';
import { CONFIG } from './constants/config';
import './App.css';

function App() {
    const [file, setFile] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('');
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [warnings, setWarnings] = useState([]);
    const fileInputRef = useRef(null);

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setResult(null);
            setError(null);
            setWarnings([]);
        }
    };

    const procesarArchivo = async () => {
        try {
            setProcessing(true);
            setProgress(5);
            setStatus('Leyendo archivo...');
            setError(null);
            setWarnings([]);

            const text = await file.text();

            setProgress(10);
            setStatus('Parseando datos...');

            const data = parseCSV(text);

            setProgress(15);
            setStatus(`Validando ${data.length} productos...`);

            const validacion = validarEstructura(data);
            if (!validacion.valido) {
                throw new Error(validacion.mensajes.join('\n'));
            }

            if (validacion.mensajes.length > 0) {
                setWarnings(validacion.mensajes);
            }

            setProgress(20);
            setStatus(`Procesando ${data.length} productos...`);

            const processed = procesarTodosLosProductos(data, setProgress);

            setProgress(90);
            setStatus('Generando resultados...');

            const totalProductos = processed.length;
            const productosWeb = processed.filter(p => p.INCLUIR_WEB === 'SI').length;
            const porcentajeWeb = ((productosWeb / totalProductos) * 100).toFixed(1);

            setProgress(100);
            setStatus('¡Completado!');

            setResult({
                processed,
                stats: {
                    total: totalProductos,
                    paraWeb: productosWeb,
                    porcentaje: porcentajeWeb
                }
            });

            setTimeout(() => setProcessing(false), 500);

        } catch (err) {
            setError(`Error al procesar: ${err.message}`);
            setProcessing(false);
            setProgress(0);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg">
                <div className="max-w-6xl mx-auto px-6 py-6">
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        🚀 Procesador Ociostock Web
                        <span className="text-sm font-normal bg-white/20 px-3 py-1 rounded-full">
              v3.1 Pro
            </span>
                    </h1>
                    <p className="text-purple-100 mt-2">
                        Procesa tu inventario CSV directamente en el navegador
                    </p>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 py-8">
                <FileUploader
                    file={file}
                    onFileSelect={handleFileSelect}
                    fileInputRef={fileInputRef}
                />

                <ConfigPanel config={CONFIG} />

                {warnings.length > 0 && (
                    <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-xl p-4 mb-6">
                        <h3 className="font-bold text-yellow-300 mb-2">⚠️ Advertencias:</h3>
                        <ul className="text-sm text-yellow-200 space-y-1">
                            {warnings.map((warning, idx) => (
                                <li key={idx}>• {warning}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <button
                    onClick={procesarArchivo}
                    disabled={!file || processing}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white font-bold py-5 px-6 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-xl text-lg mb-6"
                >
                    {processing ? (
                        <>
                            <Loader className="w-6 h-6 animate-spin" />
                            Procesando...
                        </>
                    ) : (
                        <>
                            <Settings className="w-6 h-6" />
                            Procesar archivo
                        </>
                    )}
                </button>

                {processing && <ProgressBar progress={progress} status={status} />}
                {error && <ErrorDisplay error={error} />}
                {result && !processing && <ResultsDisplay result={result} />}

                <div className="mt-8 text-center text-gray-400 text-sm">
                    <p>💡 Los datos se procesan completamente en tu navegador</p>
                    <p className="mt-1">✨ No se envía información a ningún servidor externo</p>
                    <p className="mt-2 text-xs">
                        📊 Se mantienen todas las columnas originales del CSV + columnas procesadas
                    </p>
                </div>
            </div>
        </div>
    );
}

export default App;