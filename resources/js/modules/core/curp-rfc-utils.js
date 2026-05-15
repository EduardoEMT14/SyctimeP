// =============================================
// MÓDULO DE CÁLCULO DE CURP Y RFC
// Independiente y reutilizable
// =============================================

const CURPRFCUtils = (function () {
    'use strict';

    // =============================================
    // CONSTANTES
    // =============================================

    const ESTADOS = {
        'AGU': 'AS', 'BCN': 'BC', 'BCS': 'BS', 'CAM': 'CC', 'CHH': 'CH', 'CHP': 'CS',
        'COA': 'CL', 'COL': 'CM', 'DIF': 'DF', 'DUR': 'DG', 'GRO': 'GR', 'GUA': 'GT',
        'HID': 'HG', 'JAL': 'JC', 'MEX': 'MC', 'MIC': 'MN', 'MOR': 'MS', 'NAY': 'NT',
        'NLE': 'NL', 'OAX': 'OC', 'PUE': 'PL', 'QUE': 'QT', 'ROO': 'QR', 'SIN': 'SL',
        'SLP': 'SP', 'SON': 'SR', 'TAB': 'TC', 'TAM': 'TS', 'TLA': 'TL', 'VER': 'VZ',
        'YUC': 'YN', 'ZAC': 'ZS'
    };

    const PALABRAS_PROHIBIDAS = [
        'BUEI', 'BUEY', 'CACA', 'CACO', 'CAGA', 'CAGO', 'CAKA', 'CAKO',
        'COGE', 'COJE', 'COJA', 'COJO', 'COJI', 'CULO', 'FETO', 'GUEY',
        'JOTO', 'KACA', 'KACO', 'KAGA', 'KAGO', 'KOGE', 'KOJI', 'KOJO',
        'KULO', 'MAME', 'MAMO', 'MEAR', 'MEAS', 'MEON', 'MION', 'MOCO',
        'MULA', 'PEDA', 'PEDO', 'PENE', 'PUTA', 'PUTO', 'QULO', 'RATA', 'RUIN'
    ];

    const VOCALES = /[AEIOU]/i;
    const CONSONANTES = /[BCDFGHJKLMNÑPQRSTVWXYZ]/i;

    // =============================================
    // FUNCIONES DE UTILERÍA
    // =============================================

    function normalizarTexto(texto) {
        if (!texto) return '';
        return texto.toUpperCase()
            .replace(/[ÁÀÄÂ]/g, 'A')
            .replace(/[ÉÈËÊ]/g, 'E')
            .replace(/[ÍÌÏÎ]/g, 'I')
            .replace(/[ÓÒÖÔ]/g, 'O')
            .replace(/[ÚÙÜÛ]/g, 'U')
            .replace(/Ñ/g, 'Ñ');
    }

    function quitarArticulos(palabra) {
        return palabra.replace(/\b(DE|DEL|DE LA|DE LOS|DE LAS|LA|LAS|LOS|Y|VON|VAN)\s+/gi, '');
    }

    function esVocal(letra) {
        return VOCALES.test(letra);
    }

    function primerConsonanteInterna(palabra) {
        if (!palabra || palabra.length < 2) return 'X';
        for (let i = 1; i < palabra.length; i++) {
            if (CONSONANTES.test(palabra[i])) return palabra[i];
        }
        return 'X';
    }

    function obtenerPrimerNombre(nombreCompleto) {
        const nombres = nombreCompleto.split(/\s+/);
        const comunes = ['MARIA', 'MA', 'MA.', 'JOSE', 'J', 'J.'];
        const primerNombre = nombres[0];
        return (comunes.includes(primerNombre) && nombres.length > 1) ? nombres[1] : primerNombre;
    }

    function obtenerDigitoVerificadorCURP(curp17) {
        const tabla = {
            '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
            'A': 10, 'B': 11, 'C': 12, 'D': 13, 'E': 14, 'F': 15, 'G': 16, 'H': 17, 'I': 18,
            'J': 19, 'K': 20, 'L': 21, 'M': 22, 'N': 23, 'Ñ': 24, 'O': 25, 'P': 26, 'Q': 27,
            'R': 28, 'S': 29, 'T': 30, 'U': 31, 'V': 32, 'W': 33, 'X': 34, 'Y': 35, 'Z': 36
        };

        let suma = 0;
        for (let i = 0; i < curp17.length; i++) {
            suma += (tabla[curp17[i]] || 0) * (18 - i);
        }
        const residuo = suma % 10;
        return String((10 - residuo) % 10);
    }

    // =============================================
    // CÁLCULO DE CURP
    // =============================================

    function calcularCURP(datos) {
        const {
            nombre,
            apellidoPaterno,
            apellidoMaterno,
            fechaNacimiento,
            sexo,
            estado
        } = datos;

        if (!nombre || !apellidoPaterno || !fechaNacimiento) {
            return '';
        }

        // Normalizar y limpiar
        let nom = normalizarTexto(nombre);
        let apPat = normalizarTexto(apellidoPaterno);
        let apMat = normalizarTexto(apellidoMaterno || '');

        apPat = quitarArticulos(apPat);
        apMat = quitarArticulos(apMat);
        nom = quitarArticulos(nom);

        const nombreCURP = obtenerPrimerNombre(nom);
        const primerApellido = apPat.charAt(0) || 'X';

        // Vocal interna del primer apellido
        let vocalInterna = 'X';
        for (let i = 1; i < apPat.length; i++) {
            if (esVocal(apPat[i])) {
                vocalInterna = apPat[i];
                break;
            }
        }

        // Inicial del segundo apellido
        let inicialSegundoApellido = apMat.charAt(0) || 'X';
        if (inicialSegundoApellido === 'Ñ') inicialSegundoApellido = 'X';

        // Inicial del primer nombre
        let inicialNombre = nombreCURP.charAt(0) || 'X';
        if (inicialNombre === 'Ñ') inicialNombre = 'X';

        // Construir CURP base
        let curp = primerApellido + vocalInterna + inicialSegundoApellido + inicialNombre;

        // Verificar palabras prohibidas
        if (PALABRAS_PROHIBIDAS.includes(curp)) {
            curp = curp.substring(0, 3) + 'X';
        }

        // Fecha de nacimiento
        const [anio, mes, dia] = fechaNacimiento.split('-');
        curp += anio.slice(-2) + mes + dia;

        // Sexo y estado
        const sexoCURP = sexo === 'M' ? 'M' : 'H';
        const estadoCURP = ESTADOS[estado] || 'NE';
        curp += sexoCURP + estadoCURP;

        // Consonantes internas
        curp += primerConsonanteInterna(apPat);
        curp += primerConsonanteInterna(apMat);
        curp += primerConsonanteInterna(nombreCURP);

        // Homonimia
        curp += (parseInt(anio) >= 2000 ? 'A' : '0');

        // Dígito verificador
        curp += obtenerDigitoVerificadorCURP(curp);

        return curp;
    }

    // =============================================
    // CÁLCULO DE RFC
    // =============================================

    function calcularRFC(datos) {
        const {
            nombre,
            apellidoPaterno,
            apellidoMaterno,
            fechaNacimiento
        } = datos;

        if (!nombre || !apellidoPaterno || !fechaNacimiento) {
            return '';
        }

        // Normalizar
        let apPat = normalizarTexto(apellidoPaterno);
        let apMat = normalizarTexto(apellidoMaterno || '');
        let nom = normalizarTexto(nombre);

        // Limpiar artículos
        apPat = quitarArticulos(apPat);
        apMat = quitarArticulos(apMat);
        nom = quitarArticulos(nom);

        // Primer carácter y vocal del primer apellido
        let primeraLetra = apPat.charAt(0) || 'X';
        let primeraVocal = 'X';
        for (let i = 1; i < apPat.length; i++) {
            if (esVocal(apPat[i])) {
                primeraVocal = apPat[i];
                break;
            }
        }

        // Primer carácter del segundo apellido
        let segundaLetra = apMat.charAt(0) || 'X';

        // Primer carácter del nombre
        const nombreArr = nom.split(/\s+/);
        const nombreRFC = nombreArr[0];
        let terceraLetra = nombreRFC.charAt(0) || 'X';

        // Fecha de nacimiento
        const [anio, mes, dia] = fechaNacimiento.split('-');
        const fechaRFC = anio.slice(-2) + mes + dia;

        // Homoclave
        const nombreCompleto = `${apPat} ${apMat} ${nom}`;
        const homoclave = calcularHomoclave(nombreCompleto);

        // Dígito verificador
        const rfcBase = primeraLetra + primeraVocal + segundaLetra + terceraLetra + fechaRFC + homoclave;
        const digitoVerificador = obtenerDigitoVerificadorRFC(rfcBase);

        return rfcBase + digitoVerificador;
    }

    function calcularHomoclave(nombreCompleto) {
        const tabla = {
            '&': '10', 'Ñ': '40', 'A': '11', 'B': '12', 'C': '13', 'D': '14', 'E': '15',
            'F': '16', 'G': '17', 'H': '18', 'I': '19', 'J': '21', 'K': '22', 'L': '23',
            'M': '24', 'N': '25', 'O': '26', 'P': '27', 'Q': '28', 'R': '29', 'S': '32',
            'T': '33', 'U': '34', 'V': '35', 'W': '36', 'X': '37', 'Y': '38', 'Z': '39',
            '0': '00', '1': '01', '2': '02', '3': '03', '4': '04', '5': '05', '6': '06',
            '7': '07', '8': '08', '9': '09'
        };

        const tabla2 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D',
            'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R',
            'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];

        const texto = nombreCompleto.toUpperCase();
        let numero = '0';

        for (let i = 0; i < texto.length; i++) {
            numero += tabla[texto[i]] || '00';
        }

        let suma = 0;
        for (let i = 0; i < numero.length - 1; i++) {
            const prod1 = parseInt(numero.substring(i, i + 2));
            const prod2 = parseInt(numero.charAt(i + 1));
            suma += prod1 * prod2;
        }

        const div = suma % 1000;
        const mod = Math.floor(div / 34);
        const residuo = div - (mod * 34);

        return tabla2[mod] + tabla2[residuo];
    }

    function obtenerDigitoVerificadorRFC(rfc) {
        const tabla = {
            'A': 10, 'B': 11, 'C': 12, 'D': 13, 'E': 14, 'F': 15, 'G': 16, 'H': 17,
            'I': 18, 'J': 19, 'K': 20, 'L': 21, 'M': 22, 'N': 23, 'O': 25, 'P': 26,
            'Q': 27, 'R': 28, 'S': 29, 'T': 30, 'U': 31, 'V': 32, 'W': 33, 'X': 34,
            'Y': 35, 'Z': 36, '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5,
            '6': 6, '7': 7, '8': 8, '9': 9, '': 24, ' ': 37
        };

        let suma = 0;
        for (let i = 0; i < rfc.length; i++) {
            suma += (tabla[rfc[i]] || 0) * (14 - (i + 1));
        }

        const modulo = suma % 11;
        if (modulo === 0) return '0';
        const resultado = 11 - modulo;
        return resultado === 10 ? 'A' : String(resultado);
    }

    // =============================================
    // VALIDACIONES
    // =============================================

    function validarCURP(curp) {
        if (!curp || curp.length !== 18) return false;

        const regex = /^[A-Z]{4}\d{6}[A-Z]{6}\d{2}$/;
        if (!regex.test(curp)) return false;

        // Validar dígito verificador
        const curpSinDigito = curp.substring(0, 17);
        const digitoCalculado = obtenerDigitoVerificadorCURP(curpSinDigito);

        return digitoCalculado === curp.charAt(17);
    }

    function validarRFC(rfc) {
        if (!rfc) return false;

        const rfcLimpio = rfc.toUpperCase();
        const regexPersonaFisica = /^[A-Z]{4}\d{6}[A-Z0-9]{3}$/;
        const regexPersonaMoral = /^[A-Z]{3}\d{6}[A-Z0-9]{3}$/;

        return regexPersonaFisica.test(rfcLimpio) || regexPersonaMoral.test(rfcLimpio);
    }

    // =============================================
    // AUTO-GENERACIÓN DESDE FORMULARIO
    // =============================================

    function autoGenerarCURPDesdeFormulario() {
        const nombre = document.getElementById('nombre')?.value || '';
        const apellidoPaterno = document.getElementById('apellidoPaterno')?.value || '';
        const apellidoMaterno = document.getElementById('apellidoMaterno')?.value || '';
        const fechaNacimiento = document.getElementById('fechaNacimiento')?.value || '';
        const generoSelect = document.getElementById('generoId');
        const estadoSelect = document.getElementById('estadoNacimientoId');

        const sexo = generoSelect?.value === '3' ? 'M' : 'H';
        const estado = estadoSelect?.value || '';

        const curp = calcularCURP({
            nombre,
            apellidoPaterno,
            apellidoMaterno,
            fechaNacimiento,
            sexo,
            estado
        });

        const curpInput = document.getElementById('curp');
        if (curpInput && curp) {
            curpInput.value = curp;
        }

        return curp;
    }

    function autoGenerarRFCDesdeFormulario() {
        const nombre = document.getElementById('nombre')?.value || '';
        const apellidoPaterno = document.getElementById('apellidoPaterno')?.value || '';
        const apellidoMaterno = document.getElementById('apellidoMaterno')?.value || '';
        const fechaNacimiento = document.getElementById('fechaNacimiento')?.value || '';

        const rfc = calcularRFC({
            nombre,
            apellidoPaterno,
            apellidoMaterno,
            fechaNacimiento
        });

        const rfcInput = document.getElementById('rfc');
        if (rfcInput && rfc) {
            rfcInput.value = rfc;
        }

        return rfc;
    }

    // =============================================
    // EXPORTAR API PÚBLICA
    // =============================================

    return {
        // Cálculos directos
        calcularCURP,
        calcularRFC,

        // Validaciones
        validarCURP,
        validarRFC,

        // Auto-generación desde formulario
        autoGenerarCURP: autoGenerarCURPDesdeFormulario,
        autoGenerarRFC: autoGenerarRFCDesdeFormulario,

        // Constantes (por si se necesitan)
        ESTADOS,
        PALABRAS_PROHIBIDAS
    };
})();

// Exponer globalmente
window.CURPRFCUtils = CURPRFCUtils;