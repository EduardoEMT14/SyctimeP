// =============================================
// FUNCIONES GLOBALES DE EXPORTACIÓN MEJORADAS
// =============================================

// Variables para saber qué dashboard estamos exportando
let currentExportDashboard = 'equipo'; // 'personal' o 'equipo'
let currentTheme = 'light'; // Para saber qué logo usar

// Detectar tema actual
function getCurrentTheme() {
    const theme = document.documentElement.getAttribute('data-theme') || 'light';
    return theme;
}

// Obtener logo según tema
function getLogoForExport() {
    const theme = getCurrentTheme();
    if (theme === 'dark') {
        return '/imagenes/logo-2.png';
    }
    return '/imagenes/logo.png';
}

/**
 * Exporta una tabla a Excel con estilos
 */
window.exportToExcel = function (tableId, filename = 'exportacion', sheetName = 'Datos') {
    try {
        const $table = $(tableId);
        if (!$table.length) {
            Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
            return;
        }

        Swal.fire({ title: 'Generando Excel...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        const $cloneTable = $table.clone();
        $cloneTable.find('th:contains("ACCIONES")').remove();
        $cloneTable.find('td:last-child').remove();

        const wb = XLSX.utils.table_to_book($cloneTable[0], { sheet: sheetName });

        // Agregar estilos básicos a la hoja
        const ws = wb.Sheets[sheetName];
        if (ws) {
            // Aplicar estilos a los encabezados
            const range = XLSX.utils.decode_range(ws['!ref']);
            for (let C = range.s.c; C <= range.e.c; ++C) {
                const address = XLSX.utils.encode_cell({ r: 0, c: C });
                if (!ws[address]) continue;
                ws[address].s = {
                    fill: { patternType: 'solid', fgColor: { rgb: 'FF613C' } },
                    font: { bold: true, color: { rgb: 'FFFFFF' } },
                    alignment: { horizontal: 'center', vertical: 'center' }
                };
            }
        }

        XLSX.writeFile(wb, `${filename}.xlsx`);
        Swal.close();

    } catch (error) {
        console.error('Error exportando a Excel:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo exportar a Excel' });
    }
};

/**
 * Exporta una tabla a PDF usando pdfMake con estilos de la app
 */
window.exportToPDF = function (tableId, title = 'Reporte', filename = 'reporte') {
    return new Promise(async (resolve) => {
        try {
            const $table = $(tableId);
            if (!$table.length) {
                Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
                resolve();
                return;
            }

            Swal.fire({ title: 'Generando PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

            const $cloneTable = $table.clone();
            $cloneTable.find('th:contains("ACCIONES")').remove();
            $cloneTable.find('td:last-child').remove();

            const tableBody = [];
            const headers = [];
            $cloneTable.find('thead th').each(function () {
                headers.push({ text: $(this).text(), style: 'tableHeader' });
            });
            tableBody.push(headers);

            $cloneTable.find('tbody tr').each(function () {
                const row = [];
                $(this).find('td').each(function () {
                    row.push($(this).text().trim());
                });
                if (row.length > 0) tableBody.push(row);
            });

            const pdfMake = window.pdfMake;

            // Obtener el logo según el tema actual
            const logoUrl = getLogoForExport();

            // Cargar logo como base64
            let logoBase64 = null;
            try {
                if (logoUrl) {
                    logoBase64 = await loadImageAsBase64(logoUrl);
                }
            } catch (error) {
                console.warn('No se pudo cargar el logo:', error);
                logoBase64 = null;
            }

            const docDefinition = {
                pageOrientation: 'landscape',
                pageMargins: [40, 60, 40, 40],
                header: function (currentPage, pageCount, pageSize) {
                    // Header solo en la primera página
                    if (currentPage === 1) {
                        return {
                            columns: [
                                logoBase64 ? {
                                    image: logoBase64,
                                    width: 140,
                                    margin: [40, 10, 0, 0]
                                } : {},
                                {
                                    text: '',
                                    style: 'headerLogo',
                                    alignment: 'left',
                                    margin: [logoBase64 ? 10 : 40, 15, 0, 0]
                                },
                                {
                                    text: title,
                                    style: 'headerTitle',
                                    alignment: 'right',
                                    margin: [0, 15, 40, 0]
                                }
                            ],
                            margin: [0, 10, 0, 0]
                        };
                    }
                    return {};
                },
                footer: function (currentPage, pageCount) {
                    return {
                        columns: [
                            {
                                text: `TeemRH - Sistema de Gestión`,
                                alignment: 'left',
                                fontSize: 8,
                                color: '#666666'
                            },
                            {
                                text: `Página ${currentPage} de ${pageCount} | ${new Date().toLocaleString('es-MX')}`,
                                alignment: 'right',
                                fontSize: 8,
                                color: '#666666'
                            }
                        ],
                        margin: [40, 0, 40, 10]
                    };
                },
                content: [
                    {
                        text: `Fecha: ${new Date().toLocaleDateString('es-MX', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}`,
                        style: 'date',
                        margin: [0, 0, 0, 20],
                        alignment: 'right'
                    },
                    {
                        table: {
                            headerRows: 1,
                            widths: Array(headers.length).fill('auto'),
                            body: tableBody
                        },
                        layout: {
                            fillColor: function (rowIndex, node, columnIndex) {
                                if (rowIndex === 0) return '#ff613c';
                                return (rowIndex % 2 === 0) ? '#f9f9f9' : null;
                            },
                            hLineWidth: function (i, node) {
                                return (i === 0 || i === node.table.body.length) ? 1 : 0.5;
                            },
                            vLineWidth: function () { return 0.5; },
                            hLineColor: function () { return '#cccccc'; },
                            vLineColor: function () { return '#cccccc'; },
                            paddingLeft: function () { return 5; },
                            paddingRight: function () { return 5; },
                            paddingTop: function () { return 3; },
                            paddingBottom: function () { return 3; }
                        }
                    }
                ],
                styles: {
                    headerLogo: {
                        fontSize: 18,
                        color: '#ff613c',
                        bold: true
                    },
                    headerTitle: {
                        fontSize: 14,
                        color: '#3832ec',
                        bold: true
                    },
                    date: {
                        fontSize: 10,
                        color: '#666666'
                    },
                    tableHeader: {
                        fontSize: 10,
                        bold: true,
                        color: 'white',
                        alignment: 'center',
                        fillColor: '#ff613c'
                    }
                },
                defaultStyle: {
                    fontSize: 9,
                    alignment: 'left'
                }
            };

            pdfMake.createPdf(docDefinition).download(`${filename}.pdf`);
            Swal.close();
            resolve();

        } catch (error) {
            console.error('Error exportando a PDF:', error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo exportar a PDF' });
            resolve();
        }
    });
};

// =============================================
// EXPORTACIÓN DE DASHBOARD - VERSIÓN CON DATOS REALES
// =============================================

let exportMenuVisible = false;

// Inicializar botón flotante
export function initExportButton() {
    const floatBtn = document.getElementById('exportFloatBtn');
    const exportMenu = document.getElementById('exportMenu');
    const exportOverlay = document.getElementById('exportOverlay');
    const closeBtn = document.getElementById('exportMenuClose');

    if (!floatBtn || !exportMenu || !exportOverlay) return;

    floatBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        exportMenuVisible = !exportMenuVisible;
        exportMenu.classList.toggle('show', exportMenuVisible);
        exportOverlay.classList.toggle('show', exportMenuVisible);
    });

    const closeMenu = () => {
        exportMenuVisible = false;
        exportMenu.classList.remove('show');
        exportOverlay.classList.remove('show');
    };

    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    exportOverlay.addEventListener('click', closeMenu);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && exportMenuVisible) closeMenu();
    });
}

