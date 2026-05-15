// elementos.js - Versión limpia sin datos de demostración
// Solo datos reales del microservicio

let currentFolder = '';
let currentChartId = '';
let currentPeriodo = 'mes';
let currentFecha = new Date().toISOString().split('T')[0];

let visibilityConfig = {
    asistencia: [],
    nomina: [],
    graficas: []
};

let visibilityConfigPersonal = {
    asistencia: [],
    nomina: [],
    graficas: []
};

// DATOS DINÁMICOS
let cardsData = {
    asistencia: [],
    nomina: [],
    graficas: [],
    graficasCompletas: []
};

let cardsDataPersonal = {
    asistencia: [],
    nomina: [],
    graficas: [],
    graficasCompletas: []
};

// Cache de datos analíticos
let analyticsCache = {
    personal: null,
    equipo: null
};

// ==================== FUNCIONES DE CARGA DE DATOS ====================

async function loadAnalyticsData(tipo = 'equipo', periodo = 'mes', fecha = null, comparar = true, forzarRecarga = false) {
    try {
        const fechaConsulta = fecha || currentFecha;
        const url = `/api/analytics/datos?tipo=${tipo}&periodo=${periodo}&fecha=${fechaConsulta}&comparar=${comparar}`;

        if (forzarRecarga) {
            analyticsCache[tipo] = null;
            if (tipo === 'personal') {
                localStorage.removeItem('dashboard_personal_analytics');
                localStorage.removeItem('dashboard_personal_data');
            } else {
                localStorage.removeItem('dashboard_equipo_analytics');
                localStorage.removeItem('dashboard_equipo_data');
            }
        }

        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
            },
            cache: 'no-cache'
        });

        const result = await response.json();

        if (result.success) {
            analyticsCache[tipo] = result.data;
            const formattedData = convertAnalyticsToCards(result.data, tipo, periodo);

            if (tipo === 'personal') {
                cardsDataPersonal = formattedData;
                localStorage.setItem('dashboard_personal_data', JSON.stringify(cardsDataPersonal));
                localStorage.setItem('dashboard_personal_analytics', JSON.stringify(result.data));
                renderDashboardPersonal();
            } else {
                cardsData = formattedData;
                localStorage.setItem('dashboard_equipo_data', JSON.stringify(cardsData));
                localStorage.setItem('dashboard_equipo_analytics', JSON.stringify(result.data));
                renderDashboardEquipo();
            }

            updatePeriodoDisplay(result.data.rangos?.actual?.label || '');
            return true;
        } else {
            console.error('Error en respuesta:', result.message);
            mostrarToast(result.message || 'Error al cargar datos', 'error');
            return false;
        }
    } catch (error) {
        console.error('Error cargando datos analíticos:', error);
        mostrarToast('Error de conexión con el servidor', 'error');
        return false;
    }
}

