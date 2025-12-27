import * as XLSX from 'xlsx';

export const generarExcelCompleto = (processed) => {
    // Crear un nuevo libro de trabajo
    const workbook = XLSX.utils.book_new();

    // ============================================================
    // HOJA 1: Procesado (todas las columnas)
    // ============================================================
    const wsProcesado = XLSX.utils.json_to_sheet(processed);
    XLSX.utils.book_append_sheet(workbook, wsProcesado, 'Procesado');

    // ============================================================
    // HOJA 2: INCLUIR_WEB (filtrado con INCLUIR_WEB = "SI")
    // ============================================================
    const incluirWeb = processed.filter(p => p.INCLUIR_WEB === 'SI');

    if (incluirWeb.length > 0) {
        const wsIncluirWeb = XLSX.utils.json_to_sheet(incluirWeb);
        XLSX.utils.book_append_sheet(workbook, wsIncluirWeb, 'INCLUIR_WEB');

        // ============================================================
        // HOJA 3: Publicar_Web (SOLO 17 COLUMNAS - exacto a Python)
        // ============================================================
        const publicarWeb = incluirWeb.map(p => {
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
                } catch (e) {
                    fechaLanzamiento = '';
                }
            }

            const descripcion = `${descripcionInicial}\nSaga: ${saga}\nFabricante: ${fabricante}\nFecha de lanzamiento: ${fechaLanzamiento}`;

            // Formatear categoría (igual que Python)
            const tipoProducto = p['TIPO PRODUCTO'] || '';
            const tematica = p.TEMATICA || '';
            const linea = p.LINEA || '';
            const marca = p.marca || '';
            const grupo = p['CATMADRE&SAGA'] || '';

            const categoria = `${tipoProducto},${tipoProducto}>${tematica},SAGA>${saga},LÍNEA>${linea},FABRICANTE>${marca},GRUPO PRODUCTO>${grupo}`;

            // Calcular inventario (igual que Python)
            let inventario = parseInt(p.stock_disponible || 0);
            const etiqueta = (p['TIPO COMPRA'] || '').toUpperCase();
            const isPreventa = etiqueta === 'PRE-VENTA ALMACÉN';

            // Si stock=0 y es PRE-VENTA -> 100
            if (inventario === 0 && isPreventa) {
                inventario = 100;
            }

            const tieneExistencias = inventario === 0 ? 'outofstock' : 'instock';

            // EXACTAMENTE las 17 columnas que tiene Python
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

        const wsPublicarWeb = XLSX.utils.json_to_sheet(publicarWeb);
        XLSX.utils.book_append_sheet(workbook, wsPublicarWeb, 'Publicar_Web');
    }

    return workbook;
};

export const descargarExcel = (workbook, filename) => {
    XLSX.writeFile(workbook, filename);
};

export const generarYDescargarExcel = (processed, filename = 'Ociostock_Procesado.xlsx') => {
    const workbook = generarExcelCompleto(processed);
    descargarExcel(workbook, filename);
};