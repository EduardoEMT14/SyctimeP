import './bootstrap';
import './modules/auth/session.js';
import $ from 'jquery';
import DataTable from 'datatables.net';
import 'datatables.net-buttons';
import 'datatables.net-buttons/js/buttons.html5';
import 'datatables.net-buttons/js/buttons.print';
import 'datatables.net-responsive';

/*
(function() {
    const baseUrl = window.location.pathname.split('/').slice(0, 2).join('/');
    
    // Si no hay prefijo (ej: localhost), no hacer nada
    if (baseUrl === '') return;
    
    console.log('Base URL detectada:', baseUrl);
    
    // Para fetch
    const originalFetch = window.fetch;
    window.fetch = function(url, options = {}) {
        if (typeof url === 'string' && url.startsWith('/') && !url.startsWith('//') && !url.startsWith('http') && !url.startsWith(baseUrl)) {
            url = `${baseUrl}${url}`;
        }
        return originalFetch(url, options);
    };
    
    // Para axios
    if (window.axios) {
        window.axios.defaults.baseURL = baseUrl;
    }
    
    // Para jQuery
    if (window.$ && $.ajaxSetup) {
        $.ajaxSetup({
            beforeSend: function(xhr, settings) {
                if (settings.url && settings.url.startsWith('/') && !settings.url.startsWith(baseUrl) && !settings.url.match(/^https?:\/\//)) {
                    settings.url = baseUrl + settings.url;
                }
            }
        });
    }
})();
*/

import { Stomp } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

window.Stomp = Stomp;
window.SockJS = SockJS;
window.global = window;

import JSZip from 'jszip';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import Swal from 'sweetalert2';

// --- LIBRERÍAS DE EXPORTACIÓN ---
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';
import PptxGenJS from 'pptxgenjs';

// resources/js/app.js
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Hacerlo disponible globalmente
window.L = L;

// --- MÓDULOS CORE ---
import './modules/core/catalogos.js';
import './modules/core/elementos.js';
import './modules/core/sidebar.js';
import './modules/core/theme.js';
import './modules/core/dashboard.js';
import './modules/core/exportaciones.js';
import './modules/core/curp-rfc-utils.js';
import './modules/core/exportUtils.js';
import './modules/core/mi-asistencia.js';

// --- MÓDULOS DE USUARIO / AUTH ---
import './modules/perfil/perfil.js';
import './modules/perfil/configuracion.js';
import './modules/auth/reset-password.js';
import './modules/auth/change-password.js';

// --- MÓDULOS DE ORGANIZACION ---
import './modules/organizacion/organizacion.js';
import './modules/organizacion/razon-social.js';

// --- MÓDULOS DE ASISTENCIA ---
import './modules/asistencia/asistencia-modulos.js';
import './modules/asistencia/horarios/horarios-carga.js';
// --- MÓDULOS DE PERSONA / EMPLEADOS ---
import './modules/persona/persona.js';
import './modules/persona/calendario-solicitudes.js';
import './modules/persona/administrar-solicitudes.js';
import './modules/persona/carga-masiva-empleados.js';
import './modules/persona/nuevo-empleado.js';
import './modules/persona/empleados-activos.js';
import './modules/persona/empleados-baja.js';
import './modules/persona/historial-empleados.js';
import './modules/persona/mis-tiempos.js';
import './modules/persona/carga-masiva-turnos.js';

// --- MÓDULOS DE CONFIGURACIÓN ---
import './modules/configuracion/carga-agrupaciones.js';
//import './modules/configuracion/configuracion.js';
import './modules/configuracion/agrupaciones.js';
import './modules/configuracion/horarios.js';
import './modules/configuracion/puestos.js';
import './modules/configuracion/turnos.js';
import './modules/configuracion/ips.js';
import './modules/configuracion/carga-puestos.js';
import './modules/configuracion/permisos.js';
import './modules/configuracion/vacaciones.js';
import './modules/configuracion/conceptos-nomina.js';
import './modules/configuracion/tipos-incapacidad.js';
import './modules/configuracion/dias-festivos.js';
import './modules/configuracion/configuracion-campos.js';
import './modules/configuracion/sincronizacion.js';
import './modules/configuracion/configuracion-dispositivos.js';
import './modules/configuracion/geolocalizacion/asignacion-usuarios.js';
import './modules/configuracion/geolocalizacion/puntos-geograficos.js';
import './modules/configuracion/geolocalizacion/bitacora-login.js';
import './modules/configuracion/reconocimiento-facial/registro-facial.js';
import './modules/configuracion/reconocimiento-facial/lista-usuarios.js';
// --- MÓDULOS DE PRENÓMINA ---
import './modules/prenomina/prenomina.js';
import './modules/prenomina/faltas.js';
import './modules/prenomina/retardos.js';
import './modules/prenomina/incapacidades.js';
import './modules/prenomina/comedor.js';
import './modules/prenomina/tiempo-extra.js';
import './modules/prenomina/solicitudes.js';
import './modules/prenomina/reproceso.js';
import './modules/prenomina/proceso-nomina.js';
import './modules/prenomina/permisos-carga.js';
import './modules/prenomina/borrado-permisos.js';
import './modules/prenomina/incapacidades-carga.js';
import './modules/prenomina/pregistro.js';
import './modules/prenomina/prenomina-proceso.js';

// --- MÓDULOS DE REPORTES ---
//import './modules/reportes/reportes.js';
import './modules/reportes/registros-exitosos.js';
import './modules/reportes/registros-usuarios.js';
import './modules/reportes/registros-usuario-detalle.js';
import './modules/reportes/reporte-detallado-vertical.js';
import './modules/reportes/reporte-horizontal-detallado.js';
import './modules/reportes/registros-biometrico.js';
import './modules/reportes/registros-biometrico-detalle.js';
import './modules/reportes/registros-dia.js';
import './modules/reportes/reporte-diario-puesto.js';
import './modules/reportes/reporte-tiempo-laborado.js';
import './modules/reportes/reporte-diario-turno.js';
import './modules/reportes/reporte-detallado-comida.js';

// --- CONFIGURACIÓN DE GLOBALES ---
Object.assign(window, {
    $: $,
    jQuery: $,
    DataTable: DataTable,
    JSZip: JSZip,
    Swal: Swal,
    XLSX: XLSX,
    jspdf: { jsPDF },
    html2canvas: html2canvas,
    PptxGenJS: PptxGenJS
});

// Configurar pdfMake
pdfMake.vfs = pdfFonts.vfs;
window.pdfMake = pdfMake;

// Después de otras importaciones...
import * as faceapi from 'face-api.js';

// Hacerlo disponible globalmente
window.faceapi = faceapi;

// disable-datatable-sorting.js
$(document).ready(function () {
    // Deshabilitar ordenamiento en todas las DataTables existentes
    $.each($.fn.dataTable.tables(), function () {
        $(this).DataTable().order([]).draw();
    });

    // Deshabilitar ordenamiento para futuras DataTables
    if ($.fn.dataTable) {
        $.fn.dataTable.defaults.ordering = false;
    }
});