function convertAnalyticsToCards(analytics, tipo, periodo) {
    if (!analytics || !analytics.resumen) {
        console.warn('No hay datos disponibles');
        return {
            asistencia: [],
            nomina: [],
            graficas: [],
            graficasCompletas: []
        };
    }

    const resumen = analytics.resumen;
    const comparativa = analytics.comparativa || {};
    const distribucion = analytics.distribucion || [];
    const rangos = analytics.rangos?.actual || { label: 'Período actual' };
    const evolucionAsistencia = analytics.evolucion_asistencia || [];

    if (tipo === 'personal') {
        // Cards de Asistencia Personal - SOLO DATOS REALES
        const asistenciaCards = [];

        if (resumen.asistencia !== undefined && resumen.asistencia !== null) {
            asistenciaCards.push({
                id: 'pers_asi1',
                titulo: 'Mis Asistencias',
                valor: resumen.asistencia,
                icono: 'fa-calendar-check',
                color: '#28a745',
                detalle: `En ${rangos.label}`
            });
        }

        if (resumen.retardos !== undefined && resumen.retardos !== null) {
            asistenciaCards.push({
                id: 'pers_asi2',
                titulo: 'Mis Retardos',
                valor: resumen.retardos,
                icono: 'fa-clock',
                color: '#ffc107',
                detalle: getComparativaTexto(comparativa, 'RETARDOS')
            });
        }

        if (resumen.faltas !== undefined && resumen.faltas !== null) {
            asistenciaCards.push({
                id: 'pers_asi3',
                titulo: 'Mis Faltas',
                valor: resumen.faltas,
                icono: 'fa-user-times',
                color: '#dc3545',
                detalle: getComparativaTexto(comparativa, 'FALTAS')
            });
        }

        if (resumen.permisos !== undefined && resumen.permisos !== null) {
            asistenciaCards.push({
                id: 'pers_asi4',
                titulo: 'Mis Permisos',
                valor: resumen.permisos,
                icono: 'fa-calendar-alt',
                color: '#20c997',
                detalle: getComparativaTexto(comparativa, 'PERMISOS')
            });
        }

        if (resumen.vacaciones !== undefined && resumen.vacaciones !== null) {
            asistenciaCards.push({
                id: 'pers_asi5',
                titulo: 'Mis Vacaciones',
                valor: resumen.vacaciones,
                icono: 'fa-umbrella-beach',
                color: '#6f42c1',
                detalle: getComparativaTexto(comparativa, 'VACACIONES')
            });
        }

        if (resumen.faltas_justificadas !== undefined && resumen.faltas_justificadas !== null) {
            asistenciaCards.push({
                id: 'pers_asi6',
                titulo: 'Faltas Justificadas',
                valor: resumen.faltas_justificadas,
                icono: 'fa-notes-medical',
                color: '#fd7e14',
                detalle: getComparativaTexto(comparativa, 'FALTAS_JUSTIFICADOS')
            });
        }

        // Cards de Nómina Personal - SOLO SI EXISTEN
        const nominaCards = [];

        if (resumen.sueldo_neto !== undefined && resumen.sueldo_neto !== null) {
            nominaCards.push({
                id: 'pers_nom1',
                titulo: 'Sueldo Neto',
                valor: formatCurrency(resumen.sueldo_neto),
                icono: 'fa-file-invoice-dollar',
                color: '#6f42c1',
                detalle: 'Mensual'
            });
        }

        if (resumen.bonos !== undefined && resumen.bonos !== null) {
            nominaCards.push({
                id: 'pers_nom2',
                titulo: 'Bonos',
                valor: formatCurrency(resumen.bonos),
                icono: 'fa-gift',
                color: '#ffc107',
                detalle: 'Período actual'
            });
        }

        if (resumen.deducciones !== undefined && resumen.deducciones !== null) {
            nominaCards.push({
                id: 'pers_nom3',
                titulo: 'Deducciones',
                valor: formatCurrency(resumen.deducciones),
                icono: 'fa-minus-circle',
                color: '#dc3545',
                detalle: 'ISR, IMSS'
            });
        }

        // ==================== GRÁFICAS PERSONALES ====================
        const graficasCompletas = [];

        // Gráfica 1: Asistencia (barras)
        if (distribucion && distribucion.length > 0) {
            graficasCompletas.push({
                id: 'pers_graf1',
                titulo: `Mi Asistencia - ${rangos.label}`,
                tipo: determinarTipoGrafica(distribucion),
                data: distribucion
            });
        }

        // Gráfica 2: AUSENCIAS (pastel) - CAMBIADA
        const ausenciasData = [
            { label: 'Vacaciones', valor: resumen.vacaciones || 0 },
            { label: 'Permisos', valor: resumen.permisos || 0 },
            { label: 'Faltas', valor: resumen.faltas || 0 }
        ].filter(item => item.valor > 0);

        if (ausenciasData.length > 0) {
            graficasCompletas.push({
                id: 'pers_graf2',
                titulo: 'Mis Ausencias',
                tipo: 'pastel',
                data: ausenciasData
            });
        } else {
            graficasCompletas.push({
                id: 'pers_graf2',
                titulo: 'Mis Ausencias',
                tipo: 'pastel',
                data: [{ label: 'Sin ausencias', valor: 0 }]
            });
        }

        // Gráfica 3: Evolución (líneas)
        if (evolucionAsistencia && evolucionAsistencia.length > 0) {
            graficasCompletas.push({
                id: 'pers_graf3',
                titulo: 'Evolución de Mi Asistencia',
                tipo: 'lineas',
                data: evolucionAsistencia
            });
        }

        return {
            asistencia: asistenciaCards,
            nomina: nominaCards,
            graficas: graficasCompletas.map(g => ({
                id: g.id,
                titulo: g.titulo,
                icono: 'fa-chart-bar',
                color: '#ff613c'
            })),
            graficasCompletas: graficasCompletas
        };

    } else {
        // ==================== EQUIPO ====================
        const asistenciaCards = [];

        if (resumen.total_empleados !== undefined && resumen.total_empleados !== null) {
            asistenciaCards.push({
                id: 'asi1',
                titulo: 'Empleados Activos',
                valor: resumen.total_empleados,
                icono: 'fa-users',
                color: '#ff613c',
                detalle: 'Total en planta'
            });
        }

        if (resumen.asistencia !== undefined && resumen.asistencia !== null) {
            asistenciaCards.push({
                id: 'asi2',
                titulo: 'Asistencia Total',
                valor: resumen.asistencia,
                icono: 'fa-calendar-check',
                color: '#28a745',
                detalle: `En ${rangos.label}`
            });
        }

        if (resumen.retardos !== undefined && resumen.retardos !== null) {
            asistenciaCards.push({
                id: 'asi3',
                titulo: 'Retardos Totales',
                valor: resumen.retardos,
                icono: 'fa-clock',
                color: '#ffc107',
                detalle: getComparativaTexto(comparativa, 'RETARDOS')
            });
        }

        if (resumen.faltas !== undefined && resumen.faltas !== null) {
            asistenciaCards.push({
                id: 'asi4',
                titulo: 'Faltas Totales',
                valor: resumen.faltas,
                icono: 'fa-user-times',
                color: '#dc3545',
                detalle: getComparativaTexto(comparativa, 'FALTAS')
            });
        }

        if (resumen.permisos !== undefined && resumen.permisos !== null) {
            asistenciaCards.push({
                id: 'asi5',
                titulo: 'Permisos Totales',
                valor: resumen.permisos,
                icono: 'fa-calendar-alt',
                color: '#20c997',
                detalle: getComparativaTexto(comparativa, 'PERMISOS')
            });
        }

        if (resumen.vacaciones !== undefined && resumen.vacaciones !== null) {
            asistenciaCards.push({
                id: 'asi6',
                titulo: 'Vacaciones Totales',
                valor: resumen.vacaciones,
                icono: 'fa-umbrella-beach',
                color: '#6f42c1',
                detalle: getComparativaTexto(comparativa, 'VACACIONES')
            });
        }

        if (resumen.faltas_justificadas !== undefined && resumen.faltas_justificadas !== null) {
            asistenciaCards.push({
                id: 'asi7',
                titulo: 'Faltas Justificadas',
                valor: resumen.faltas_justificadas,
                icono: 'fa-notes-medical',
                color: '#fd7e14',
                detalle: getComparativaTexto(comparativa, 'FALTAS_JUSTIFICADOS')
            });
        }

        if (resumen.tasa_asistencia !== undefined && resumen.tasa_asistencia !== null) {
            asistenciaCards.push({
                id: 'asi8',
                titulo: 'Tasa de Asistencia',
                valor: `${resumen.tasa_asistencia}%`,
                icono: 'fa-percent',
                color: '#17a2b8',
                detalle: 'Del total esperado'
            });
        }

        const nominaCards = [];

        if (resumen.nomina_total !== undefined && resumen.nomina_total !== null) {
            nominaCards.push({
                id: 'nom1',
                titulo: 'Nómina Total',
                valor: formatCurrency(resumen.nomina_total),
                icono: 'fa-file-invoice-dollar',
                color: '#6f42c1',
                detalle: `En ${rangos.label}`
            });
        }

        if (resumen.bonos_total !== undefined && resumen.bonos_total !== null) {
            nominaCards.push({
                id: 'nom2',
                titulo: 'Bonos Totales',
                valor: formatCurrency(resumen.bonos_total),
                icono: 'fa-gift',
                color: '#ffc107',
                detalle: 'Período actual'
            });
        }

        if (resumen.deducciones_total !== undefined && resumen.deducciones_total !== null) {
            nominaCards.push({
                id: 'nom3',
                titulo: 'Deducciones Totales',
                valor: formatCurrency(resumen.deducciones_total),
                icono: 'fa-minus-circle',
                color: '#dc3545',
                detalle: 'ISR, IMSS'
            });
        }

        // ==================== GRÁFICAS EQUIPO ====================
        const graficasCompletas = [];

        // Gráfica 1: Asistencia (barras)
        if (distribucion && distribucion.length > 0) {
            graficasCompletas.push({
                id: 'graf1',
                titulo: `Asistencia del Equipo - ${rangos.label}`,
                tipo: determinarTipoGrafica(distribucion),
                data: distribucion
            });
        }

        // Gráfica 2: AUSENCIAS (pastel) - CAMBIADA
        const ausenciasData = [
            { label: 'Vacaciones', valor: resumen.vacaciones || 0 },
            { label: 'Permisos', valor: resumen.permisos || 0 },
            { label: 'Faltas', valor: resumen.faltas || 0 }
        ].filter(item => item.valor > 0);

        if (ausenciasData.length > 0) {
            graficasCompletas.push({
                id: 'graf2',
                titulo: 'Distribución de Ausencias',
                tipo: 'pastel',
                data: ausenciasData
            });
        } else {
            graficasCompletas.push({
                id: 'graf2',
                titulo: 'Distribución de Ausencias',
                tipo: 'pastel',
                data: [{ label: 'Sin ausencias', valor: 1 }]
            });
        }

        // Gráfica 3: Evolución (líneas)
        if (evolucionAsistencia && evolucionAsistencia.length > 0) {
            graficasCompletas.push({
                id: 'graf3',
                titulo: 'Evolución de Asistencia del Equipo',
                tipo: 'lineas',
                data: evolucionAsistencia
            });
        }

        return {
            asistencia: asistenciaCards,
            nomina: nominaCards,
            graficas: graficasCompletas.map(g => ({
                id: g.id,
                titulo: g.titulo,
                icono: 'fa-chart-bar',
                color: '#ff613c'
            })),
            graficasCompletas: graficasCompletas
        };
    }
}