// Función principal de exportación
window.exportDashboard = async function (format) {
    Swal.fire({
        title: 'Preparando exportación...',
        text: `Generando ${format.toUpperCase()}`,
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
    });

    try {
        document.getElementById('exportMenu')?.classList.remove('show');
        document.getElementById('exportOverlay')?.classList.remove('show');
        exportMenuVisible = false;

        // Detectar qué dashboard está activo
        const isPersonal = document.getElementById('dashboard-personal')?.style.display === 'block';
        currentExportDashboard = isPersonal ? 'personal' : 'equipo';

        // Obtener datos reales del dashboard
        const dashboardData = collectRealDashboardData();

        switch (format) {
            case 'excel':
                await exportToExcelDashboard(dashboardData);
                break;
            case 'pdf':
                await exportToPDFDashboard(dashboardData);
                break;
            case 'powerpoint':
                await exportToPowerPointDashboard(dashboardData);
                break;
        }

        Swal.close();

    } catch (error) {
        console.error('Error en exportación:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo completar la exportación'
        });
    }
};

// Recolectar datos REALES del dashboard activo
function collectRealDashboardData() {
    const isPersonal = currentExportDashboard === 'personal';
    const theme = getCurrentTheme();

    const data = {
        fecha: new Date().toLocaleString('es-MX'),
        tipo: isPersonal ? 'personal' : 'equipo',
        tema: theme,
        logo: getLogoForExport(),
        asistencia: [],
        nomina: [],
        graficas: [],
        graficasCompletas: [],
        colores: {
            primary: '#ff613c',
            secondary: '#3832ec',
            primaryDark: '#e64d2e',
            secondaryDark: '#2a25b0'
        }
    };

    // Cards de asistencia - DATOS REALES
    const asistenciaContainer = isPersonal ? 'personalAsistenciaCards' : 'asistenciaCards';
    document.querySelectorAll(`#${asistenciaContainer} .data-card`).forEach(card => {
        const label = card.querySelector('.card-label')?.textContent || '';
        const value = card.querySelector('.card-value')?.textContent || '';
        const detail = card.querySelector('.card-detail')?.textContent || '';
        const icon = card.querySelector('.card-icon-wrapper i')?.className || '';
        const color = card.querySelector('.card-icon-wrapper i')?.style.color || data.colores.primary;

        data.asistencia.push({
            label,
            value,
            detail,
            icon: icon.replace('fas ', ''),
            color
        });
    });

    // Cards de nómina - DATOS REALES
    const nominaContainer = isPersonal ? 'personalNominaCards' : 'nominaCards';
    document.querySelectorAll(`#${nominaContainer} .data-card`).forEach(card => {
        const label = card.querySelector('.card-label')?.textContent || '';
        const value = card.querySelector('.card-value')?.textContent || '';
        const detail = card.querySelector('.card-detail')?.textContent || '';
        const icon = card.querySelector('.card-icon-wrapper i')?.className || '';
        const color = card.querySelector('.card-icon-wrapper i')?.style.color || data.colores.secondary;

        data.nomina.push({
            label,
            value,
            detail,
            icon: icon.replace('fas ', ''),
            color
        });
    });

    // Datos de gráficas - DATOS REALES de las variables globales
    if (isPersonal) {
        data.graficasCompletas = window.cardsDataPersonal?.graficasCompletas || [];
        data.graficas = window.cardsDataPersonal?.graficas || [];
    } else {
        data.graficasCompletas = window.cardsData?.graficasCompletas || [];
        data.graficas = window.cardsData?.graficas || [];
    }

    return data;
}

