// =============================================
// RAZÓN SOCIAL - CONTROLADOR COMPLETO
// =============================================

const RazonSocialController = {
    // Estado
    modoEdicion: false,
    idRazonSocialActual: null,
    registrosPatronales: [],
    contadorRegistros: 1,
    catalogosCache: new Map(),

    // Endpoints
    endpoints: {
        razonSocial: '/api/catalogos/RAZONSOCIAL',
        registroPatronal: '/api/catalogos/registro_patronal',
        bajaRazonSocial: '/api/catalogos/editables/baja/RAZONSOCIAL',
        bajaRegistroPatronal: '/api/catalogos/registro_patronal/baja'
    },

    // =============================================
    // INICIALIZACIÓN
    // =============================================

    async init(idRazonSocial = null) {
        this.showLoading(true);
        this.idRazonSocialActual = idRazonSocial;
        this.modoEdicion = !!idRazonSocial;

        try {
            if (this.modoEdicion) {
                await this.cargarDatosEdicion(idRazonSocial);
            } else {
                await this.cargarDatosIniciales();
            }

            this.configurarEventos();
            this.actualizarTitulos(
                this.modoEdicion ? 'Editar Razón Social' : 'Nueva Razón Social',
                this.modoEdicion ? 'Modificar datos de la razón social' : 'Complete los datos de la razón social'
            );

        } catch (error) {
            console.error('Error en init:', error);
            this.mostrarError('Error al cargar el formulario: ' + error.message);
        } finally {
            this.showLoading(false);
        }
    },

    async cargarDatosIniciales() {
        // Limpiar registros patronales
        this.registrosPatronales = [];
        this.contadorRegistros = 1;
        this.renderizarRegistrosPatronales();
    },

    async cargarDatosEdicion(idRazonSocial) {
        try {
            // Obtener datos de la razón social
            const response = await fetch(`${this.endpoints.razonSocial}/${idRazonSocial}`, {
                headers: this.getHeaders()
            });
            const result = await response.json();
            const data = result.success ? result.data : result;

            if (data) {
                this.llenarDatosRazonSocial(data);
            }

            // Obtener registros patronales
            const regResponse = await fetch(`${this.endpoints.registroPatronal}?idRazonSocial=${idRazonSocial}`, {
                headers: this.getHeaders()
            });
            const regResult = await regResponse.json();
            const registros = regResult.success ? regResult.data : (Array.isArray(regResult) ? regResult : []);

            if (registros && registros.length) {
                this.registrosPatronales = registros.map((reg, idx) => ({
                    id: idx + 1,
                    idRegistroPatronal: reg.idRegistroPatronal || reg.id,
                    datosServidor: reg
                }));
                this.contadorRegistros = this.registrosPatronales.length;
                this.renderizarRegistrosPatronales();

                // Llenar datos de cada registro después de renderizar
                setTimeout(() => {
                    this.registrosPatronales.forEach(reg => {
                        this.llenarDatosRegistroPatronal(reg.id, reg.datosServidor);
                    });
                }, 100);
            } else {
                this.agregarRegistroPatronal();
            }

        } catch (error) {
            console.error('Error cargando datos de edición:', error);
            this.agregarRegistroPatronal();
        }
    },

    llenarDatosRazonSocial(data) {
        this.setValor('idRazonSocial', data.idRazonSocial || data.id);
        this.setValor('nombreRazonSocial', data.nombre);
        this.setValor('rfcRazonSocial', data.rfc);
        this.setValor('calleRazonSocial', data.calle);
        this.setValor('numeroExteriorRazonSocial', data.numeroExterior);
        this.setValor('numeroInteriorRazonSocial', data.numeroInterior);
        this.setValor('coloniaRazonSocial', data.colonia);
        this.setValor('codigoPostalRazonSocial', data.codigoPostal);
        this.setValor('estadoRazonSocial', data.estado);
        this.setValor('ciudadRazonSocial', data.ciudad);
        this.setValor('representanteLegalRazonSocial', data.representanteLegal);
    },

    llenarDatosRegistroPatronal(relId, data) {
        this.setValor(`idRegistroPatronal_${relId}`, data.idRegistroPatronal || data.id || 0);
        this.setValor(`nombreRegistroPatronal_${relId}`, data.nombre);
        this.setValor(`numeroRegistroPatronal_${relId}`, data.registroPatronal || data.numeroPatronal);
        this.setValor(`calleRegistroPatronal_${relId}`, data.calle);
        this.setValor(`numExteriorRegistroPatronal_${relId}`, data.numeroExterior);
        this.setValor(`numInteriorRegistroPatronal_${relId}`, data.numeroInterior);
        this.setValor(`coloniaRegistroPatronal_${relId}`, data.colonia);
        this.setValor(`codigoPostalRegistroPatronal_${relId}`, data.codigoPostal);
        this.setValor(`estadoRegistroPatronal_${relId}`, data.estado);
        this.setValor(`ciudadRegistroPatronal_${relId}`, data.ciudad);
        this.setValor(`porcentajeRiesgoRegistroPatronal_${relId}`, data.porcentajeRiesgo);
    },

    // =============================================
    // REGISTROS PATRONALES
    // =============================================

    crearRegistroVacio() {
        return { id: this.contadorRegistros, idRegistroPatronal: 0 };
    },

    renderizarRegistrosPatronales() {
        const container = document.getElementById('registrosPatronalesList');
        if (!container) return;

        if (!this.registrosPatronales.length) {
            container.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay registros patronales agregados</td<\n<tr';
            return;
        }

        let html = '';
        this.registrosPatronales.forEach((reg, idx) => {
            const isPrincipal = idx === 0;
            html += `
                <tr data-registro-id="${reg.id}">
                    <td><input type="text" class="form-control form-control-sm" id="nombreRegistroPatronal_${reg.id}" placeholder="Nombre del registro"></td>
                    <td><input type="text" class="form-control form-control-sm" id="numeroRegistroPatronal_${reg.id}" maxlength="11" placeholder="11 posiciones"></td>
                    <td><input type="text" class="form-control form-control-sm" id="estadoRegistroPatronal_${reg.id}" placeholder="Estado"></td>
                    <td><input type="number" class="form-control form-control-sm" id="porcentajeRiesgoRegistroPatronal_${reg.id}" step="0.01" placeholder="0.00"></td>
                    <td class="text-center">
                        <div class="d-flex gap-2 justify-content-center">
                            <button type="button" class="btn-accion editar" onclick="RazonSocialController.editarRegistroPatronal(${reg.id})" title="Editar completo">
                                <i class="fas fa-edit"></i>
                            </button>
                            ${!isPrincipal ? `<button type="button" class="btn-accion eliminar" onclick="RazonSocialController.eliminarRegistroPatronal(${reg.id})" title="Eliminar">
                                <i class="fas fa-trash"></i>
                            </button>` : ''}
                        </div>
                    </td>
                </tr>
            `;
        });

        container.innerHTML = html;
    },

    agregarRegistroPatronal() {
        this.contadorRegistros++;
        this.registrosPatronales.push(this.crearRegistroVacio());
        this.renderizarRegistrosPatronales();
    },

    async editarRegistroPatronal(relId) {
        const registro = this.registrosPatronales.find(r => r.id === relId);
        if (!registro) return;

        // Abrir modal con los datos del registro
        const idRegistro = document.getElementById(`idRegistroPatronal_${relId}`)?.value || '0';
        const nombre = document.getElementById(`nombreRegistroPatronal_${relId}`)?.value || '';
        const numero = document.getElementById(`numeroRegistroPatronal_${relId}`)?.value || '';
        const calle = document.getElementById(`calleRegistroPatronal_${relId}`)?.value || '';
        const numExterior = document.getElementById(`numExteriorRegistroPatronal_${relId}`)?.value || '';
        const numInterior = document.getElementById(`numInteriorRegistroPatronal_${relId}`)?.value || '';
        const colonia = document.getElementById(`coloniaRegistroPatronal_${relId}`)?.value || '';
        const cp = document.getElementById(`codigoPostalRegistroPatronal_${relId}`)?.value || '';
        const estado = document.getElementById(`estadoRegistroPatronal_${relId}`)?.value || '';
        const ciudad = document.getElementById(`ciudadRegistroPatronal_${relId}`)?.value || '';
        const riesgo = document.getElementById(`porcentajeRiesgoRegistroPatronal_${relId}`)?.value || '';

        this.abrirModalRegistroPatronal({
            relId,
            idRegistro,
            nombre,
            numero,
            calle,
            numExterior,
            numInterior,
            colonia,
            cp,
            estado,
            ciudad,
            riesgo
        });
    },

    eliminarRegistroPatronal(relId) {
        if (this.registrosPatronales.length <= 1) {
            this.mostrarAlerta('warning', 'No se puede eliminar', 'Debe haber al menos un registro patronal');
            return;
        }

        Swal.fire({
            title: '¿Eliminar registro patronal?',
            text: 'Esta acción no se puede deshacer',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                const registro = this.registrosPatronales.find(r => r.id === relId);
                if (registro && registro.idRegistroPatronal && registro.idRegistroPatronal !== 0) {
                    // Si tiene ID en BD, dar de baja
                    await this.darDeBajaRegistroPatronal(registro.idRegistroPatronal);
                }
                this.registrosPatronales = this.registrosPatronales.filter(r => r.id !== relId);
                this.renderizarRegistrosPatronales();
                this.mostrarAlerta('success', 'Eliminado', 'Registro patronal eliminado');
            }
        });
    },

    async darDeBajaRegistroPatronal(id) {
        try {
            await fetch(this.endpoints.bajaRegistroPatronal, {
                method: 'PATCH',
                headers: this.getHeaders(),
                body: JSON.stringify({ idRegistroPatronal: id })
            });
        } catch (error) {
            console.error('Error dando de baja:', error);
        }
    },

    // =============================================
    // MODAL REGISTRO PATRONAL
    // =============================================

    abrirModalRegistroPatronal(datos = null) {
        let modal = document.getElementById('modalRegistroPatronal');
        if (!modal) {
            const template = document.getElementById('nuevoRegistroPatronalTemplate');
            if (template) {
                document.body.insertAdjacentHTML('beforeend', template.innerHTML);
                modal = document.getElementById('modalRegistroPatronal');
                this.configurarModalRegistroPatronal();
            }
        }

        if (!modal) return;

        // Limpiar y llenar datos
        this.limpiarModalRegistroPatronal();

        if (datos) {
            this.setValor('idRegistroPatronal', datos.idRegistro || '0');
            this.setValor('nombreRegistroPatronal', datos.nombre);
            this.setValor('numeroRegistroPatronal', datos.numero);
            this.setValor('calleRegistroPatronal', datos.calle);
            this.setValor('numExteriorRegistroPatronal', datos.numExterior);
            this.setValor('numInteriorRegistroPatronal', datos.numInterior);
            this.setValor('coloniaRegistroPatronal', datos.colonia);
            this.setValor('codigoPostalRegistroPatronal', datos.cp);
            this.setValor('estadoRegistroPatronal', datos.estado);
            this.setValor('ciudadRegistroPatronal', datos.ciudad);
            this.setValor('porcentajeRiesgoRegistroPatronal', datos.riesgo);

            // Guardar relación temporal
            modal.dataset.relId = datos.relId;
        } else {
            this.setValor('idRegistroPatronal', '0');
            modal.dataset.relId = '';
        }

        modal.style.display = 'flex';
    },

    configurarModalRegistroPatronal() {
        const modal = document.getElementById('modalRegistroPatronal');
        if (!modal) return;

        const closeBtn = document.getElementById('closeModalRegistroPatronal');
        const cancelBtn = document.getElementById('cancelarRegistroPatronal');
        const guardarBtn = document.getElementById('guardarRegistroPatronal');

        const cerrar = () => modal.style.display = 'none';

        if (closeBtn) closeBtn.onclick = cerrar;
        if (cancelBtn) cancelBtn.onclick = cerrar;
        if (guardarBtn) guardarBtn.onclick = () => this.guardarRegistroPatronalDesdeModal();

        modal.onclick = (e) => { if (e.target === modal) cerrar(); };
    },

    limpiarModalRegistroPatronal() {
        const ids = ['idRegistroPatronal', 'nombreRegistroPatronal', 'numeroRegistroPatronal',
            'calleRegistroPatronal', 'numExteriorRegistroPatronal', 'numInteriorRegistroPatronal',
            'coloniaRegistroPatronal', 'codigoPostalRegistroPatronal', 'estadoRegistroPatronal',
            'ciudadRegistroPatronal', 'porcentajeRiesgoRegistroPatronal'];

        ids.forEach(id => this.setValor(id, ''));
        this.setValor('idRegistroPatronal', '0');
    },

    guardarRegistroPatronalDesdeModal() {
        const modal = document.getElementById('modalRegistroPatronal');
        const relId = modal?.dataset.relId;

        if (!relId) {
            // Es un registro nuevo independiente? Por ahora solo soportamos dentro de razón social
            this.mostrarAlerta('error', 'Error', 'Contexto no válido');
            modal.style.display = 'none';
            return;
        }

        // Obtener datos del modal
        const datos = {
            idRegistroPatronal: this.obtenerValor('idRegistroPatronal'),
            nombre: this.obtenerValor('nombreRegistroPatronal'),
            numero: this.obtenerValor('numeroRegistroPatronal'),
            calle: this.obtenerValor('calleRegistroPatronal'),
            numExterior: this.obtenerValor('numExteriorRegistroPatronal'),
            numInterior: this.obtenerValor('numInteriorRegistroPatronal'),
            colonia: this.obtenerValor('coloniaRegistroPatronal'),
            cp: this.obtenerValor('codigoPostalRegistroPatronal'),
            estado: this.obtenerValor('estadoRegistroPatronal'),
            ciudad: this.obtenerValor('ciudadRegistroPatronal'),
            riesgo: this.obtenerValor('porcentajeRiesgoRegistroPatronal')
        };

        // Validar campos requeridos
        if (!datos.nombre || !datos.numero) {
            this.mostrarAlerta('warning', 'Campos requeridos', 'Nombre y número de registro son obligatorios');
            return;
        }

        if (datos.numero.length !== 11) {
            this.mostrarAlerta('warning', 'Formato inválido', 'El número de registro debe tener 11 posiciones');
            return;
        }

        // Actualizar los campos en la tabla
        this.setValor(`nombreRegistroPatronal_${relId}`, datos.nombre);
        this.setValor(`numeroRegistroPatronal_${relId}`, datos.numero);
        this.setValor(`calleRegistroPatronal_${relId}`, datos.calle);
        this.setValor(`numExteriorRegistroPatronal_${relId}`, datos.numExterior);
        this.setValor(`numInteriorRegistroPatronal_${relId}`, datos.numInterior);
        this.setValor(`coloniaRegistroPatronal_${relId}`, datos.colonia);
        this.setValor(`codigoPostalRegistroPatronal_${relId}`, datos.cp);
        this.setValor(`estadoRegistroPatronal_${relId}`, datos.estado);
        this.setValor(`ciudadRegistroPatronal_${relId}`, datos.ciudad);
        this.setValor(`porcentajeRiesgoRegistroPatronal_${relId}`, datos.riesgo);
        this.setValor(`idRegistroPatronal_${relId}`, datos.idRegistroPatronal || '0');

        // Actualizar en el array
        const registro = this.registrosPatronales.find(r => r.id == relId);
        if (registro) {
            registro.idRegistroPatronal = parseInt(datos.idRegistroPatronal) || 0;
        }

        modal.style.display = 'none';
        this.mostrarAlerta('success', 'Guardado', 'Registro patronal actualizado');
    },

    // =============================================
    // GUARDAR RAZÓN SOCIAL
    // =============================================

    async guardarRazonSocial() {
        if (!this.validarFormulario()) return;

        this.showLoading(true);

        try {
            const datos = this.obtenerDatosRazonSocial();
            const esNuevo = !this.modoEdicion || !this.idRazonSocialActual;

            let idRazonSocial = this.idRazonSocialActual;

            if (esNuevo) {
                // Crear razón social
                const response = await fetch(this.endpoints.razonSocial, {
                    method: 'POST',
                    headers: this.getHeaders(),
                    body: JSON.stringify(datos.razonSocial)
                });
                const result = await response.json();
                if (!result.success) throw new Error(result.message || 'Error al guardar');
                idRazonSocial = result.data?.idRazonSocial || result.id;
            } else {
                // Actualizar razón social
                const response = await fetch(this.endpoints.razonSocial, {
                    method: 'PATCH',
                    headers: this.getHeaders(),
                    body: JSON.stringify({ id: idRazonSocial, ...datos.razonSocial })
                });
                const result = await response.json();
                if (!result.success) throw new Error(result.message || 'Error al actualizar');
            }

            // Guardar registros patronales
            for (const reg of datos.registrosPatronales) {
                if (reg.idRegistroPatronal && reg.idRegistroPatronal !== 0) {
                    // Actualizar existente
                    await fetch(this.endpoints.registroPatronal, {
                        method: 'PATCH',
                        headers: this.getHeaders(),
                        body: JSON.stringify({ ...reg, idRazonSocial })
                    });
                } else {
                    // Crear nuevo
                    await fetch(this.endpoints.registroPatronal, {
                        method: 'POST',
                        headers: this.getHeaders(),
                        body: JSON.stringify({ ...reg, idRazonSocial })
                    });
                }
            }

            this.mostrarAlerta('success', 'Éxito', esNuevo ? 'Razón social guardada' : 'Razón social actualizada', 2000);

            setTimeout(() => {
                if (typeof window.volverATablaRazonSocial === 'function') {
                    window.volverATablaRazonSocial();
                }
            }, 2000);

        } catch (error) {
            this.mostrarError('Error: ' + error.message);
        } finally {
            this.showLoading(false);
        }
    },

    obtenerDatosRazonSocial() {
        const getValor = (id) => document.getElementById(id)?.value || '';

        const razonSocial = {
            nombre: getValor('nombreRazonSocial'),
            rfc: getValor('rfcRazonSocial'),
            calle: getValor('calleRazonSocial'),
            numeroExterior: getValor('numeroExteriorRazonSocial'),
            numeroInterior: getValor('numeroInteriorRazonSocial'),
            colonia: getValor('coloniaRazonSocial'),
            codigoPostal: getValor('codigoPostalRazonSocial'),
            estado: getValor('estadoRazonSocial'),
            ciudad: getValor('ciudadRazonSocial'),
            representanteLegal: getValor('representanteLegalRazonSocial')
        };

        const registrosPatronales = this.registrosPatronales.map(reg => ({
            idRegistroPatronal: parseInt(this.obtenerValor(`idRegistroPatronal_${reg.id}`)) || 0,
            nombre: this.obtenerValor(`nombreRegistroPatronal_${reg.id}`),
            registroPatronal: this.obtenerValor(`numeroRegistroPatronal_${reg.id}`),
            calle: this.obtenerValor(`calleRegistroPatronal_${reg.id}`),
            numeroExterior: this.obtenerValor(`numExteriorRegistroPatronal_${reg.id}`),
            numeroInterior: this.obtenerValor(`numInteriorRegistroPatronal_${reg.id}`),
            colonia: this.obtenerValor(`coloniaRegistroPatronal_${reg.id}`),
            codigoPostal: this.obtenerValor(`codigoPostalRegistroPatronal_${reg.id}`),
            estado: this.obtenerValor(`estadoRegistroPatronal_${reg.id}`),
            ciudad: this.obtenerValor(`ciudadRegistroPatronal_${reg.id}`),
            porcentajeRiesgo: parseFloat(this.obtenerValor(`porcentajeRiesgoRegistroPatronal_${reg.id}`)) || 0
        }));

        return { razonSocial, registrosPatronales };
    },

    validarFormulario() {
        const nombre = document.getElementById('nombreRazonSocial')?.value.trim();
        const rfc = document.getElementById('rfcRazonSocial')?.value.trim();
        const representante = document.getElementById('representanteLegalRazonSocial')?.value.trim();

        if (!nombre) {
            this.mostrarAlerta('warning', 'Campo requerido', 'El nombre de la razón social es obligatorio');
            return false;
        }

        if (!rfc) {
            this.mostrarAlerta('warning', 'Campo requerido', 'El RFC es obligatorio');
            return false;
        }

        if (!representante) {
            this.mostrarAlerta('warning', 'Campo requerido', 'El representante legal es obligatorio');
            return false;
        }

        // Validar registros patronales
        for (const reg of this.registrosPatronales) {
            const nombreReg = this.obtenerValor(`nombreRegistroPatronal_${reg.id}`);
            const numeroReg = this.obtenerValor(`numeroRegistroPatronal_${reg.id}`);

            if (!nombreReg) {
                this.mostrarAlerta('warning', 'Campo requerido', 'El nombre del registro patronal es obligatorio');
                return false;
            }

            if (!numeroReg) {
                this.mostrarAlerta('warning', 'Campo requerido', 'El número de registro patronal es obligatorio');
                return false;
            }

            if (numeroReg.length !== 11) {
                this.mostrarAlerta('warning', 'Formato inválido', 'El número de registro patronal debe tener 11 posiciones');
                return false;
            }
        }

        return true;
    },

    // =============================================
    // NAVEGACIÓN
    // =============================================

    cancelar() {
        Swal.fire({
            title: '¿Cancelar?',
            text: 'Los cambios no guardados se perderán',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'No'
        }).then(result => {
            if (result.isConfirmed && typeof window.volverATablaRazonSocial === 'function') {
                window.volverATablaRazonSocial();
            }
        });
    },

    limpiarFormulario() {
        const ids = ['idRazonSocial', 'nombreRazonSocial', 'rfcRazonSocial', 'calleRazonSocial',
            'numeroExteriorRazonSocial', 'numeroInteriorRazonSocial', 'coloniaRazonSocial',
            'codigoPostalRazonSocial', 'estadoRazonSocial', 'ciudadRazonSocial', 'representanteLegalRazonSocial'];

        ids.forEach(id => this.setValor(id, ''));

        this.registrosPatronales = [];
        this.contadorRegistros = 1;
        this.agregarRegistroPatronal();

        this.mostrarAlerta('success', 'Formulario limpio', 'Todos los campos han sido reiniciados', 1500);
    },

    configurarEventos() {
        const btnGuardar = document.getElementById('btnGuardarRazonSocial');
        if (btnGuardar) btnGuardar.onclick = () => this.guardarRazonSocial();

        const btnCancelar = document.getElementById('cancelarRazonSocial');
        if (btnCancelar) btnCancelar.onclick = () => this.cancelar();

        const btnLimpiar = document.getElementById('limpiarFormularioRazonSocial');
        if (btnLimpiar) btnLimpiar.onclick = () => this.limpiarFormulario();

        const btnAgregarRegistro = document.getElementById('btnAgregarRegistroPatronal');
        if (btnAgregarRegistro) btnAgregarRegistro.onclick = () => this.agregarRegistroPatronal();

        const btnVolver = document.getElementById('backToRazonSocialFromTemplate');
        if (btnVolver) btnVolver.onclick = (e) => {
            e.preventDefault();
            this.cancelar();
        };
    },

    // =============================================
    // FUNCIONES AUXILIARES
    // =============================================

    setValor(id, valor) {
        const el = document.getElementById(id);
        if (el && valor !== undefined && valor !== null && valor !== 'null') {
            el.value = valor;
        }
    },

    obtenerValor(id) {
        return document.getElementById(id)?.value?.trim() || '';
    },

    actualizarTitulos(titulo, subtitulo) {
        const tituloEl = document.getElementById('tituloPagina');
        const subtituloEl = document.getElementById('subtituloPagina');
        if (tituloEl) tituloEl.textContent = titulo;
        if (subtituloEl) subtituloEl.innerHTML = `<i class="fas fa-building"></i> ${subtitulo}`;
    },

    getHeaders() {
        return {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
        };
    },

    showLoading(show) {
        const loading = document.getElementById('razonSocialLoading');
        if (loading) loading.style.display = show ? 'flex' : 'none';
    },

    mostrarAlerta(icon, title, text, timer = 3000) {
        Swal.fire({ icon, title, text, timer, showConfirmButton: false });
    },

    mostrarError(mensaje) {
        Swal.fire({ icon: 'error', title: 'Error', text: mensaje });
    }
};