// ==================== FUNCIONES AUXILIARES ====================

function getComparativaTexto(comparativa, tipo) {
    if (!comparativa || !comparativa[tipo]) return 'Sin datos previos';
    const data = comparativa[tipo];
    const diferencia = data.diferencia || 0;
    const porcentaje = Math.abs(data.porcentaje || 0);
    if (diferencia === 0) return 'Sin cambios';
    if (diferencia > 0) return `↑ +${diferencia} (${porcentaje}%) vs anterior`;
    return `↓ ${Math.abs(diferencia)} (${porcentaje}%) vs anterior`;
}

function formatCurrency(value) {
    if (value === undefined || value === null) return '--';
    if (typeof value === 'number') {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    }
    return value;
}

function determinarTipoGrafica(data) {
    if (!data || data.length === 0) return 'barras';
    if (data.length > 12) return 'lineas';
    return 'barras';
}

function updatePeriodoDisplay(label) {
    const periodoLabel = document.getElementById('periodoLabel');
    if (periodoLabel && label) {
        periodoLabel.textContent = label;
    }
}

// ==================== FUNCIONES DE RENDERIZADO ====================

function renderDashboardEquipo() {
    renderCardsEquipo('asistencia', cardsData.asistencia, 'asistenciaCards', 'asistenciaCount', visibilityConfig.asistencia);
    renderCardsEquipo('nomina', cardsData.nomina, 'nominaCards', 'nominaCount', visibilityConfig.nomina);
    renderGraficasEquipo(cardsData.graficasCompletas, 'chartsContainer', 'graficasCount', visibilityConfig.graficas);
}

function renderDashboardPersonal() {
    renderCardsPersonal('asistencia', cardsDataPersonal.asistencia, 'personalAsistenciaCards', 'personalAsistenciaCount', visibilityConfigPersonal.asistencia);
    renderCardsPersonal('nomina', cardsDataPersonal.nomina, 'personalNominaCards', 'personalNominaCount', visibilityConfigPersonal.nomina);
    renderGraficasPersonal(cardsDataPersonal.graficasCompletas, 'personalChartsContainer', 'personalGraficasCount', visibilityConfigPersonal.graficas);
}

function renderCardsEquipo(categoria, datos, containerId, countId, visibilidad) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (!datos || datos.length === 0) {
        container.innerHTML = '<div class="empty-state">No hay datos disponibles</div>';
        const countElement = document.getElementById(countId);
        if (countElement) countElement.textContent = '0';
        return;
    }

    let visibleCount = 0;
    datos.forEach((card, index) => {
        if (!visibilidad?.[index]) return;
        visibleCount++;
        const template = document.getElementById(`card${categoria.charAt(0).toUpperCase() + categoria.slice(1)}Template`);
        if (!template) return;
        const cardElement = document.importNode(template.content, true);
        const cardDiv = cardElement.querySelector('.data-card');
        if (!cardDiv) return;
        cardDiv.dataset.cardId = card.id;
        cardDiv.dataset.index = index;
        cardDiv.dataset.categoria = categoria;
        const bgColor = categoria === 'asistencia' ? '255,97,60' : '56,50,236';
        const badge = cardDiv.querySelector('.card-badge');
        if (badge) badge.style.background = `var(--${categoria === 'asistencia' ? 'primary' : 'secondary'})`;
        const iconWrapper = cardDiv.querySelector('.card-icon-wrapper');
        if (iconWrapper) iconWrapper.style.background = `rgba(${bgColor}, 0.1)`;
        const icon = cardDiv.querySelector('.card-icon-wrapper i');
        if (icon) {
            icon.className = `fas ${card.icono}`;
            icon.style.color = card.color;
        }
        const label = cardDiv.querySelector('.card-label');
        if (label) label.textContent = card.titulo;
        const value = cardDiv.querySelector('.card-value');
        if (value) value.textContent = card.valor;
        const detail = cardDiv.querySelector('.card-detail');
        if (detail) detail.innerHTML = `<i class="fas fa-circle" style="font-size: 6px;"></i> ${card.detalle}`;
        container.appendChild(cardDiv);
    });
    const countElement = document.getElementById(countId);
    if (countElement) countElement.textContent = visibleCount;
}

