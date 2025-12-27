import React from 'react';

const ProgressBar = ({ progress, status }) => {
    return (
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20 mb-6">
            <div className="mb-3">
                <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-300">{status}</span>
                    <span className="font-bold text-purple-300">{progress}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div
                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>
        </div>
    );
};

export default ProgressBar;