// Exportar a Excel con datos reales y estilos
// Exportar a Excel con datos limpios y formato profesional
async function exportToExcelDashboard(data) {
    Swal.fire({
        title: 'Generando Excel...',
        html: 'Procesando datos...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
    });

    try {
        const wb = XLSX.utils.book_new();
        const titulo = data.tipo === 'personal' ? 'MI DASHBOARD PERSONAL' : 'DASHBOARD DE EQUIPO';

        // ==================== HOJA 1: PORTADA ====================
        const portadaData = [
            [titulo],
            [],
            ['TeemRH - Sistema de Gestión de Tiempo'],
            [],
            ['Fecha de exportación:', data.fecha],
            ['Tipo:', data.tipo === 'personal' ? 'Dashboard Personal' : 'Dashboard de Equipo'],
            [],
            ['RESUMEN DE MÉTRICAS'],
            ['Concepto', 'Cantidad'],
            ['Cards de Asistencia', data.asistencia.length],
            ['Cards de Nómina', data.nomina.length],
            ['Gráficas', data.graficas.length],
            ['Total elementos', data.asistencia.length + data.nomina.length + data.graficas.length]
        ];

        const portadaWS = XLSX.utils.aoa_to_sheet(portadaData);
        portadaWS['!cols'] = [{ wch: 30 }, { wch: 15 }];

        XLSX.utils.book_append_sheet(wb, portadaWS, 'Resumen');

        // ==================== HOJA 2: ASISTENCIA ====================
        if (data.asistencia.length > 0) {
            const asistenciaData = [
                ['ASISTENCIA'],
                [],
                ['Métrica', 'Valor', 'Detalle']
            ];

            data.asistencia.forEach(item => {
                asistenciaData.push([item.label, item.value, item.detail]);
            });

            const asistenciaWS = XLSX.utils.aoa_to_sheet(asistenciaData);
            asistenciaWS['!cols'] = [{ wch: 35 }, { wch: 20 }, { wch: 45 }];

            XLSX.utils.book_append_sheet(wb, asistenciaWS, 'Asistencia');
        }

        // ==================== HOJA 3: NÓMINA ====================
        if (data.nomina.length > 0) {
            const nominaData = [
                ['NÓMINA'],
                [],
                ['Métrica', 'Valor', 'Detalle']
            ];

            data.nomina.forEach(item => {
                nominaData.push([item.label, item.value, item.detail]);
            });

            const nominaWS = XLSX.utils.aoa_to_sheet(nominaData);
            nominaWS['!cols'] = [{ wch: 35 }, { wch: 20 }, { wch: 45 }];

            XLSX.utils.book_append_sheet(wb, nominaWS, 'Nómina');
        }

        // ==================== HOJA 4: GRÁFICAS - DATOS ====================
        if (data.graficasCompletas.length > 0) {
            const graficasData = [['GRÁFICAS - DATOS']];

            data.graficasCompletas.forEach(grafica => {
                graficasData.push([], [`${grafica.titulo} (Tipo: ${grafica.tipo})`], ['Etiqueta', 'Valor']);
                grafica.data.forEach(punto => {
                    graficasData.push([punto.label, punto.valor]);
                });
            });

            const graficasWS = XLSX.utils.aoa_to_sheet(graficasData);
            graficasWS['!cols'] = [{ wch: 25 }, { wch: 15 }];
            XLSX.utils.book_append_sheet(wb, graficasWS, 'Gráficas');
        }

        // ==================== HOJA 5: ANÁLISIS ESTADÍSTICO ====================
        const analisisData = [
            ['ANÁLISIS ESTADÍSTICO'],
            [],
            ['Métrica', 'Valor'],
            ['Total Cards Asistencia', data.asistencia.length],
            ['Total Cards Nómina', data.nomina.length],
            ['Total Gráficas', data.graficas.length]
        ];

        // Calcular valores promedio de asistencia si hay datos numéricos
        let valoresAsistencia = [];
        data.asistencia.forEach(item => {
            const num = parseFloat(item.value.toString().replace(/[^0-9.-]/g, ''));
            if (!isNaN(num) && num > 0) valoresAsistencia.push(num);
        });

        if (valoresAsistencia.length > 0) {
            const suma = valoresAsistencia.reduce((a, b) => a + b, 0);
            const promedio = suma / valoresAsistencia.length;
            const maximo = Math.max(...valoresAsistencia);
            const minimo = Math.min(...valoresAsistencia);

            analisisData.push([], ['ESTADÍSTICAS DE ASISTENCIA']);
            analisisData.push(['Promedio', promedio.toFixed(2)]);
            analisisData.push(['Máximo', maximo]);
            analisisData.push(['Mínimo', minimo]);
            analisisData.push(['Suma Total', suma]);
        }

        const analisisWS = XLSX.utils.aoa_to_sheet(analisisData);
        analisisWS['!cols'] = [{ wch: 30 }, { wch: 20 }];
        XLSX.utils.book_append_sheet(wb, analisisWS, 'Análisis');

        const fecha = new Date().toISOString().slice(0, 10);
        XLSX.writeFile(wb, `${data.tipo}_dashboard_${fecha}.xlsx`);

        // HOJA 6: MINI GRÁFICOS (datos para gráficos en Excel)
        if (data.graficasCompletas.length > 0) {
            const sparklineData = [['MINI GRÁFICOS - DATOS PARA GRÁFICOS EN EXCEL']];
            sparklineData.push([]);

            data.graficasCompletas.forEach(grafica => {
                sparklineData.push([grafica.titulo]);
                sparklineData.push(['Etiqueta', 'Valor']);
                grafica.data.forEach(punto => {
                    sparklineData.push([punto.label, punto.valor]);
                });
                sparklineData.push([]);
            });

            const sparklineWS = XLSX.utils.aoa_to_sheet(sparklineData);
            XLSX.utils.book_append_sheet(wb, sparklineWS, 'MiniGráficos');
        }

        Swal.fire({
            icon: 'success',
            title: 'Excel generado',
            text: `Se exportó el dashboard ${data.tipo === 'personal' ? 'personal' : 'de equipo'}`,
            timer: 2000,
            showConfirmButton: false
        });

    } catch (error) {
        console.error('Error en exportación a Excel:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el archivo Excel' });
    }
}