function renderCardsPersonal(categoria, datos, containerId, countId, visibilidad) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (!datos || datos.length === 0) {
        container.innerHTML = '<div class="empty-state">No hay datos disponibles</div>';
        const countElement = document.getElementById(countId);
        if (countElement) countElement.textContent = '0';
        return;
    }

    let visibleCount = 0;
    datos.forEach((card, index) => {
        if (!visibilidad?.[index]) return;
        visibleCount++;
        const template = document.getElementById(`card${categoria.charAt(0).toUpperCase() + categoria.slice(1)}Template`);
        if (!template) return;
        const cardElement = document.importNode(template.content, true);
        const cardDiv = cardElement.querySelector('.data-card');
        if (!cardDiv) return;
        cardDiv.dataset.cardId = card.id;
        cardDiv.dataset.index = index;
        cardDiv.dataset.categoria = 'personal_' + categoria;
        const bgColor = categoria === 'asistencia' ? '255,97,60' : '56,50,236';
        const badge = cardDiv.querySelector('.card-badge');
        if (badge) badge.style.background = `var(--${categoria === 'asistencia' ? 'primary' : 'secondary'})`;
        const iconWrapper = cardDiv.querySelector('.card-icon-wrapper');
        if (iconWrapper) iconWrapper.style.background = `rgba(${bgColor}, 0.1)`;
        const icon = cardDiv.querySelector('.card-icon-wrapper i');
        if (icon) {
            icon.className = `fas ${card.icono}`;
            icon.style.color = card.color;
        }
        const label = cardDiv.querySelector('.card-label');
        if (label) label.textContent = card.titulo;
        const value = cardDiv.querySelector('.card-value');
        if (value) value.textContent = card.valor;
        const detail = cardDiv.querySelector('.card-detail');
        if (detail) detail.innerHTML = `<i class="fas fa-circle" style="font-size: 6px;"></i> ${card.detalle}`;
        const visibilityBtn = cardDiv.querySelector('.card-visibility');
        if (visibilityBtn) {
            visibilityBtn.removeAttribute('onclick');
            visibilityBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                const card = this.closest('.data-card');
                if (!card) return;
                const categoriaCompleta = card.dataset.categoria;
                const idx = parseInt(card.dataset.index);
                if (categoriaCompleta === 'personal_nomina') {
                    visibilityConfigPersonal.nomina[idx] = !visibilityConfigPersonal.nomina[idx];
                    saveVisibilityConfig();
                    renderDashboardPersonal();
                } else if (categoriaCompleta === 'personal_asistencia') {
                    visibilityConfigPersonal.asistencia[idx] = !visibilityConfigPersonal.asistencia[idx];
                    saveVisibilityConfig();
                    renderDashboardPersonal();
                }
            });
        }
        container.appendChild(cardDiv);
    });
    const countElement = document.getElementById(countId);
    if (countElement) countElement.textContent = visibleCount;
}

function renderGraficasEquipo(graficas, containerId, countId, visibilidad) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (!graficas || graficas.length === 0) {
        container.innerHTML = '<div class="empty-state">No hay gráficas disponibles</div>';
        const countElement = document.getElementById(countId);
        if (countElement) countElement.textContent = '0';
        return;
    }

    let visibleCount = 0;
    graficas.forEach((chart, index) => {
        if (!visibilidad?.[index]) return;
        visibleCount++;
        const template = document.getElementById('graficaTemplate');
        if (!template) return;
        const chartElement = document.importNode(template.content, true);
        const chartDiv = chartElement.querySelector('.chart-container');
        chartDiv.dataset.chartId = chart.id;
        chartDiv.dataset.tipo = chart.tipo;
        const title = chartDiv.querySelector('.chart-title');
        if (title) title.textContent = chart.titulo;
        let chartBody = '';
        switch (chart.tipo) {
            case 'barras':
                chartBody = renderBarChart(chart.data);
                break;
            case 'pastel':
                chartBody = renderPieChart(chart.data);
                break;
            case 'lineas':
                chartBody = renderLineChart(chart.data);
                break;
            default:
                chartBody = '<div class="empty-state">Tipo no soportado</div>';
        }
        const body = chartDiv.querySelector('.chart-body');
        if (body) body.innerHTML = chartBody;
        container.appendChild(chartDiv);
    });
    const countElement = document.getElementById(countId);
    if (countElement) countElement.textContent = visibleCount;
}

function renderGraficasPersonal(graficas, containerId, countId, visibilidad) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (!graficas || graficas.length === 0) {
        container.innerHTML = '<div class="empty-state">No hay gráficas disponibles</div>';
        const countElement = document.getElementById(countId);
        if (countElement) countElement.textContent = '0';
        return;
    }

    let visibleCount = 0;
    graficas.forEach((chart, index) => {
        if (!visibilidad?.[index]) return;
        visibleCount++;
        const template = document.getElementById('graficaTemplate');
        if (!template) return;
        const chartElement = document.importNode(template.content, true);
        const chartDiv = chartElement.querySelector('.chart-container');
        chartDiv.dataset.chartId = chart.id;
        chartDiv.dataset.tipo = chart.tipo;
        const title = chartDiv.querySelector('.chart-title');
        if (title) title.textContent = chart.titulo;
        let chartBody = '';
        switch (chart.tipo) {
            case 'barras':
                chartBody = renderBarChart(chart.data);
                break;
            case 'pastel':
                chartBody = renderPieChart(chart.data);
                break;
            case 'lineas':
                chartBody = renderLineChart(chart.data);
                break;
            default:
                chartBody = '<div class="empty-state">Tipo no soportado</div>';
        }
        const body = chartDiv.querySelector('.chart-body');
        if (body) body.innerHTML = chartBody;
        container.appendChild(chartDiv);
    });
    const countElement = document.getElementById(countId);
    if (countElement) countElement.textContent = visibleCount;
}

// ==================== FUNCIONES DE GRÁFICAS ====================

function renderBarChart(data) {
    if (!data || data.length === 0) return '<div class="empty-state" style="color:var(--text-muted)">No hay datos</div>';

    // Aseguramos que todos los valores sean números reales
    const valores = data.map(d => parseFloat(d.valor) || 0);
    const maxValor = Math.max(...valores, 1);
    const chartHeight = 140;

    return `
    <div style="padding: 30px 10px 10px 10px; background: var(--card-bg); border-radius: var(--radius); border: 1px solid var(--border-color); overflow: visible;">
        <div style="display: flex; align-items: flex-end; justify-content: space-around; height: ${chartHeight}px; border-bottom: 2px solid var(--border-color); gap: 10px; position: relative;">
            ${data.map(item => {
        const val = parseFloat(item.valor) || 0;
        // Calculamos el porcentaje real
        let porcentaje = (val / maxValor) * 100;

        // Si hay valor pero es casi invisible (ej. 1%), le damos un mínimo de 6% para que se vea la barra
        if (val > 0 && porcentaje < 6) porcentaje = 6;

        // Si el valor es 0, la altura es 0.5% solo para marcar posición
        if (val === 0) porcentaje = 0.5;

        const alturaPixel = (porcentaje / 100) * chartHeight;
        // Decidimos si el texto va adentro o afuera (umbral de 25px)
        const valorFuera = alturaPixel < 25;

        return `
                <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; position: relative; max-width: 45px; height: 100%;">
                    <span style="
                        font-size: 10px; 
                        font-weight: 700; 
                        color: ${valorFuera ? 'var(--text-primary)' : 'var(--white)'}; 
                        position: absolute; 
                        bottom: ${valorFuera ? alturaPixel + 4 : 4}px; 
                        left: 50%;
                        transform: translateX(-50%);
                        z-index: 10;
                        white-space: nowrap;
                    ">
                        ${val}
                    </span>
                    
                    <div style="
                        width: 100%; 
                        height: ${porcentaje}%; 
                        background: ${val === 0 ? 'var(--border-color)' : 'linear-gradient(180deg, var(--primary) 0%, var(--primary-dark) 100%)'}; 
                        border-radius: 4px 4px 0 0; 
                        transition: var(--transition);
                        position: relative;
                        min-height: 1px;
                    " title="${escapeHtml(item.label)}: ${val}">
                    </div>
                </div>`;
    }).join('')}
        </div>
        
        <div style="display: flex; justify-content: space-around; margin-top: 10px;">
            ${data.map(item => `
                <div style="flex: 1; text-align: center; font-size: 10px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 45px;" title="${escapeHtml(item.label)}">
                    ${escapeHtml(item.label)}
                </div>
            `).join('')}
        </div>
    </div>`;
}