// =============================================
// TABLA PRINCIPAL DE RAZONES SOCIALES
// =============================================

let tablaRazonSocial = null;

function inicializarDataTableRazonSocial() {
    const tabla = document.getElementById('tablaRazonSocial');
    if (!tabla || typeof $ === 'undefined') return;

    if (tablaRazonSocial) {
        try {
            tablaRazonSocial.destroy(true);
            tablaRazonSocial = null;
        } catch (e) {}
    }

    setTimeout(() => {
        tablaRazonSocial = $(tabla).DataTable({
            language: { url: '/js/datatables/es-ES.json' },
            processing: false,
            serverSide: false,
            ajax: {
                url: '/api/catalogos/RAZONSOCIAL',
                type: 'GET',
                dataSrc: (json) => json.success ? json.data : []
            },
            columns: [
                { data: 'nombre', title: 'RAZÓN SOCIAL' },
                { data: 'clave', title: 'RFC' },
                { data: 'nombre', title: 'REPRESENTANTE LEGAL' },
                {
                    data: 'nombre',
                    title: 'REGISTROS PATRONALES',
                    render: (data) => data ? data.length : 0
                },
                {
                    data: null,
                    title: 'ACCIONES',
                    orderable: false,
                    render: (row) => `
                        <div class="d-flex gap-2 justify-content-center">
                            <button class="btn-accion editar" onclick="editarRazonSocial(${row.idRazonSocial || row.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-accion eliminar" onclick="eliminarRazonSocial(${row.idRazonSocial || row.id}, '${row.nombre}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `
                }
            ],
            pageLength: 10,
            responsive: false,
            scrollX: true
        });
    }, 100);
}

