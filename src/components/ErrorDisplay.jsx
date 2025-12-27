import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorDisplay = ({ error }) => {
    return (
        <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-6 mb-6 flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
            <div>
                <h3 className="font-bold text-red-300 mb-1">Error de procesamiento</h3>
                <p className="text-red-200 text-sm">{error}</p>
            </div>
        </div>
    );
};

export default ErrorDisplay;