function renderPieChart(data) {
    if (!data || data.length === 0) return '<div class="empty-state" style="color:var(--text-muted)">No hay datos</div>';

    const total = data.reduce((sum, item) => sum + parseFloat(item.valor), 0);
    const colores = ['var(--primary)', 'var(--secondary)', 'var(--accent)', 'var(--success)', 'var(--warning)', 'var(--purple)'];

    let acumulado = 0;
    const gradientParts = data.map((item, i) => {
        const porcentaje = (parseFloat(item.valor) / total) * 360;
        const start = acumulado;
        const end = acumulado + porcentaje;
        acumulado = end;
        return `${colores[i % colores.length]} ${start}deg ${end}deg`;
    });

    return `
    <div style="display: flex; align-items: center; gap: 20px; padding: 15px; background: var(--card-bg); border-radius: var(--radius); border: 1px solid var(--border-color);">
        <div style="position: relative; width: 120px; height: 120px; flex-shrink: 0;">
            <div style="background: conic-gradient(${gradientParts.join(', ')}); width: 100%; height: 100%; border-radius: 50%; transform: rotate(-90deg);"></div>
            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 65%; height: 65%; background: var(--card-bg); border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <span style="font-size: 16px; font-weight: bold; color: var(--text-primary);">${total}</span>
                <span style="font-size: 9px; color: var(--text-muted); text-transform: uppercase;">Total</span>
            </div>
        </div>
        <div style="flex-grow: 1;">
            ${data.map((item, i) => `
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 12px;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                        <span style="width: 10px; height: 10px; border-radius: 2px; background: ${colores[i % colores.length]};"></span>
                        <span style="color: var(--text-secondary);">${escapeHtml(item.label)}</span>
                    </div>
                    <span style="font-weight: bold; color: var(--text-primary);">${item.valor}</span>
                </div>
            `).join('')}
        </div>
    </div>`;
}
function renderLineChart(data) {
    if (!data || data.length === 0) return '<div class="empty-state" style="color:var(--text-muted)">No hay datos</div>';

    const maxValor = Math.max(...data.map(d => parseFloat(d.valor)), 1);
    const chartHeight = 120;
    const chartWidth = 280;
    const chartTop = 30;
    const padding = 20;

    const pointsData = data.map((item, i) => {
        const x = (i * (chartWidth / (data.length - 1))) + padding;
        const y = chartTop + (chartHeight - (parseFloat(item.valor) / maxValor) * chartHeight);
        return { x, y, valor: item.valor, label: item.label };
    });

    const pointsStr = pointsData.map(p => `${p.x},${p.y}`).join(' ');

    return `
    <div style="width: 100%; margin-top: 10px;">
        <svg width="100%" height="${chartHeight + 60}" viewBox="0 0 ${chartWidth + 40} ${chartHeight + 60}">
            <defs>
                <linearGradient id="lineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:var(--primary);stop-opacity:0.3" />
                    <stop offset="100%" style="stop-color:var(--primary);stop-opacity:0" />
                </linearGradient>
            </defs>
            <polyline points="${padding},${chartHeight + chartTop} ${pointsStr} ${pointsData[pointsData.length - 1].x},${chartHeight + chartTop}" fill="url(#lineGrad)" stroke="none" />
            <polyline points="${pointsStr}" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            ${pointsData.map(p => `
                <g>
                    <text x="${p.x}" y="${p.y - 12}" text-anchor="middle" font-size="11" font-weight="bold" fill="var(--text-primary)">${p.valor}</text>
                    <circle cx="${p.x}" cy="${p.y}" r="4" fill="var(--white)" stroke="var(--primary)" stroke-width="2" />
                    <text x="${p.x}" y="${chartHeight + chartTop + 20}" text-anchor="middle" font-size="10" fill="var(--text-muted)">${escapeHtml(p.label)}</text>
                </g>
            `).join('')}
        </svg>
    </div>`;
}

// ==================== FUNCIONES DE CONFIGURACIÓN ====================

window.toggleFolder = function (folder) {
    const content = document.getElementById(`${folder}Folder`);
    const arrow = document.getElementById(`${folder}Arrow`);
    const section = document.getElementById(`${folder}Section`);
    if (content && arrow) {
        const isCollapsed = content.classList.toggle('collapsed');
        arrow.style.transform = isCollapsed ? 'rotate(-90deg)' : 'rotate(0)';
        if (section) section.classList.toggle('folder-collapsed', isCollapsed);
        localStorage.setItem(`folder_${folder}`, isCollapsed ? 'collapsed' : 'expanded');
    }
};

window.toggleCardVisibility = function (element) {
    const card = element.closest('.data-card');
    if (!card) return;
    const categoria = card.dataset.categoria;
    const index = parseInt(card.dataset.index);
    if (!categoria || isNaN(index) || !visibilityConfig[categoria]) return;
    visibilityConfig[categoria][index] = !visibilityConfig[categoria][index];
    saveVisibilityConfig();
    renderDashboardEquipo();
};

window.toggleCardVisibilityPersonal = function (element) {
    const card = element.closest('.data-card');
    if (!card) return;
    const categoria = card.dataset.categoria;
    const index = parseInt(card.dataset.index);
    if (!categoria || isNaN(index)) return;
    if (categoria === 'personal_nomina') {
        visibilityConfigPersonal.nomina[index] = !visibilityConfigPersonal.nomina[index];
    } else if (categoria === 'personal_asistencia') {
        visibilityConfigPersonal.asistencia[index] = !visibilityConfigPersonal.asistencia[index];
    }
    saveVisibilityConfig();
    renderDashboardPersonal();
};

window.handleCardVisibilityClick = function (element) {
    const card = element.closest('.data-card');
    if (!card) return;
    const categoria = card.dataset.categoria;
    if (categoria && categoria.startsWith('personal_')) {
        window.toggleCardVisibilityPersonal(element);
    } else {
        window.toggleCardVisibility(element);
    }
};

