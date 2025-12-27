import { CONFIG } from '../constants/config';
import { SAGA_TEMATICA } from '../constants/sagas';
import { LISTA_CAT_EXCLUDE, LISTA_LINEA_NO } from '../constants/lineas';
import { detectarSagaEnNombre, detectarLinea, detectarCatMadre, obtenerSagaDat1, obtenerSagaDat2 } from './sagaDetector';
import { normalizarTexto } from './validators';

// Columnas que queremos mantener (igual que Python)
const COLUMNAS_DESEADAS = [
    'id_producto', 'fecha_alta', 'fecha_ultima_modificacion', 'nombre', 'descripcion',
    'precio_distribuidores', 'precio_bruto', 'hay_stock', 'stock_disponible',
    'categoria_principal', 'marca', 'url_imagen_principal', 'csv_imagenes',
    'min_uds_por_pedido', 'fecha_lanzamiento', 'xml_info_peso', 'xml_info_familias'
];

// Función para filtrar solo columnas deseadas
const filtrarColumnas = (producto) => {
    const productoFiltrado = {};

    // Copiar solo las columnas que queremos
    COLUMNAS_DESEADAS.forEach(col => {
        productoFiltrado[col] = producto[col] || '';
    });

    return productoFiltrado;
};

// Función para extraer peso
export const obtenerPesoKg = (xml) => {
    if (!xml || typeof xml !== 'string') return '0.00';
    try {
        const match = xml.match(/unit="g">(\d+(?:\.\d+)?)</);
        if (!match) return '0.00';
        const valorG = parseFloat(match[1]);
        return (valorG / 1000).toFixed(2);
    } catch {
        return '0.00';
    }
};

// Función para obtener saga final con prioridad
const obtenerSaga = (sagadat3, sagadat2) => {
    const val3 = (sagadat3 || '').trim().toUpperCase();
    const val2 = (sagadat2 || '').trim().toUpperCase();

    if (val3 && val3 !== 'OTROS') return val3;
    if (val2 && val2 !== 'OTROS') return val2;
    return '';
};

export const procesarProducto = (producto, index, total, setProgress) => {
    // 1. PRIMERO: Filtrar solo las columnas que necesitamos
    const productoFiltrado = filtrarColumnas(producto);

    // 2. SEGUNDO: Procesar con las columnas filtradas
    const nombre = productoFiltrado.nombre || '';
    const catPrincipal = productoFiltrado.categoria_principal || '';
    const precio = parseFloat(productoFiltrado.precio_distribuidores || 0);
    const xmlPeso = productoFiltrado.xml_info_peso || '';
    const xmlFamilias = productoFiltrado.xml_info_familias || '';
    const marca = productoFiltrado.marca || '';
    const fechaLanzamiento = productoFiltrado.fecha_lanzamiento || '';

    // CATDATA1: Primera parte de categoría principal
    const catdata1 = catPrincipal.split('|')[0] || '';

    // CATDATA2: Determinar si es FIGURA o MERCH
    const nombreNorm = normalizarTexto(nombre);
    const esFigura = /FIGURA|ESTATUA|MUNECO|MUNECA|BUSTO|REPLICA|VARITA|VARA|ESPADA|HACHA|MASCARA|CASCO/.test(nombreNorm);
    const catdata2 = esFigura ? 'FIGURA EUROPA' : 'MERCH EUROPA';

    // SAGADAT1: De categoría principal
    const sagadat1 = obtenerSagaDat1(catPrincipal, marca);

    // SAGADAT2: De XML familias
    const sagadat2 = obtenerSagaDat2(xmlFamilias);

    // SAGADAT3: Del nombre del producto
    const sagadat3 = sagadat1.trim() ? sagadat1.toUpperCase() : detectarSagaEnNombre(nombre);

    // SAGA FINAL: Con prioridad
    const saga = obtenerSaga(sagadat3, sagadat2);

    // TEMATICA
    const tematica = SAGA_TEMATICA[saga] || '';

    // LINEA
    const linea = detectarLinea(nombre);

    // CATMADRE&SAGA
    const catmadre = detectarCatMadre(nombre);

    // PESO (KG)
    const pesoKg = obtenerPesoKg(xmlPeso);

    // TIPO PRODUCTO: Determinar si es reserva
    let tipoProducto = catdata2;
    if (catPrincipal === 'PRE-PEDIDOS') {
        tipoProducto = 'RESERVAS EUROPA';
    } else if (fechaLanzamiento) {
        try {
            const hoy = new Date();
            hoy.setHours(0, 0, 0, 0);
            const fechaLanz = new Date(fechaLanzamiento);
            if (fechaLanz > hoy) {
                tipoProducto = 'RESERVAS EUROPA';
            }
        } catch {}
    }

    // TIPO COMPRA
    const tipoCompra = tipoProducto === 'RESERVAS EUROPA'
        ? 'PRE-VENTA ALMACÉN'
        : 'STOCK ALMACÉN';

    // PRECIO ANIMEFAN
    const precioAnimeFan = (
        precio * CONFIG.PRECIO_MULTIPLIER + CONFIG.PRECIO_INCREMENTO
    ).toFixed(2);

    // INCLUIR WEB
    let incluirWeb = 'NO';
    if (
        precio >= CONFIG.PRECIO_MINIMO_WEB &&
        !LISTA_CAT_EXCLUDE.includes(catdata1.toUpperCase()) &&
        !LISTA_LINEA_NO.includes(linea) &&
        saga && tematica &&
        SAGA_TEMATICA[saga] === tematica
    ) {
        incluirWeb = 'SI';
    }

    // Actualizar progreso
    if (index % 100 === 0) {
        setProgress(20 + ((index / total) * 65));
    }

    // 3. RETORNAR: Solo columnas filtradas + columnas procesadas
    return {
        ...productoFiltrado, // Solo las columnas de COLUMNAS_DESEADAS
        CATDATA1: catdata1,
        CATDATA2: catdata2,
        SAGADAT1: sagadat1,
        SAGADAT2: sagadat2,
        SAGADAT3: sagadat3,
        LINEA: linea,
        'CATMADRE&SAGA': catmadre,
        'PESO (KG)': pesoKg,
        'DESCONTINUAR WEB': '',
        'TIPO PRODUCTO': tipoProducto,
        'TIPO COMPRA': tipoCompra,
        SAGA: saga,
        TEMATICA: tematica,
        'PRECIO ANIMEFAN': precioAnimeFan,
        IMAGEN: productoFiltrado.url_imagen_principal || '',
        'IMÁGENES SECUNDARIAS': productoFiltrado.csv_imagenes || '',
        INCLUIR_WEB: incluirWeb
    };
};

export const procesarTodosLosProductos = (data, setProgress) => {
    return data.map((producto, idx) =>
        procesarProducto(producto, idx, data.length, setProgress)
    );
};