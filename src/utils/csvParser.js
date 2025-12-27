export const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());

    if (lines.length === 0) {
        throw new Error('El archivo está vacío');
    }

    // Detectar separador
    let separador = ';';
    if (lines[0].split(',').length > lines[0].split(';').length) {
        separador = ',';
    }

    // Parsear headers SIN modificar
    const headers = lines[0]
        .split(separador)
        .map(h => h.trim().replace(/^"|"$/g, ''));

    const data = [];

    for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;

        const values = lines[i]
            .split(separador)
            .map(v => v.trim().replace(/^"|"$/g, ''));

        const row = {};
        headers.forEach((header, idx) => {
            row[header] = values[idx] || '';
        });

        data.push(row);
    }

    return data;
};

export const generateCSV = (data, headers) => {
    let csv = headers.join(';') + '\n';

    data.forEach(row => {
        const values = headers.map(h => row[h] || '');
        csv += values.map(field => `"${field}"`).join(';') + '\n';
    });

    return csv;
};

export const downloadCSV = (csvContent, filename) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
};