window.toggleChartVisibility = function (element) {
    const chartId = typeof element === 'string' ? element : element.closest('.chart-container')?.dataset.chartId;
    const index = cardsData.graficas.findIndex(g => g.id === chartId);
    if (index !== -1) {
        visibilityConfig.graficas[index] = !visibilityConfig.graficas[index];
        saveVisibilityConfig();
        renderDashboardEquipo();
    }
};

window.toggleChartVisibilityPersonal = function (chartId) {
    const index = cardsDataPersonal.graficas.findIndex(g => g.id === chartId);
    if (index !== -1) {
        visibilityConfigPersonal.graficas[index] = !visibilityConfigPersonal.graficas[index];
        saveVisibilityConfig();
        renderDashboardPersonal();
    }
};

window.openFolderConfig = function (folder) {
    currentFolder = folder;
    const modal = document.getElementById('folderConfigModal');
    const title = document.getElementById('folderConfigTitle');
    const list = document.getElementById('cardsVisibilityList');
    if (!modal || !title || !list) return;
    const isPersonal = folder.startsWith('personal');
    const folderType = isPersonal ? folder.replace('personal', '').toLowerCase() : folder;
    const titles = { asistencia: 'Configurar Asistencia', nomina: 'Configurar Nómina', graficas: 'Configurar Gráficas', personalasistencia: 'Configurar Mi Asistencia', personalnomina: 'Configurar Mi Nómina', personalgraficas: 'Configurar Mis Gráficas' };
    title.textContent = titles[folder] || titles[folderType] || 'Configurar';
    loadVisibilityConfig();
    let items, config;
    if (isPersonal) {
        if (folderType === 'asistencia') { items = cardsDataPersonal.asistencia; config = visibilityConfigPersonal.asistencia; }
        else if (folderType === 'nomina') { items = cardsDataPersonal.nomina; config = visibilityConfigPersonal.nomina; }
        else { items = cardsDataPersonal.graficas; config = visibilityConfigPersonal.graficas; }
    } else {
        if (folder === 'graficas') { items = cardsData.graficas; config = visibilityConfig.graficas; }
        else { items = cardsData[folder]; config = visibilityConfig[folder]; }
    }
    if (!items || items.length === 0) {
        list.innerHTML = '<div class="text-muted text-center">No hay elementos para configurar</div>';
        modal.classList.add('show');
        return;
    }
    list.innerHTML = '';
    items.forEach((item, index) => {
        const isVisible = config?.[index] ?? true;
        const itemDiv = document.createElement('div');
        itemDiv.className = 'visibility-item';
        itemDiv.innerHTML = `<div class="item-info"><div class="item-icon" style="background: rgba(9,104,147,0.1);"><i class="fas ${item.icono || 'fa-chart-bar'}" style="color: ${item.color};"></i></div><span class="item-text">${escapeHtml(item.titulo)}</span></div><label class="switch"><input type="checkbox" class="card-visibility-check" data-index="${index}" ${isVisible ? 'checked' : ''}><span class="slider"></span></label>`;
        const checkbox = itemDiv.querySelector('.card-visibility-check');
        checkbox.addEventListener('change', function (e) {
            if (isPersonal) {
                if (folderType === 'asistencia') visibilityConfigPersonal.asistencia[index] = e.target.checked;
                else if (folderType === 'nomina') visibilityConfigPersonal.nomina[index] = e.target.checked;
                else visibilityConfigPersonal.graficas[index] = e.target.checked;
                renderDashboardPersonal();
            } else {
                if (folder === 'graficas') visibilityConfig.graficas[index] = e.target.checked;
                else visibilityConfig[folder][index] = e.target.checked;
                renderDashboardEquipo();
            }
            saveVisibilityConfig();
        });
        list.appendChild(itemDiv);
    });
    modal.classList.add('show');
};

window.closeFolderConfig = function () {
    document.getElementById('folderConfigModal')?.classList.remove('show');
    currentFolder = '';
};