// Exportar a PDF con datos reales y estilos
async function exportToPDFDashboard(data) {
    return new Promise(async (resolve) => {
        const titulo = data.tipo === 'personal' ? 'Mi Dashboard Personal' : 'Dashboard de Equipo';
        const pdfMake = window.pdfMake;

        // Cargar logo como base64
        let logoBase64 = null;
        try {
            logoBase64 = await loadImageAsBase64(data.logo);
        } catch (error) {
            console.warn('No se pudo cargar el logo:', error);
            logoBase64 = null;
        }

        const docDefinition = {
            pageOrientation: 'landscape',
            pageMargins: [40, 80, 40, 40],
            header: function (currentPage, pageCount, pageSize) {
                // Header solo en la primera página o en todas? Aquí solo en primera
                if (currentPage === 1) {
                    return {
                        columns: [
                            logoBase64 ? {
                                image: logoBase64,
                                width: 140,
                                margin: [40, 10, 0, 0]
                            } : {},
                            {
                                text: '',
                                style: 'headerLogo',
                                alignment: 'left',
                                margin: [logoBase64 ? 10 : 40, 15, 0, 0]
                            },
                            {
                                text: titulo,
                                style: 'headerTitle',
                                alignment: 'right',
                                margin: [0, 15, 40, 0]
                            }
                        ],
                        margin: [0, 10, 0, 0]
                    };
                }
                return {};
            },
            footer: function (currentPage, pageCount) {
                return {
                    columns: [
                        {
                            text: `TeemRH - Sistema de Gestión`,
                            alignment: 'left',
                            fontSize: 8,
                            color: '#666666'
                        },
                        {
                            text: `Página ${currentPage} de ${pageCount} | ${data.fecha}`,
                            alignment: 'right',
                            fontSize: 8,
                            color: '#666666'
                        }
                    ],
                    margin: [40, 0, 40, 10]
                };
            },
            content: [],
            styles: {
                headerLogo: {
                    fontSize: 18,
                    color: data.colores.primary,
                    bold: true
                },
                headerTitle: {
                    fontSize: 16,
                    color: data.colores.secondary,
                    bold: true
                },
                sectionTitle: {
                    fontSize: 14,
                    bold: true,
                    color: data.colores.primary,
                    margin: [0, 15, 0, 5]
                },
                subSectionTitle: {
                    fontSize: 12,
                    bold: true,
                    color: data.colores.secondary,
                    margin: [0, 10, 0, 3]
                },
                tableHeader: {
                    fontSize: 10,
                    bold: true,
                    color: 'white',
                    fillColor: data.colores.primary,
                    alignment: 'center'
                },
                tableHeaderSecondary: {
                    fontSize: 10,
                    bold: true,
                    color: 'white',
                    fillColor: data.colores.secondary,
                    alignment: 'center'
                },
                tableCell: {
                    fontSize: 9,
                    margin: [3, 2]
                },
                dateText: {
                    fontSize: 10,
                    color: '#666666',
                    alignment: 'right',
                    margin: [0, 0, 0, 10]
                }
            }
        };

        // Fecha
        docDefinition.content.push({
            text: `Exportado: ${data.fecha}`,
            style: 'dateText'
        });

        // SECCIÓN ASISTENCIA
        if (data.asistencia.length > 0) {
            docDefinition.content.push({ text: 'ASISTENCIA', style: 'sectionTitle' });

            const asistenciaBody = [
                [{ text: 'Métrica', style: 'tableHeader' },
                { text: 'Valor', style: 'tableHeader' },
                { text: 'Detalle', style: 'tableHeader' }]
            ];

            data.asistencia.forEach(item => {
                asistenciaBody.push([
                    { text: item.label || '', style: 'tableCell' },
                    { text: item.value || '', style: 'tableCell', alignment: 'right' },
                    { text: item.detail || '', style: 'tableCell' }
                ]);
            });

            docDefinition.content.push({
                table: { headerRows: 1, widths: ['*', 'auto', '*'], body: asistenciaBody },
                layout: {
                    fillColor: (rowIndex) => (rowIndex === 0) ? data.colores.primary : (rowIndex % 2 === 0) ? '#f9f9f9' : null,
                    hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5,
                    vLineWidth: () => 0.5,
                    hLineColor: () => '#cccccc',
                    vLineColor: () => '#cccccc',
                    paddingLeft: () => 5,
                    paddingRight: () => 5,
                    paddingTop: () => 3,
                    paddingBottom: () => 3
                },
                margin: [0, 0, 0, 15]
            });
        }

        // SECCIÓN NÓMINA
        if (data.nomina.length > 0) {
            docDefinition.content.push({ text: 'NÓMINA', style: 'sectionTitle' });

            const nominaBody = [
                [{ text: 'Métrica', style: 'tableHeaderSecondary' },
                { text: 'Valor', style: 'tableHeaderSecondary' },
                { text: 'Detalle', style: 'tableHeaderSecondary' }]
            ];

            data.nomina.forEach(item => {
                nominaBody.push([
                    { text: item.label || '', style: 'tableCell' },
                    { text: item.value || '', style: 'tableCell', alignment: 'right' },
                    { text: item.detail || '', style: 'tableCell' }
                ]);
            });

            docDefinition.content.push({
                table: { headerRows: 1, widths: ['*', 'auto', '*'], body: nominaBody },
                layout: {
                    fillColor: (rowIndex) => (rowIndex === 0) ? data.colores.secondary : (rowIndex % 2 === 0) ? '#f9f9f9' : null,
                    hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5,
                    vLineWidth: () => 0.5,
                    hLineColor: () => '#cccccc',
                    vLineColor: () => '#cccccc'
                },
                margin: [0, 0, 0, 15]
            });
        }

        // GRÁFICAS - DATOS REALES
        if (data.graficasCompletas.length > 0) {
            docDefinition.content.push({ text: 'DATOS DE GRÁFICAS', style: 'sectionTitle' });

            data.graficasCompletas.forEach((grafica, idx) => {
                docDefinition.content.push({
                    text: grafica.titulo,
                    style: 'subSectionTitle',
                    margin: [0, 10, 0, 5]
                });

                const graficaBody = [
                    [{ text: 'Etiqueta', style: 'tableHeader' },
                    { text: 'Valor', style: 'tableHeader' }]
                ];

                grafica.data.forEach(punto => {
                    graficaBody.push([punto.label, punto.valor.toString()]);
                });

                docDefinition.content.push({
                    table: { headerRows: 1, widths: ['*', 'auto'], body: graficaBody },
                    layout: {
                        fillColor: (rowIndex) => (rowIndex === 0) ? data.colores.primary : (rowIndex % 2 === 0) ? '#f9f9f9' : null,
                        hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5,
                        vLineWidth: () => 0.5
                    },
                    margin: [0, 0, 0, 10]
                });
            });
        }

        // RESUMEN FINAL
        docDefinition.content.push({ text: 'RESUMEN', style: 'sectionTitle', margin: [0, 20, 0, 5] });

        const resumenBody = [
            [{ text: 'Métrica', style: 'tableHeader' }, { text: 'Cantidad', style: 'tableHeader' }],
            ['Cards de Asistencia', data.asistencia.length.toString()],
            ['Cards de Nómina', data.nomina.length.toString()],
            ['Gráficas', data.graficas.length.toString()],
            ['Total', (data.asistencia.length + data.nomina.length + data.graficas.length).toString()]
        ];

        docDefinition.content.push({
            table: { headerRows: 1, widths: ['*', 'auto'], body: resumenBody },
            layout: {
                fillColor: (rowIndex) => (rowIndex === 0) ? data.colores.primary : (rowIndex % 2 === 0) ? '#f9f9f9' : null,
                hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5,
                vLineWidth: () => 0.5
            },
            margin: [0, 0, 0, 20]
        });

        pdfMake.createPdf(docDefinition).download(`${data.tipo}_dashboard_${new Date().toISOString().slice(0, 10)}.pdf`);
        resolve();
    });
}

