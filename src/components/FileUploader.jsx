import React from 'react';
import { Upload, CheckCircle } from 'lucide-react';

const FileUploader = ({ file, onFileSelect, fileInputRef }) => {
    return (
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 mb-6">
            <div className="flex items-start gap-4 mb-6">
                <Upload className="w-8 h-8 text-purple-400 flex-shrink-0" />
                <div className="flex-1">
                    <h2 className="text-xl font-bold mb-2">Selecciona tu archivo</h2>
                    <p className="text-gray-300 text-sm">
                        Soporta archivos CSV (separados por ; o ,)
                    </p>
                </div>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={onFileSelect}
                className="hidden"
            />

            <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-xl"
            >
                <Upload className="w-5 h-5" />
                {file ? 'Cambiar archivo' : 'Seleccionar archivo'}
            </button>

            {file && (
                <div className="mt-4 p-4 bg-green-500/20 border border-green-500/50 rounded-lg flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-green-300 truncate">{file.name}</p>
                        <p className="text-sm text-green-200">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FileUploader;