window.openChartConfig = function (element) {
    try {
        let chartId = null;
        if (typeof element === 'string') {
            chartId = element;
        } else if (element && element.closest) {
            chartId = element.closest('.chart-container')?.dataset.chartId;
        }

        if (!chartId) {
            mostrarToast('No se pudo identificar la gráfica', 'error');
            return;
        }

        let chart = null;
        let isPersonal = false;

        if (cardsData?.graficasCompletas) {
            chart = cardsData.graficasCompletas.find(g => g.id === chartId);
            if (chart) isPersonal = false;
        }

        if (!chart && cardsDataPersonal?.graficasCompletas) {
            chart = cardsDataPersonal.graficasCompletas.find(g => g.id === chartId);
            if (chart) isPersonal = true;
        }

        if (!chart) {
            mostrarToast('Gráfica no encontrada', 'error');
            return;
        }

        const modal = document.getElementById('chartConfigModal');
        const title = document.getElementById('chartConfigTitle');
        const typeSelect = document.getElementById('chartTypeSelect');
        const preview = document.getElementById('chartDataPreview');
        const visibleCheck = document.getElementById('chartVisibleCheck');
        const dateFrom = document.getElementById('chartDateFrom');
        const dateTo = document.getElementById('chartDateTo');

        if (!modal) {
            mostrarToast('Error: Modal no encontrado', 'error');
            return;
        }

        if (title) title.textContent = `Configurar: ${chart.titulo}`;

        if (typeSelect) {
            typeSelect.value = chart.tipo;

            typeSelect.onchange = function () {
                const nuevoTipo = this.value;
                if (isPersonal) {
                    const chartIndex = cardsDataPersonal.graficasCompletas.findIndex(g => g.id === chartId);
                    if (chartIndex !== -1) {
                        cardsDataPersonal.graficasCompletas[chartIndex].tipo = nuevoTipo;
                    }
                } else {
                    const chartIndex = cardsData.graficasCompletas.findIndex(g => g.id === chartId);
                    if (chartIndex !== -1) {
                        cardsData.graficasCompletas[chartIndex].tipo = nuevoTipo;
                    }
                }
                if (isPersonal) {
                    localStorage.setItem('dashboard_personal_data', JSON.stringify(cardsDataPersonal));
                } else {
                    localStorage.setItem('dashboard_equipo_data', JSON.stringify(cardsData));
                }
                if (isPersonal) {
                    renderDashboardPersonal();
                } else {
                    renderDashboardEquipo();
                }
                mostrarToast(`Tipo cambiado a ${nuevoTipo}`, 'success');
            };
        }

        if (dateFrom) {
            dateFrom.onchange = function () {
                const nuevaFecha = this.value;
                if (dateTo && dateTo.value && nuevaFecha <= dateTo.value) {
                    recargarDatosConFechas(nuevaFecha, dateTo.value, isPersonal, chart);
                }
            };
        }

        if (dateTo) {
            dateTo.onchange = function () {
                const nuevaFecha = this.value;
                if (dateFrom && dateFrom.value && nuevaFecha >= dateFrom.value) {
                    recargarDatosConFechas(dateFrom.value, nuevaFecha, isPersonal, chart);
                }
            };
        }

        if (visibleCheck) {
            let isVisible = true;
            if (isPersonal && visibilityConfigPersonal?.graficas) {
                const index = cardsDataPersonal.graficas.findIndex(g => g.id === chartId);
                if (index !== -1 && visibilityConfigPersonal.graficas[index] !== undefined) {
                    isVisible = visibilityConfigPersonal.graficas[index];
                }
            } else if (visibilityConfig?.graficas) {
                const index = cardsData.graficas.findIndex(g => g.id === chartId);
                if (index !== -1 && visibilityConfig.graficas[index] !== undefined) {
                    isVisible = visibilityConfig.graficas[index];
                }
            }
            visibleCheck.checked = isVisible;

            visibleCheck.onchange = function () {
                if (isPersonal && visibilityConfigPersonal?.graficas) {
                    const index = cardsDataPersonal.graficas.findIndex(g => g.id === chartId);
                    if (index !== -1) {
                        visibilityConfigPersonal.graficas[index] = this.checked;
                    }
                } else if (visibilityConfig?.graficas) {
                    const index = cardsData.graficas.findIndex(g => g.id === chartId);
                    if (index !== -1) {
                        visibilityConfig.graficas[index] = this.checked;
                    }
                }
                saveVisibilityConfig();
                if (isPersonal) {
                    renderDashboardPersonal();
                } else {
                    renderDashboardEquipo();
                }
                mostrarToast(this.checked ? 'Gráfica visible' : 'Gráfica oculta', 'info');
            };
        }

        if (preview && chart.data && Array.isArray(chart.data)) {
            preview.innerHTML = chart.data.map(item => `
                <div class="preview-item">
                    <span class="preview-label">${escapeHtml(item.label)}</span>
                    <span class="preview-value">${item.valor}</span>
                </div>
            `).join('');
        } else if (preview) {
            preview.innerHTML = '<div class="text-muted text-center">No hay datos disponibles</div>';
        }

        if (dateFrom) {
            const savedFrom = localStorage.getItem(`chart_${chartId}_date_from`);
            if (savedFrom) dateFrom.value = savedFrom;
        }
        if (dateTo) {
            const savedTo = localStorage.getItem(`chart_${chartId}_date_to`);
            if (savedTo) dateTo.value = savedTo;
        }

        window.currentChartId = chartId;
        window.currentChartData = chart;
        window.currentChartIsPersonal = isPersonal;

        modal.classList.add('show');

        modal.onclick = function (e) {
            if (e.target === modal) window.closeChartConfig();
        };

    } catch (error) {
        console.error('Error al abrir configuración:', error);
        mostrarToast('Error al abrir configuración', 'error');
    }
};

function recargarDatosConFechas(fechaInicio, fechaFin, isPersonal, chart) {
    mostrarLoader('Cargando datos para el nuevo rango...');
    const tipo = isPersonal ? 'personal' : 'equipo';
    const periodo = 'personalizado';
    localStorage.setItem(`chart_${chart.id}_date_from`, fechaInicio);
    localStorage.setItem(`chart_${chart.id}_date_to`, fechaFin);
    const url = `/api/analytics/datos?tipo=${tipo}&periodo=${periodo}&fecha_inicio=${fechaInicio}&fecha_fin=${fechaFin}&comparar=false`;
    fetch(url, {
        headers: {
            'Accept': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
        }
    })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                const nuevaData = result.data.distribucion || [];
                if (isPersonal) {
                    const chartIndex = cardsDataPersonal.graficasCompletas.findIndex(g => g.id === chart.id);
                    if (chartIndex !== -1) {
                        cardsDataPersonal.graficasCompletas[chartIndex].data = nuevaData;
                        cardsDataPersonal.graficasCompletas[chartIndex].titulo = `Gráfica - ${fechaInicio} al ${fechaFin}`;
                    }
                    renderDashboardPersonal();
                } else {
                    const chartIndex = cardsData.graficasCompletas.findIndex(g => g.id === chart.id);
                    if (chartIndex !== -1) {
                        cardsData.graficasCompletas[chartIndex].data = nuevaData;
                        cardsData.graficasCompletas[chartIndex].titulo = `Gráfica - ${fechaInicio} al ${fechaFin}`;
                    }
                    renderDashboardEquipo();
                }
                mostrarToast('Datos actualizados con el nuevo rango de fechas', 'success');
            } else {
                mostrarToast('Error al cargar datos para el rango seleccionado', 'error');
            }
            ocultarLoader();
        })
        .catch(error => {
            console.error('Error:', error);
            mostrarToast('Error de conexión', 'error');
            ocultarLoader();
        });
}

window.closeChartConfig = function () {
    document.getElementById('chartConfigModal')?.classList.remove('show');
    currentChartId = null;
};

function loadVisibilityConfig() {
    visibilityConfig = {
        asistencia: JSON.parse(localStorage.getItem('visibilidad_asistencia')) || Array(6).fill(true),
        nomina: JSON.parse(localStorage.getItem('visibilidad_nomina')) || Array(6).fill(true),
        graficas: JSON.parse(localStorage.getItem('visibilidad_graficas')) || Array(3).fill(true)
    };
    visibilityConfigPersonal = {
        asistencia: JSON.parse(localStorage.getItem('visibilidad_personal_asistencia')) || Array(6).fill(true),
        nomina: JSON.parse(localStorage.getItem('visibilidad_personal_nomina')) || Array(5).fill(true),
        graficas: JSON.parse(localStorage.getItem('visibilidad_personal_graficas')) || Array(3).fill(true)
    };
}

function saveVisibilityConfig() {
    localStorage.setItem('visibilidad_asistencia', JSON.stringify(visibilityConfig.asistencia));
    localStorage.setItem('visibilidad_nomina', JSON.stringify(visibilityConfig.nomina));
    localStorage.setItem('visibilidad_graficas', JSON.stringify(visibilityConfig.graficas));
    localStorage.setItem('visibilidad_personal_asistencia', JSON.stringify(visibilityConfigPersonal.asistencia));
    localStorage.setItem('visibilidad_personal_nomina', JSON.stringify(visibilityConfigPersonal.nomina));
    localStorage.setItem('visibilidad_personal_graficas', JSON.stringify(visibilityConfigPersonal.graficas));
}

