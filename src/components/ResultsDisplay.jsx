import React from 'react';
import { CheckCircle, Download, FileSpreadsheet } from 'lucide-react';
import { generateCSV, downloadCSV } from '../utils/csvParser';
import { generarYDescargarExcel } from '../utils/excelGenerator';

const ResultsDisplay = ({ result }) => {
    const handleDownloadWeb = () => {
        const webProducts = result.processed.filter(p => p.INCLUIR_WEB === 'SI');

        // CSV para Publicar Web (mismo formato que Excel)
        const headers = [
            'SKU', 'NOMBRE', 'DESCRIPCION', 'ETIQUETA', 'CATEGORIA',
            'PRECIO NORMAL', 'PRECIO REBAJADO', 'PESO', 'INVENTARIO',
            'IMAGEN PRINCIPAL', 'IMÁGENES SECUNDARIAS', 'TIENE EXISTENCIAS',
            'MANAGE STOCK', 'PUBLICADO', 'VISIBLE', 'DESTACADO', 'VALORADO'
        ];

        const csvData = webProducts.map(p => {
            // Formatear descripción
            const descripcionInicial = p.descripcion || '';
            const saga = p.SAGA || '';
            const fabricante = p.marca || '';
            let fechaLanzamiento = '';

            if (p.fecha_lanzamiento) {
                try {
                    const fecha = new Date(p.fecha_lanzamiento);
                    if (!isNaN(fecha.getTime())) {
                        const meses = [
                            'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
                            'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
                        ];
                        fechaLanzamiento = `${meses[fecha.getMonth()]} ${fecha.getFullYear()}`;
                    }
                } catch {}
            }

            const descripcion = `${descripcionInicial}\nSaga: ${saga}\nFabricante: ${fabricante}\nFecha de lanzamiento: ${fechaLanzamiento}`;

            // Formatear categoría
            const tipoProducto = p['TIPO PRODUCTO'] || '';
            const tematica = p.TEMATICA || '';
            const linea = p.LINEA || '';
            const marca = p.marca || '';
            const grupo = p['CATMADRE&SAGA'] || '';

            const categoria = `${tipoProducto},${tipoProducto}>${tematica},SAGA>${saga},LÍNEA>${linea},FABRICANTE>${marca},GRUPO PRODUCTO>${grupo}`;

            // Inventario
            let inventario = parseInt(p.stock_disponible || 0);
            const etiqueta = (p['TIPO COMPRA'] || '').toUpperCase();
            if (inventario === 0 && etiqueta === 'PRE-VENTA ALMACÉN') {
                inventario = 100;
            }

            const tieneExistencias = inventario === 0 ? 'outofstock' : 'instock';

            return {
                'SKU': p.id_producto || '',
                'NOMBRE': p.nombre || '',
                'DESCRIPCION': descripcion,
                'ETIQUETA': p['TIPO COMPRA'] || '',
                'CATEGORIA': categoria,
                'PRECIO NORMAL': p['PRECIO ANIMEFAN'] || '',
                'PRECIO REBAJADO': '',
                'PESO': p['PESO (KG)'] || '0.00',
                'INVENTARIO': inventario,
                'IMAGEN PRINCIPAL': p.url_imagen_principal || '',
                'IMÁGENES SECUNDARIAS': p.csv_imagenes || '',
                'TIENE EXISTENCIAS': tieneExistencias,
                'MANAGE STOCK': 'YES',
                'PUBLICADO': '1',
                'VISIBLE': 'VISIBLE',
                'DESTACADO': '0',
                'VALORADO': '1'
            };
        });

        const csv = generateCSV(csvData, headers);
        downloadCSV(csv, 'Ociostock_Publicar_Web.csv');
    };

    const handleDownloadComplete = () => {
        const headers = Object.keys(result.processed[0]);
        const csv = generateCSV(result.processed, headers);
        downloadCSV(csv, 'Ociostock_Procesado_Completo.csv');
    };

    const handleDownloadExcel = () => {
        generarYDescargarExcel(result.processed, 'Ociostock_Procesado.xlsx');
    };

    return (
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
            <div className="flex items-center gap-3 mb-6">
                <CheckCircle className="w-8 h-8 text-green-400" />
                <h2 className="text-2xl font-bold text-green-300">
                    ¡Procesamiento completado!
                </h2>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4">
                    <p className="text-sm text-blue-300 mb-1">Total productos</p>
                    <p className="text-3xl font-bold text-blue-200">
                        {result.stats.total.toLocaleString()}
                    </p>
                </div>
                <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4">
                    <p className="text-sm text-green-300 mb-1">Para web</p>
                    <p className="text-3xl font-bold text-green-200">
                        {result.stats.paraWeb.toLocaleString()}
                    </p>
                </div>
                <div className="bg-purple-500/20 border border-purple-500/50 rounded-lg p-4">
                    <p className="text-sm text-purple-300 mb-1">Porcentaje</p>
                    <p className="text-3xl font-bold text-purple-200">
                        {result.stats.porcentaje}%
                    </p>
                </div>
            </div>

            {/* Información de hojas generadas */}
            <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-4 mb-6">
                <h3 className="font-bold text-indigo-300 mb-2 flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5" />
                    Contenido del Excel
                </h3>
                <ul className="text-sm text-indigo-200 space-y-1">
                    <li>📊 <strong>Hoja 1 - Procesado:</strong> Todas las columnas procesadas ({result.stats.total} productos)</li>
                    <li>✅ <strong>Hoja 2 - INCLUIR_WEB:</strong> Solo productos con INCLUIR_WEB=SI ({result.stats.paraWeb} productos)</li>
                    <li>🚀 <strong>Hoja 3 - Publicar_Web:</strong> 17 columnas para WooCommerce ({result.stats.paraWeb} productos)</li>
                </ul>
            </div>

            {/* Botones de descarga */}
            <div className="space-y-3">
                {/* Botón Excel principal */}
                <button
                    onClick={handleDownloadExcel}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-5 px-6 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-xl"
                >
                    <FileSpreadsheet className="w-6 h-6" />
                    Descargar Excel Completo (3 hojas)
                </button>

                {/* Botones CSV */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                        onClick={handleDownloadWeb}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-xl"
                    >
                        <Download className="w-5 h-5" />
                        CSV Publicar Web (17 cols)
                    </button>
                    <button
                        onClick={handleDownloadComplete}
                        className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all shadow-lg hover:shadow-xl"
                    >
                        <Download className="w-5 h-5" />
                        CSV Completo (34 cols)
                    </button>
                </div>
            </div>

            {/* Nota informativa */}
            <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <p className="text-sm text-yellow-200">
                    💡 <strong>Hoja Publicar_Web:</strong> Contiene exactamente 17 columnas optimizadas para importar a WooCommerce/WordPress.
                </p>
                <p className="text-xs text-yellow-200 mt-2">
                    Columnas: SKU, NOMBRE, DESCRIPCION, ETIQUETA, CATEGORIA, PRECIO NORMAL, PRECIO REBAJADO, PESO, INVENTARIO, IMAGEN PRINCIPAL, IMÁGENES SECUNDARIAS, TIENE EXISTENCIAS, MANAGE STOCK, PUBLICADO, VISIBLE, DESTACADO, VALORADO
                </p>
            </div>
        </div>
    );
};

export default ResultsDisplay;