function loadImageAsBase64(url) {
    return new Promise((resolve, reject) => {
        // Si la URL ya es base64, devolverla directamente
        if (url.startsWith('data:image')) {
            resolve(url);
            return;
        }

        // Si es una URL relativa, convertir a absoluta
        let fullUrl = url;
        if (url.startsWith('/')) {
            fullUrl = window.location.origin + url;
        }

        const img = new Image();
        img.crossOrigin = 'Anonymous'; // Para evitar problemas CORS

        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            const base64 = canvas.toDataURL('image/png');
            resolve(base64);
        };

        img.onerror = (err) => {
            console.error('Error cargando imagen:', fullUrl, err);
            reject(new Error(`No se pudo cargar la imagen: ${url}`));
        };

        img.src = fullUrl;
    });
}

// Exportar a PowerPoint con datos reales y estilos
async function exportToPowerPointDashboard(data) {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.defineLayout({ name: 'WIDE', width: 10, height: 5.625 });

    const titulo = data.tipo === 'personal' ? 'Mi Dashboard Personal' : 'Dashboard de Equipo';

    // Diapositiva 1: Portada con logo
    const titleSlide = pptx.addSlide();
    titleSlide.background = { fill: 'F5F5F5' };

    // Logo
    titleSlide.addImage({
        path: data.logo,
        x: 0.5,
        y: 0.5,
        w: 3.0,
        h: 0.6
    });

    titleSlide.addText(titulo, {
        x: 0.5,
        y: 2,
        w: '90%',
        h: 1,
        fontSize: 36,
        color: data.colores.secondary,
        bold: true,
        align: 'center'
    });

    titleSlide.addText(`Fecha: ${data.fecha}`, {
        x: 0.5,
        y: 4,
        w: '90%',
        h: 0.5,
        fontSize: 14,
        color: '666666',
        align: 'center'
    });

    // Diapositiva 2: Asistencia con datos reales
    if (data.asistencia.length > 0) {
        const slide = pptx.addSlide();
        slide.addText('ASISTENCIA', {
            x: 0.5,
            y: 0.2,
            w: '90%',
            h: 0.8,
            fontSize: 28,
            color: data.colores.primary,
            bold: true
        });

        const tableRows = [
            [{ text: 'Métrica', options: { bold: true, color: 'FFFFFF', fill: data.colores.primary } },
            { text: 'Valor', options: { bold: true, color: 'FFFFFF', fill: data.colores.primary } },
            { text: 'Detalle', options: { bold: true, color: 'FFFFFF', fill: data.colores.primary } }]
        ];

        data.asistencia.slice(0, 6).forEach(item => {
            tableRows.push([item.label, item.value, item.detail]);
        });

        slide.addTable(tableRows, {
            x: 0.5,
            y: 1,
            w: 10,
            fontSize: 10,
            border: { pt: 1, color: 'CCCCCC' },
            rowH: 0.4
        });

        // Gráfica de barras con datos reales
        const chartData = [{
            name: 'Valores',
            labels: data.asistencia.map(a => a.label.substring(0, 15)),
            values: data.asistencia.map(a => {
                const num = parseFloat(a.value.toString().replace(/[^0-9.-]/g, ''));
                return isNaN(num) ? 0 : num;
            })
        }];

        slide.addChart(pptx.ChartType.bar, chartData, {
            x: 0.5,
            y: 4,
            w: 10,
            h: 3,
            chartColors: [data.colores.primary],
            showTitle: false,
            showLegend: false
        });
    }

    // Diapositiva 3: Nómina con datos reales
    if (data.nomina.length > 0) {
        const slide = pptx.addSlide();
        slide.addText('NÓMINA', {
            x: 0.5,
            y: 0.2,
            w: '90%',
            h: 0.8,
            fontSize: 28,
            color: data.colores.secondary,
            bold: true
        });

        const tableRows = [
            [{ text: 'Métrica', options: { bold: true, color: 'FFFFFF', fill: data.colores.secondary } },
            { text: 'Valor', options: { bold: true, color: 'FFFFFF', fill: data.colores.secondary } },
            { text: 'Detalle', options: { bold: true, color: 'FFFFFF', fill: data.colores.secondary } }]
        ];

        data.nomina.slice(0, 6).forEach(item => {
            tableRows.push([item.label, item.value, item.detail]);
        });

        slide.addTable(tableRows, {
            x: 0.5,
            y: 1.2,
            w: 10,
            fontSize: 10,
            border: { pt: 1, color: 'CCCCCC' },
            rowH: 0.4
        });

        // Gráfica de pastel con datos reales
        const chartData = [{
            name: 'Distribución',
            labels: data.nomina.map(n => n.label.substring(0, 12)),
            values: data.nomina.map(n => {
                const num = parseFloat(n.value.toString().replace(/[^0-9.-]/g, ''));
                return isNaN(num) ? 0 : num;
            })
        }];

        slide.addChart(pptx.ChartType.pie, chartData, {
            x: 3,
            y: 3.5,
            w: 5,
            h: 3,
            chartColors: [data.colores.secondary, data.colores.primary, '#28a745', '#17a2b8'],
            showLegend: true
        });
    }

    // Diapositivas de gráficas con datos reales
    data.graficasCompletas.forEach((grafica, idx) => {
        const slide = pptx.addSlide();
        slide.addText(grafica.titulo, {
            x: 0.5,
            y: 0.3,
            w: '90%',
            h: 0.8,
            fontSize: 24,
            color: data.colores.primary,
            bold: true
        });

        let chartType = pptx.ChartType.bar;
        if (grafica.tipo === 'pastel') chartType = pptx.ChartType.pie;
        else if (grafica.tipo === 'lineas') chartType = pptx.ChartType.line;

        const chartData = [{
            name: grafica.titulo,
            labels: grafica.data.map(d => d.label),
            values: grafica.data.map(d => d.valor)
        }];

        slide.addChart(chartType, chartData, {
            x: 0.5,
            y: 1.5,
            w: 10,
            h: 4.5,
            chartColors: [data.colores.primary, data.colores.secondary],
            showTitle: false
        });

        // Agregar tabla de datos debajo
        const dataTable = [['Etiqueta', 'Valor']];
        grafica.data.forEach(punto => {
            dataTable.push([punto.label, punto.valor.toString()]);
        });

        slide.addTable(dataTable, {
            x: 0.5,
            y: 6,
            w: 10,
            fontSize: 8,
            border: { pt: 0.5, color: 'CCCCCC' }
        });
    });

    // Diapositiva final: Resumen
    const resumenSlide = pptx.addSlide();
    resumenSlide.addText('Resumen', {
        x: 0.5,
        y: 0.5,
        w: '90%',
        h: 0.8,
        fontSize: 32,
        color: data.colores.secondary,
        bold: true,
        align: 'center'
    });

    const resumenRows = [
        ['Métrica', 'Cantidad'],
        ['Cards de Asistencia', data.asistencia.length.toString()],
        ['Cards de Nómina', data.nomina.length.toString()],
        ['Gráficas', data.graficas.length.toString()],
        ['Total', (data.asistencia.length + data.nomina.length + data.graficas.length).toString()]
    ];

    resumenSlide.addTable(resumenRows, {
        x: 2.5,
        y: 2,
        w: 6,
        fontSize: 14,
        rowHdr: { fill: { color: data.colores.primary }, color: 'FFFFFF' }
    });

    resumenSlide.addText(`Generado: ${data.fecha}`, {
        x: 0.5,
        y: 6,
        w: '90%',
        h: 0.5,
        fontSize: 10,
        color: '666666',
        align: 'center'
    });

    resumenSlide.addText('TeemRH', {
        x: 0.5,
        y: 6.5,
        w: '90%',
        h: 0.5,
        fontSize: 12,
        color: data.colores.primary,
        align: 'center'
    });

    pptx.writeFile({ fileName: `${data.tipo}_dashboard_${new Date().toISOString().slice(0, 10)}.pptx` });
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initExportButton, 1000);
});

document.addEventListener('sectionChanged', (e) => {
    if (e.detail?.section === 'inicio') {
        setTimeout(initExportButton, 500);
    }
});