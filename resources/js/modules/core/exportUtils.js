// utils/exportUtils.js

/**
 * Obtener logo según tema
 */
function getLogoForExport() {
    const theme = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
    if (theme === 'dark') {
        return '/imagenes/logo-2.png';
    }
    return '/imagenes/logo.png';
}

/**
 * Cargar imagen como Base64
 */
async function loadImageAsBase64(url) {
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    } catch (error) {
        console.warn('No se pudo cargar el logo:', error);
        return null;
    }
}

class ExportUtils {
    static exportToExcel(datos, tipo = 'vertical', titulo = 'Reporte', filename = 'reporte') {
        if (!datos || datos.length === 0) {
            Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
            return;
        }

        Swal.fire({ title: 'Generando archivo...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        try {
            const headers = [
                'RAZÓN SOCIAL', 'PUESTO', 'AGRUPACIÓN 1', 'AGRUPACIÓN 2',
                'TIPO NÓMINA', 'NÚM. EMPLEADO', 'NOMBRE', 'APELLIDO PATERNO',
                'APELLIDO MATERNO', 'FECHA', 'ENTRADA', 'COMEDOR', 'SALIDA', 'ESTATUS'
            ];

            // 🔥 CREAR HTML COMPLETO CON ESTILOS
            let html = `<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>${titulo}</title>
            <style>
                th { background-color: #FF613C; color: white; font-weight: bold; text-align: center; padding: 8px; }
                td { padding: 4px; border: 1px solid #ccc; }
                .entrada-rojo { background-color: #E31B1B; color: white; }
                .entrada-verde { background-color: #D4EDDA; color: #333; }
                .entrada-amarillo { background-color: #FFF3CD; color: #333; }
                .estatus-rojo { background-color: #E31B1B; color: white; font-weight: bold; }
                .estatus-verde { background-color: #D4EDDA; color: #333; font-weight: bold; }
                .estatus-amarillo { background-color: #FFF3CD; color: #333; font-weight: bold; }
            </style>
        </head>
        <body>
            <h2>${titulo}</h2>
            <table border="1" cellpadding="4" cellspacing="0">`;

            // Encabezados
            html += '<thead><tr>';
            headers.forEach(header => {
                html += `<th>${header}</th>`;
            });
            html += '</tr></thead><tbody>';

            // Datos
            datos.forEach(item => {
                html += '<tr>';
                html += `<td>${item.razonSocial || '--'}</td>`;
                html += `<td>${item.puesto || '--'}</td>`;
                html += `<td>${item.agrupacion1 || '--'}</td>`;
                html += `<td>${item.agrupacion2 || '--'}</td>`;
                html += `<td>${item.tipoNomina || '--'}</td>`;
                html += `<td>${item.numeroEmpleado || '--'}</td>`;
                html += `<td>${item.nombre || '--'}</td>`;
                html += `<td>${item.apellidoPaterno || '--'}</td>`;
                html += `<td>${item.apellidoMaterno || '--'}</td>`;
                html += `<td style="text-align:center">${item.fecha || '--'}</td>`;

                // ENTRADA con color
                let entradaClass = '';
                if (item.colorEntrada === '#D4EDDA') entradaClass = 'entrada-verde';
                else if (item.colorEntrada === '#FFF3CD') entradaClass = 'entrada-amarillo';
                else if (item.colorEntrada === '#E31B1B') entradaClass = 'entrada-rojo';
                html += `<td class="${entradaClass}" style="text-align:center">${item.entrada || '--'}</td>`;

                // COMEDOR
                let comedorClass = '';
                if (item.colorComedor === '#D4EDDA') comedorClass = 'entrada-verde';
                else if (item.colorComedor === '#FFF3CD') comedorClass = 'entrada-amarillo';
                else if (item.colorComedor === '#E31B1B') comedorClass = 'entrada-rojo';
                html += `<td class="${comedorClass}" style="text-align:center">${item.comedor || '--'}</td>`;

                // SALIDA
                let salidaClass = '';
                if (item.colorSalida === '#D4EDDA') salidaClass = 'entrada-verde';
                else if (item.colorSalida === '#FFF3CD') salidaClass = 'entrada-amarillo';
                else if (item.colorSalida === '#E31B1B') salidaClass = 'entrada-rojo';
                html += `<td class="${salidaClass}" style="text-align:center">${item.salida || '--'}</td>`;

                // ESTATUS
                let estatusClass = '';
                if (item.colorEstatus === '#D4EDDA') estatusClass = 'estatus-verde';
                else if (item.colorEstatus === '#FFF3CD') estatusClass = 'estatus-amarillo';
                else if (item.colorEstatus === '#E31B1B') estatusClass = 'estatus-rojo';
                html += `<td class="${estatusClass}" style="text-align:center">${item.estatus || 'NORMAL'}</td>`;

                html += '</tr>';
            });

            html += `</tbody>
            </table>
            <p>Generado: ${new Date().toLocaleString('es-MX')}</p>
            <p>TeemRH - Sistema de Gestión</p>
        </body>
        </html>`;

            // Guardar como archivo .xls (Excel puede abrir HTML)
            const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${filename}_${this.getCurrentDate()}.xls`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            console.log('✅ Archivo HTML como Excel generado');
            Swal.close();
            Swal.fire({
                icon: 'success',
                title: 'Archivo generado',
                text: 'Se generó un archivo .xls. Si no ves colores, ábrelo con Google Sheets o LibreOffice.',
                timer: 3000,
                showConfirmButton: true
            });

        } catch (error) {
            console.error('Error:', error);
            Swal.close();
            Swal.fire({ icon: 'error', title: 'Error', text: error.message });
        }
    }
    /**
     * Construir datos para Excel vertical
     */
    static buildVerticalExcelData(datos) {
        const headers = [
            'RAZÓN SOCIAL', 'PUESTO', 'AGRUPACIÓN 1', 'AGRUPACIÓN 2',
            'TIPO NÓMINA', 'NÚM. EMPLEADO', 'NOMBRE', 'APELLIDO PATERNO',
            'APELLIDO MATERNO', 'FECHA', 'ENTRADA', 'COMEDOR', 'SALIDA', 'ESTATUS'
        ];

        console.log('📊 Construyendo Excel vertical, columnas:', headers.length);

        const rows = datos.map((item, idx) => {
            const row = [
                item.razonSocial || '--',
                item.puesto || '--',
                item.agrupacion1 || '--',
                item.agrupacion2 || '--',
                item.tipoNomina || '--',
                item.numeroEmpleado || '--',
                item.nombre || '--',
                item.apellidoPaterno || '--',
                item.apellidoMaterno || '--',
                item.fecha || '--',
                item.entrada || '--',
                item.comedor || '--',
                item.salida || '--',
                item.estatus || 'NORMAL'
            ];
            console.log(`Fila ${idx + 1}: entrada=${item.entrada}, colorEntrada=${item.colorEntrada}`);
            return row;
        });

        return [headers, ...rows];
    }
    /**
     * Construir datos para Excel horizontal
     */
    static buildHorizontalExcelData(datos) {
        if (!datos || datos.length === 0) return [];

        const allKeys = Object.keys(datos[0]);
        const fixedColumns = ['razonSocial', 'puesto', 'agrupacion1', 'agrupacion2', 'tipoNomina', 'numeroEmpleado', 'nombre'];
        const dynamicColumns = allKeys.filter(key => !fixedColumns.includes(key) && !key.startsWith('color'));

        const headers = [
            'RAZÓN SOCIAL', 'PUESTO', 'AGRUPACIÓN 1', 'AGRUPACIÓN 2',
            'TIPO NÓMINA', 'NÚM. EMPLEADO', 'NOMBRE'
        ];

        dynamicColumns.forEach(col => {
            const parts = col.split('_');
            const fecha = parts[1];
            const tipo = parts[0];
            headers.push(`${fecha}\n${tipo.toUpperCase()}`);
        });

        const rows = datos.map(item => {
            const row = [
                item.razonSocial || '--',
                item.puesto || '--',
                item.agrupacion1 || '--',
                item.agrupacion2 || '--',
                item.tipoNomina || '--',
                item.numeroEmpleado || '--',
                item.nombre || '--'
            ];

            dynamicColumns.forEach(col => {
                row.push(item[col] || '--');
            });

            return row;
        });

        return [headers, ...rows];
    }

    static applyVerticalColorsToExcel(ws, datos) {
        if (!ws || !datos || datos.length === 0) return;

        console.log('🎨 Aplicando colores BRUTOS a Excel vertical...');

        for (let i = 0; i < datos.length; i++) {
            const rowNum = i + 2; // +2 porque la fila 1 es encabezado

            // 🔥 COLOR BRUTO: Azul brillante en ENTRADA (columna K = índice 10)
            const cellAddress = XLSX.utils.encode_cell({ r: rowNum, c: 10 });
            if (ws[cellAddress]) {
                ws[cellAddress].s = {
                    fill: {
                        patternType: 'solid',
                        fgColor: { rgb: '0000FF' }  // Azul puro
                    },
                    alignment: { horizontal: 'center', vertical: 'center' }
                };
                console.log(`Celda K${rowNum} -> AZUL BRILLANTE`);
            }

            // 🔥 COLOR BRUTO: Rojo brillante en COMEDOR (columna L = índice 11)
            const cellAddressComedor = XLSX.utils.encode_cell({ r: rowNum, c: 11 });
            if (ws[cellAddressComedor]) {
                ws[cellAddressComedor].s = {
                    fill: {
                        patternType: 'solid',
                        fgColor: { rgb: 'FF0000' }  // Rojo puro
                    },
                    alignment: { horizontal: 'center', vertical: 'center' }
                };
            }

            // 🔥 COLOR BRUTO: Verde brillante en SALIDA (columna M = índice 12)
            const cellAddressSalida = XLSX.utils.encode_cell({ r: rowNum, c: 12 });
            if (ws[cellAddressSalida]) {
                ws[cellAddressSalida].s = {
                    fill: {
                        patternType: 'solid',
                        fgColor: { rgb: '00FF00' }  // Verde puro
                    },
                    alignment: { horizontal: 'center', vertical: 'center' }
                };
            }

            // 🔥 COLOR BRUTO: Amarillo brillante en ESTATUS (columna N = índice 13)
            const cellAddressEstatus = XLSX.utils.encode_cell({ r: rowNum, c: 13 });
            if (ws[cellAddressEstatus]) {
                ws[cellAddressEstatus].s = {
                    fill: {
                        patternType: 'solid',
                        fgColor: { rgb: 'FFFF00' }  // Amarillo puro
                    },
                    font: { bold: true, color: { rgb: '000000' } },
                    alignment: { horizontal: 'center', vertical: 'center' }
                };
            }
        }

        console.log('✅ Colores BRUTOS aplicados: AZUL, ROJO, VERDE, AMARILLO');
    }

    /**
 * Convertir color a formato ARGB para Excel
 */
    static rgbToArgb(color) {
        if (!color) return 'FFFFFFFF';

        // Si ya es HEX con #, convertirlo
        if (color.startsWith('#')) {
            let hex = color.substring(1);
            // Asegurar que tenga 6 caracteres
            while (hex.length < 6) hex = '0' + hex;
            return hex.toUpperCase();
        }

        // Si es RGB: rgb(212, 237, 218) -> D4EDDA
        const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (rgbMatch) {
            const r = parseInt(rgbMatch[1]);
            const g = parseInt(rgbMatch[2]);
            const b = parseInt(rgbMatch[3]);
            const hex = this.rgbToHexString(r, g, b);
            return hex;
        }

        // Nombres de colores comunes
        const colorMap = {
            '#E31B1B': 'E31B1B',
            '#FFC107': 'FFC107',
            '#28A745': '28A745',
            '#17A2B8': '17A2B8',
            '#dc3545': 'DC3545',
            '#ff613c': 'FF613C',
            '#D4EDDA': 'D4EDDA',
            '#FFF3CD': 'FFF3CD',
            '#FFFFFF': 'FFFFFF',
            '#F8F9FA': 'F8F9FA'
        };

        return colorMap[color] || 'FFFFFF';
    }

    /**
     * Convertir RGB a HEX string
     */
    static rgbToHexString(r, g, b) {
        const toHex = (n) => {
            const hex = n.toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        };
        return (toHex(r) + toHex(g) + toHex(b)).toUpperCase();
    }

    /**
     * Aplicar colores a Excel horizontal
     */
    static applyHorizontalColorsToExcel(ws, datos) {
        const allKeys = Object.keys(datos[0]);
        const fixedColumns = ['razonSocial', 'puesto', 'agrupacion1', 'agrupacion2', 'tipoNomina', 'numeroEmpleado', 'nombre'];
        const dynamicColumns = allKeys.filter(key => !fixedColumns.includes(key) && !key.startsWith('color'));

        const columnIndexMap = {};
        dynamicColumns.forEach((col, idx) => {
            columnIndexMap[col] = 7 + idx;
        });

        for (let R = 1; R <= datos.length; R++) {
            const item = datos[R - 1];
            if (!item) continue;

            dynamicColumns.forEach(col => {
                const colIdx = columnIndexMap[col];
                const parts = col.split('_');
                const tipo = parts[0];
                const fecha = parts[1];

                let colorKey = '';
                if (tipo === 'entrada') colorKey = 'colorEntrada';
                else if (tipo === 'comedor') colorKey = 'colorComedor';
                else if (tipo === 'salida') colorKey = 'colorSalida';
                else if (tipo === 'estatus') colorKey = 'colorEstatus';

                const colorKeyWithFecha = `${colorKey}_${fecha}`;
                const bgColor = item[colorKeyWithFecha];

                if (bgColor) {
                    const addr = XLSX.utils.encode_cell({ r: R, c: colIdx });
                    if (ws[addr]) {
                        if (tipo === 'estatus') {
                            ws[addr].s = {
                                fill: { patternType: 'solid', fgColor: { rgb: this.rgbToHex(bgColor) } },
                                font: { color: { rgb: this.getTextColor(bgColor) }, bold: true }
                            };
                        } else {
                            ws[addr].s = { fill: { patternType: 'solid', fgColor: { rgb: this.rgbToHex(bgColor) } } };
                        }
                    }
                }
            });
        }
    }

    static async exportToPDF(datos, tipo = 'vertical', titulo = 'Reporte', filename = 'reporte') {
        if (!datos || datos.length === 0) {
            Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
            return;
        }

        Swal.fire({ title: 'Generando PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        try {
            let headers = [];
            let rows = [];

            if (tipo === 'horizontal') {
                const result = this.buildHorizontalPDFData(datos);
                headers = result.headers;
                rows = result.rows;
            } else {
                const result = this.buildVerticalPDFData(datos);
                headers = result.headers;
                rows = result.rows;
            }

            const logoUrl = getLogoForExport();
            let logoBase64 = null;
            if (logoUrl) logoBase64 = await loadImageAsBase64(logoUrl);

            const isLandscape = headers.length > 8;

            // 🔥 ANCHOS FIJOS GRANDES
            let fixedWidths = [];
            if (tipo === 'vertical') {
                fixedWidths = [80, 70, 70, 70, 50, 40, 60, 45, 45, 40, 40, 40, 40, 45];
            } else {
                fixedWidths = [80, 60, 60, 50, 40, 35, 60];
                for (let i = 0; i < headers.length - 7; i++) {
                    fixedWidths.push(30);
                }
            }

            console.log('📊 Anchos PDF (mm):', fixedWidths);
            console.log('📊 Ancho total:', fixedWidths.reduce((a, b) => a + b, 0), 'mm');
            console.log('📊 Orientación:', isLandscape ? 'Landscape' : 'Portrait');

            // Construir body de la tabla
            const tableBody = [headers.map(h => ({ text: h, style: 'tableHeader' }))];

            for (const row of rows) {
                const pdfRow = [];
                for (let i = 0; i < row.texts.length; i++) {
                    const cellStyle = {};
                    if (row.colors && row.colors[i]) {
                        cellStyle.fillColor = row.colors[i];
                        const colorRgb = row.colors[i];
                        const brightness = (colorRgb[0] * 299 + colorRgb[1] * 587 + colorRgb[2] * 114) / 1000;
                        cellStyle.color = brightness < 128 ? '#ffffff' : '#333333';
                    } else {
                        cellStyle.color = '#333333';
                    }
                    pdfRow.push({ text: row.texts[i] || '--', ...cellStyle });
                }
                tableBody.push(pdfRow);
            }

            const docDefinition = {
                pageOrientation: isLandscape ? 'landscape' : 'portrait',
                pageMargins: [15, 50, 15, 40],
                header: function (currentPage, pageCount) {
                    if (currentPage === 1) {
                        const headerColumns = [];
                        if (logoBase64) {
                            headerColumns.push({ image: logoBase64, width: 70, margin: [15, 8, 0, 0] });
                        }
                        headerColumns.push({ text: titulo, style: 'headerTitle', alignment: logoBase64 ? 'right' : 'center', margin: [logoBase64 ? 10 : 15, 15, 15, 0] });
                        return { columns: headerColumns, margin: [0, 5, 0, 0] };
                    }
                    return {};
                },
                footer: function (currentPage, pageCount) {
                    return {
                        columns: [
                            { text: 'TeemRH - Sistema de Gestión', alignment: 'left', fontSize: 8, color: '#666666' },
                            { text: `Página ${currentPage} de ${pageCount} | ${new Date().toLocaleString('es-MX')}`, alignment: 'right', fontSize: 8, color: '#666666' }
                        ],
                        margin: [15, 0, 15, 10]
                    };
                },
                content: [
                    { text: `Fecha: ${new Date().toLocaleDateString('es-MX')}`, style: 'date', margin: [0, 0, 0, 15], alignment: 'right' },
                    {
                        table: {
                            headerRows: 1,
                            widths: fixedWidths,
                            body: tableBody
                        },
                        layout: {
                            fillColor: function (rowIndex) {
                                if (rowIndex === 0) return '#ff613c';
                                return (rowIndex % 2 === 0) ? '#f9f9f9' : null;
                            },
                            hLineWidth: function (i, node) {
                                return (i === 0 || i === node.table.body.length) ? 0.5 : 0.3;
                            },
                            vLineWidth: function () { return 0.3; },
                            hLineColor: function () { return '#cccccc'; },
                            vLineColor: function () { return '#cccccc'; }
                        }
                    }
                ],
                styles: {
                    headerTitle: { fontSize: 14, color: '#3832ec', bold: true },
                    date: { fontSize: 9, color: '#666666' },
                    tableHeader: { fontSize: 8, bold: true, color: 'white', alignment: 'center', fillColor: '#ff613c' }
                },
                defaultStyle: { fontSize: 7, alignment: 'left' }
            };

            window.pdfMake.createPdf(docDefinition).download(`${filename}_${this.getCurrentDate()}.pdf`);
            Swal.close();
            Swal.fire({ icon: 'success', title: 'Éxito', text: 'Archivo PDF generado correctamente', timer: 2000, showConfirmButton: false });

        } catch (error) {
            console.error('Error exportando a PDF:', error);
            Swal.close();
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo exportar a PDF: ' + error.message });
        }
    }

    /**
     * Construir datos para PDF vertical
     */
    static buildVerticalPDFData(datos) {
        const headers = ['RAZÓN SOCIAL', 'PUESTO', 'AGRUPACIÓN 1', 'AGRUPACIÓN 2', 'TIPO NÓMINA', 'NÚM. EMPLEADO', 'NOMBRE', 'APELLIDO PATERNO', 'APELLIDO MATERNO', 'FECHA', 'ENTRADA', 'COMEDOR', 'SALIDA', 'ESTATUS'];

        const rows = datos.map(item => ({
            texts: [
                item.razonSocial || '--', item.puesto || '--', item.agrupacion1 || '--', item.agrupacion2 || '--',
                item.tipoNomina || '--', item.numeroEmpleado || '--', item.nombre || '--', item.apellidoPaterno || '--',
                item.apellidoMaterno || '--', item.fecha || '--', item.entrada || '--', item.comedor || '--',
                item.salida || '--', item.estatus || 'NORMAL'
            ],
            colors: [
                null, null, null, null, null, null, null, null, null, null,
                this.rgbToPdfMakeColor(item.colorEntrada),
                this.rgbToPdfMakeColor(item.colorComedor),
                this.rgbToPdfMakeColor(item.colorSalida),
                this.rgbToPdfMakeColor(item.colorEstatus)
            ]
        }));

        return { headers, rows };
    }

    /**
     * Construir datos para PDF horizontal
     */
    static buildHorizontalPDFData(datos) {
        if (!datos || datos.length === 0) return { headers: [], rows: [] };

        const allKeys = Object.keys(datos[0]);
        const fixedColumns = ['razonSocial', 'puesto', 'agrupacion1', 'agrupacion2', 'tipoNomina', 'numeroEmpleado', 'nombre'];
        const dynamicColumns = allKeys.filter(key => !fixedColumns.includes(key) && !key.startsWith('color'));

        const headers = ['RAZÓN SOCIAL', 'PUESTO', 'AGRUPACIÓN 1', 'AGRUPACIÓN 2', 'TIPO NÓMINA', 'NÚM. EMPLEADO', 'NOMBRE'];
        dynamicColumns.forEach(col => {
            const parts = col.split('_');
            headers.push(`${parts[1]}\n${parts[0].toUpperCase()}`);
        });

        const rows = datos.map(item => {
            const texts = [
                item.razonSocial || '--', item.puesto || '--', item.agrupacion1 || '--',
                item.agrupacion2 || '--', item.tipoNomina || '--', item.numeroEmpleado || '--', item.nombre || '--'
            ];
            const colors = new Array(7).fill(null);

            dynamicColumns.forEach(col => {
                texts.push(item[col] || '--');
                const parts = col.split('_');
                const tipo = parts[0];
                const fecha = parts[1];

                let colorKey = '';
                if (tipo === 'entrada') colorKey = `colorEntrada_${fecha}`;
                else if (tipo === 'comedor') colorKey = `colorComedor_${fecha}`;
                else if (tipo === 'salida') colorKey = `colorSalida_${fecha}`;
                else if (tipo === 'estatus') colorKey = `colorEstatus_${fecha}`;

                colors.push(this.rgbToPdfMakeColor(item[colorKey]));
            });

            return { texts, colors };
        });

        return { headers, rows };
    }

    /**
     * Convertir color RGB o HEX a formato pdfMake (array RGB)
     */
    static rgbToPdfMakeColor(color) {
        if (!color) return null;

        if (color.startsWith('#')) {
            const hex = color.substring(1);
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            return [r, g, b];
        }

        const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (rgbMatch) {
            return [parseInt(rgbMatch[1]), parseInt(rgbMatch[2]), parseInt(rgbMatch[3])];
        }

        const colorMap = {
            '#E31B1B': [227, 27, 27],
            '#FFC107': [255, 193, 7],
            '#28A745': [40, 167, 69],
            '#17A2B8': [23, 162, 184],
            '#dc3545': [220, 53, 69],
            '#ff613c': [255, 97, 60],
            '#FFFFFF': [255, 255, 255],
            '#f9f9f9': [249, 249, 249]
        };

        return colorMap[color] || null;
    }

    /**
     * Convertir color RGB a HEX
     */
    /**
 * Convertir color RGB a HEX (formato Excel)
 */
    static rgbToHex(color) {
        if (!color) return 'FFFFFF';

        // Si ya es HEX y tiene #, quitar el #
        if (color.startsWith('#')) {
            return color.substring(1).toUpperCase();
        }

        // Si es RGB: rgb(255, 193, 7)
        const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (rgbMatch) {
            const r = parseInt(rgbMatch[1]).toString(16).padStart(2, '0');
            const g = parseInt(rgbMatch[2]).toString(16).padStart(2, '0');
            const b = parseInt(rgbMatch[3]).toString(16).padStart(2, '0');
            return `${r}${g}${b}`.toUpperCase();
        }

        // Colores predefinidos
        const colorMap = {
            '#E31B1B': 'E31B1B',
            '#FFC107': 'FFC107',
            '#28A745': '28A745',
            '#17A2B8': '17A2B8',
            '#dc3545': 'DC3545',
            '#ff613c': 'FF613C',
            '#FFFFFF': 'FFFFFF'
        };

        return colorMap[color] || 'FFFFFF';
    }

    /**
     * Obtener color de texto según fondo (para Excel)
     */
    /**
 * Obtener color de texto según fondo (para Excel)
 */
    static getTextColor(bgColor) {
        if (!bgColor) return '#333333';

        // Extraer valores RGB del color
        let r = 0, g = 0, b = 0;

        if (bgColor.startsWith('#')) {
            const hex = bgColor.substring(1);
            r = parseInt(hex.substring(0, 2), 16);
            g = parseInt(hex.substring(2, 4), 16);
            b = parseInt(hex.substring(4, 6), 16);
        } else {
            const rgbMatch = bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
            if (rgbMatch) {
                r = parseInt(rgbMatch[1]);
                g = parseInt(rgbMatch[2]);
                b = parseInt(rgbMatch[3]);
            }
        }

        // Calcular luminancia
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b);

        // Si el fondo es oscuro (< 128), texto blanco; si es claro, texto oscuro
        return luminance < 128 ? '#ffffff' : '#333333';
    }

    /**
     * Calcular anchos de columnas para PDF (legado, se mantiene por compatibilidad)
     */
    static calculateColumnWidthsPDF(headers, rows, isLandscape) {
        const pageWidth = isLandscape ? 280 : 200;
        const minWidth = 28;
        const maxWidth = 65;

        const maxLengths = headers.map((header, idx) => {
            let maxLen = header.length;
            for (let i = 0; i < Math.min(rows.length, 100); i++) {
                const cellLen = String(rows[i]?.texts?.[idx] || '').length;
                if (cellLen > maxLen) maxLen = Math.min(cellLen, 40);
            }
            return maxLen;
        });

        const totalChars = maxLengths.reduce((a, b) => a + b, 0);
        return maxLengths.map(len => {
            const proportion = len / totalChars;
            let width = proportion * pageWidth;
            return Math.max(minWidth, Math.min(width, maxWidth));
        });
    }

    /**
     * Obtener fecha actual para nombre de archivo
     */
    static getCurrentDate() {
        const now = new Date();
        return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    }
}

// Exponer globalmente
window.ExportUtils = ExportUtils;