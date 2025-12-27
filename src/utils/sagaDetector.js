import { SAGA_TEMATICA, CATMADRE_KEYWORDS } from '../constants/sagas';
import { LINEAS_AF } from '../constants/lineas';
import { normalizarTexto } from './validators';

export const detectarSagaEnNombre = (nombre) => {
    const nombreNorm = normalizarTexto(nombre);
    const sagasOrdenadas = Object.keys(SAGA_TEMATICA)
        .sort((a, b) => b.length - a.length);

    for (const saga of sagasOrdenadas) {
        if (nombreNorm.includes(normalizarTexto(saga))) {
            return saga;
        }
    }
    return 'OTROS';
};

export const detectarLinea = (nombre) => {
    if (!nombre) return '';
    const nombreUpper = nombre.toUpperCase();

    for (const linea of Object.keys(LINEAS_AF)) {
        if (nombreUpper.includes(linea)) {
            return linea;
        }
    }
    return '';
};

export const detectarCatMadre = (nombre) => {
    const nombreNorm = normalizarTexto(nombre);

    for (const keyword of CATMADRE_KEYWORDS) {
        if (nombreNorm.includes(normalizarTexto(keyword))) {
            return keyword;
        }
    }
    return 'OTRO';
};

// NUEVA: Obtener saga de categoría principal
export const obtenerSagaDat1 = (cat, marca) => {
    if (!cat || typeof cat !== 'string' || !cat.includes('|')) return '';

    try {
        const partes = cat.split('|');
        if (partes.length < 2) return '';

        const parteDerecha = partes[1].trim().toUpperCase();
        const marcaNorm = (marca || '').trim().toUpperCase();

        // Si contiene BANPRESTO, BANDAI o la marca, no extraer saga
        if (parteDerecha.includes('BANPRESTO') ||
            parteDerecha.includes('BANDAI') ||
            (marcaNorm && parteDerecha.includes(marcaNorm))) {
            return '';
        }

        // Convertir a Title Case
        return parteDerecha.split(' ')
            .map(w => w.charAt(0) + w.slice(1).toLowerCase())
            .join(' ');
    } catch {
        return '';
    }
};

// NUEVA: Obtener saga de XML familias
export const obtenerSagaDat2 = (xmlFamilias) => {
    if (!xmlFamilias || typeof xmlFamilias !== 'string') return '';

    try {
        const matches = xmlFamilias.match(/<!\[CDATA\[(.*?)\]\]>/g) || [];
        const bloques = matches.map(m => m.replace(/<!\[CDATA\[|\]\]>/g, ''));
        const bloquesConPipe = bloques.filter(b => b.includes('|'));

        if (bloquesConPipe.length === 0) return '';

        const ultimoBloque = bloquesConPipe[bloquesConPipe.length - 1];
        const partes = ultimoBloque.split('|');
        const parteDerecha = partes[partes.length - 1].trim().toUpperCase();

        return normalizarTexto(parteDerecha);
    } catch {
        return '';
    }
};