window.editarRazonSocial = (id) => {
    const configGrid = document.getElementById('organizacion-cards');
    const configContent = document.getElementById('organizacionContent');
    const configDetail = document.getElementById('organizacionDetailContent');
    const template = document.getElementById('nuevoRazonSocialTemplate');

    if (configGrid && configContent && configDetail && template) {
        configGrid.style.display = 'none';
        configContent.style.display = 'block';
        configDetail.innerHTML = template.innerHTML;
        setTimeout(() => initRazonSocial(id), 100);
    }
};

window.eliminarRazonSocial = (id, nombre) => {
    Swal.fire({
        title: '¿Eliminar razón social?',
        text: `¿Está seguro de eliminar "${nombre}"?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                const response = await fetch('/api/catalogos/editables/baja/RAZONSOCIAL', {
                    method: 'PATCH',
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ id: parseInt(id) })
                });
                const data = await response.json();
                if (data.success) {
                    Swal.fire('Eliminado', 'Razón social eliminada', 'success');
                    if (tablaRazonSocial) tablaRazonSocial.ajax.reload();
                } else {
                    Swal.fire('Error', data.message || 'No se pudo eliminar', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Error de conexión', 'error');
            }
        }
    });
};

window.volverATablaRazonSocial = () => {
    const configGrid = document.getElementById('organizacion-cards');
    const configContent = document.getElementById('organizacionContent');
    const configDetail = document.getElementById('organizacionDetailContent');
    const template = document.getElementById('razonSocialTemplate');

    if (configGrid && configContent && configDetail && template) {
        configDetail.innerHTML = template.innerHTML;
        configContent.style.display = 'block';
        configGrid.style.display = 'grid';
        inicializarDataTableRazonSocial();
    }
};

window.initRazonSocialModule = () => {
    inicializarDataTableRazonSocial();

    const btnNuevo = document.getElementById('btnNuevoRazonSocial');
    if (btnNuevo) {
        btnNuevo.onclick = (e) => {
            e.preventDefault();
            const configGrid = document.getElementById('organizacion-cards');
            const configContent = document.getElementById('organizacionContent');
            const configDetail = document.getElementById('organizacionDetailContent');
            const template = document.getElementById('nuevoRazonSocialTemplate');

            if (configGrid && configContent && configDetail && template) {
                configGrid.style.display = 'none';
                configContent.style.display = 'block';
                configDetail.innerHTML = template.innerHTML;
                setTimeout(() => initRazonSocial(), 100);
            }
        };
    }
};

// =============================================
// EXPOSICIÓN DE FUNCIONES GLOBALES
// =============================================

window.RazonSocialController = RazonSocialController;
window.initRazonSocial = (id = null) => RazonSocialController.init(id);
window.agregarRegistroPatronal = () => RazonSocialController.agregarRegistroPatronal();
window.editarRegistroPatronal = (id) => RazonSocialController.editarRegistroPatronal(id);
window.eliminarRegistroPatronal = (id) => RazonSocialController.eliminarRegistroPatronal(id);