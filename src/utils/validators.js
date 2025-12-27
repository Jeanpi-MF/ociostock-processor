export const validarEstructura = (data) => {
    const errores = [];
    const advertencias = [];

    if (data.length === 0) {
        errores.push('El archivo está vacío (0 filas)');
        return { valido: false, mensajes: errores };
    }

    const primeraFila = data[0];
    const columnasCriticas = ['id_producto', 'nombre', 'precio_distribuidores'];
    const faltantes = columnasCriticas.filter(col => !primeraFila.hasOwnProperty(col));

    if (faltantes.length > 0) {
        errores.push(`⚠️ Faltan columnas críticas: ${faltantes.join(', ')}`);
    }

    // Validar columnas recomendadas
    const columnasRecomendadas = ['categoria_principal', 'marca', 'stock_disponible', 'fecha_lanzamiento'];
    const faltantesRec = columnasRecomendadas.filter(col => !primeraFila.hasOwnProperty(col));

    if (faltantesRec.length > 0) {
        advertencias.push(`ℹ️ Faltan columnas recomendadas: ${faltantesRec.join(', ')}`);
    }

    // Validar precios
    if (primeraFila.hasOwnProperty('precio_distribuidores')) {
        let preciosInvalidos = 0;
        data.forEach(row => {
            const precio = parseFloat(row.precio_distribuidores);
            if (isNaN(precio)) preciosInvalidos++;
        });

        const porcentaje = (preciosInvalidos / data.length) * 100;
        if (porcentaje > 50) {
            errores.push(`⚠️ Demasiados precios inválidos: ${preciosInvalidos}/${data.length} (${porcentaje.toFixed(1)}%)`);
        } else if (porcentaje > 10) {
            advertencias.push(`ℹ️ Algunos precios inválidos: ${preciosInvalidos}/${data.length} (${porcentaje.toFixed(1)}%)`);
        }
    }

    return {
        valido: errores.length === 0,
        mensajes: [...errores, ...advertencias]
    };
};

export const normalizarTexto = (str) => {
    if (!str) return '';
    return str.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase();
};