function escapeHtml(text) {
    if (!text) return '';
    if (typeof text !== 'string') text = String(text);
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function mostrarToast(mensaje, tipo = 'info') {
    const config = {
        success: { icon: 'success', background: '#10b981', color: '#ffffff', timer: 3000 },
        error: { icon: 'error', background: '#ef4444', color: '#ffffff', timer: 4000 },
        warning: { icon: 'warning', background: '#f59e0b', color: '#ffffff', timer: 3500 },
        info: { icon: 'info', background: '#3b82f6', color: '#ffffff', timer: 3000 }
    };
    const cfg = config[tipo] || config.info;
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: cfg.icon,
        title: mensaje,
        showConfirmButton: false,
        timer: cfg.timer,
        timerProgressBar: true,
        background: cfg.background,
        color: cfg.color,
        iconColor: '#ffffff',
        customClass: { popup: 'swal-toast-custom' },
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer);
            toast.addEventListener('mouseleave', Swal.resumeTimer);
        }
    });
}

function setupFolderListeners() {
    const folders = ['asistencia', 'nomina', 'graficas', 'personalAsistencia', 'personalNomina', 'personalGraficas'];
    folders.forEach(folder => {
        const content = document.getElementById(`${folder}Folder`);
        const arrow = document.getElementById(`${folder}Arrow`);
        if (content && arrow) {
            const isExpanded = localStorage.getItem(`folder_${folder}`) !== 'collapsed';
            if (!isExpanded) { content.classList.add('collapsed'); arrow.style.transform = 'rotate(-90deg)'; }
        }
    });
}

function setupModalListeners() {
    const closeFolderBtn = document.querySelector('#folderConfigModal .modal-close');
    const cancelFolderBtn = document.getElementById('cancelFolderConfig');
    if (closeFolderBtn) closeFolderBtn.addEventListener('click', window.closeFolderConfig);
    if (cancelFolderBtn) cancelFolderBtn.addEventListener('click', window.closeFolderConfig);
    const folderModal = document.getElementById('folderConfigModal');
    const chartModal = document.getElementById('chartConfigModal');
    if (folderModal) folderModal.addEventListener('click', function (e) { if (e.target === folderModal) window.closeFolderConfig(); });
    if (chartModal) chartModal.addEventListener('click', function (e) { if (e.target === chartModal) window.closeChartConfig(); });
}

async function initElementos() {
    console.log('Inicializando elementos del dashboard...');
    loadVisibilityConfig();
    const tipoActual = document.querySelector('.island-tab.active')?.dataset.dashboard || 'equipo';
    cardsData = { asistencia: [], nomina: [], graficas: [], graficasCompletas: [] };
    cardsDataPersonal = { asistencia: [], nomina: [], graficas: [], graficasCompletas: [] };
    showLoader('Cargando datos...');
    const success = await loadAnalyticsData(tipoActual, currentPeriodo, currentFecha, true, true);
    if (!success) { mostrarToast('No se pudieron cargar los datos', 'error'); }
    hideLoader();
    setupFolderListeners();
    setupModalListeners();
    console.log('Dashboard inicializado correctamente');
}

function showLoader(mensaje = 'Cargando datos...') {
    let loader = document.getElementById('dashboardLoader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'dashboardLoader';
        loader.style.cssText = `position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 9999; display: flex; justify-content: center; align-items: center;`;
        loader.innerHTML = `<div class="loading-content"><div class="spinner-custom"></div><p class="loading-text">${mensaje}</p></div>`;
        document.body.appendChild(loader);
    } else { const textElement = loader.querySelector('.loading-text'); if (textElement) textElement.textContent = mensaje; }
    loader.style.display = 'flex';
}

function hideLoader() { const loader = document.getElementById('dashboardLoader'); if (loader) loader.style.display = 'none'; }

window.refreshDashboard = async function () {
    const tipoActual = document.querySelector('.island-tab.active')?.dataset.dashboard || 'equipo';
    showLoader(); await loadAnalyticsData(tipoActual, currentPeriodo, currentFecha, true); hideLoader(); mostrarToast('Dashboard actualizado', 'success');
};

window.cambiarPeriodo = async function (periodo) {
    currentPeriodo = periodo;
    const tipoActual = document.querySelector('.island-tab.active')?.dataset.dashboard || 'equipo';
    showLoader(); await loadAnalyticsData(tipoActual, currentPeriodo, currentFecha, true); hideLoader(); mostrarToast(`Período cambiado a ${periodo}`, 'info');
};

window.cambiarFecha = async function (fecha) {
    currentFecha = fecha;
    const tipoActual = document.querySelector('.island-tab.active')?.dataset.dashboard || 'equipo';
    showLoader(); await loadAnalyticsData(tipoActual, currentPeriodo, currentFecha, true); hideLoader(); mostrarToast(`Fecha cambiada a ${new Date(fecha).toLocaleDateString()}`, 'info');
};

window.initElementos = initElementos;
window.renderDashboardPersonal = renderDashboardPersonal;
window.renderDashboardEquipo = renderDashboardEquipo;
window.cardsDataPersonal = cardsDataPersonal;
window.cardsData = cardsData;
window.visibilityConfig = visibilityConfig;
window.visibilityConfigPersonal = visibilityConfigPersonal;
window.loadAnalyticsData = loadAnalyticsData;
window.refreshDashboard = refreshDashboard;
window.cambiarPeriodo = cambiarPeriodo;
window.cambiarFecha = cambiarFecha;
window.mostrarToast = mostrarToast;
window.escapeHtml = escapeHtml;
window.showLoader = showLoader;
window.hideLoader = hideLoader;

if (!document.querySelector('#dashboardStyles')) {
    const style = document.createElement('style');
    style.id = 'dashboardStyles';
    style.textContent = `@keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } } @keyframes slideOutRight { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } } .comparative-chart { padding: 15px; } .comparative-group { margin-bottom: 20px; } .comparative-label { font-weight: 500; margin-bottom: 8px; color: var(--text-color); } .bars-container { display: flex; flex-direction: column; gap: 8px; } .bar-wrapper { display: flex; align-items: center; gap: 10px; } .bar-label { width: 60px; font-size: 12px; color: var(--text-muted); } .personal-bar, .equipo-bar { position: relative; height: 30px; border-radius: 4px; transition: width 0.3s ease; overflow: hidden; } .bar-value { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 12px; color: white; font-weight: bold; }`;
    document.head.appendChild(style);
}