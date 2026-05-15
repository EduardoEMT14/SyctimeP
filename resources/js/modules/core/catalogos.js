class CatalogosManager {
    constructor() {
        this.cache = new Map();
        this.cargando = new Map();
        this.cacheExpiration = 5 * 60 * 1000;
        this.catalogos = new Map();
        this.inicializado = false;
    }

    async init() {
        if (this.inicializado) return;

        try {
            // Paso 1: Preguntar qué catálogos existen
            const response = await fetch('/api/catalogos', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            const result = await response.json();

            if (result.success && result.data) {
                const todosLosCatalogos = [
                    ...(result.data.fijos || []),
                    ...(result.data.editables || [])
                ];

                console.log('Catálogos disponibles:', todosLosCatalogos);

                for (const nombre of todosLosCatalogos) {
                    await this.cargarCatalogo(nombre);
                }

                const endpointsExtra = ['/api/puestos', '/api/turnos', '/api/vacaciones', '/api/agrupaciones'];

                for (const endpoint of endpointsExtra) {
                    await this.cargarDesdeEndpoint(endpoint);
                }

                this.inicializado = true;
            }
        } catch (error) {
            console.error('CatalogosManager init error:', error);
        }
    }

    async cargarCatalogo(nombre) {
        try {
            const url = `/api/catalogos/${nombre}`;
            const response = await fetch(url, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            if (response.ok) {
                const result = await response.json();
                if (result.success && result.data) {
                    const datos = this.normalizarDatos(result.data);
                    this.catalogos.set(nombre, datos);
                    this.cache.set(nombre, { datos, timestamp: Date.now() });
                }
            }
        } catch (error) {
            console.warn(`No se pudo cargar ${nombre}:`, error);
        }
    }

    async cargarDesdeEndpoint(endpoint) {
        try {
            const response = await fetch(endpoint, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            if (response.ok) {
                const result = await response.json();
                let datos = [];
                let nombre = '';

                if (endpoint.includes('puestos')) {
                    nombre = 'PUESTO';
                    datos = (result.data || result).map(item => ({
                        id: item.idPuesto || item.id,
                        nombre: item.nombre
                    }));
                } else if (endpoint.includes('turnos')) {
                    nombre = 'TURNO';
                    datos = (result.data || result).map(item => ({
                        id: item.idTurno || item.id,
                        nombre: item.nombre
                    }));
                } else if (endpoint.includes('vacaciones')) {
                    nombre = 'VACACIONES';
                    datos = (result.data || result).map(item => ({
                        id: item.IdVacaciones || item.id,
                        nombre: item.descripcion || item.clave || item.nombre
                    }));
                } else if (endpoint.includes('agrupaciones')) {
                    nombre = 'GRUPOPERSONAS';
                    // Las agrupaciones vienen como array de objetos con { idAgrupNombre, nombre, lista }
                    const listaItems = [];
                    (result.data || result).forEach(agrup => {
                        if (agrup.lista && Array.isArray(agrup.lista)) {
                            agrup.lista.forEach(item => {
                                listaItems.push({
                                    id: item.idAgrup || item.id,
                                    nombre: item.nombre,
                                    clave: item.clave,
                                    catalogo: agrup.nombre
                                });
                            });
                        }
                    });
                    datos = listaItems;
                }

                if (nombre && datos.length) {
                    this.catalogos.set(nombre, datos);
                    this.cache.set(nombre, { datos, timestamp: Date.now() });
                }
            }
        } catch (error) {
            console.warn(`No se pudo cargar ${endpoint}:`, error);
        }
    }

    normalizarDatos(data) {
        let items = data;
        if (!Array.isArray(items)) {
            items = Object.values(items);
        }
        return items.map(item => ({
            id: item.id || item.Id || item.ID,
            nombre: item.nombre || item.Nombre || item.descripcion || item.clave,
            original: item
        }));
    }

    async obtenerCatalogo(nombre) {
        if (!this.inicializado) await this.init();

        const nombreUpper = nombre.toUpperCase();

        if (this.cache.has(nombreUpper)) {
            const cacheEntry = this.cache.get(nombreUpper);
            if (Date.now() - cacheEntry.timestamp < this.cacheExpiration) {
                return cacheEntry.datos;
            }
        }

        if (this.catalogos.has(nombreUpper)) {
            const datos = this.catalogos.get(nombreUpper);
            this.cache.set(nombreUpper, { datos, timestamp: Date.now() });
            return datos;
        }

        return [];
    }

    async buscarPorNombre(nombreCatalogo, nombreItem, exacto = true) {
        if (!nombreItem) return null;

        const items = await this.obtenerCatalogo(nombreCatalogo);
        const busqueda = nombreItem.trim().toLowerCase();

        if (exacto) {
            return items.find(item => item.nombre?.toLowerCase() === busqueda) || null;
        }

        return items.filter(item => item.nombre?.toLowerCase().includes(busqueda));
    }

    async obtenerIdPorNombre(nombreCatalogo, nombreItem) {
        const item = await this.buscarPorNombre(nombreCatalogo, nombreItem, true);
        return item ? item.id : null;
    }

    async validarExistencia(nombreCatalogo, nombreItem) {
        const item = await this.buscarPorNombre(nombreCatalogo, nombreItem, true);
        return item !== null;
    }

    getCatalogosDisponibles() {
        return Array.from(this.catalogos.keys());
    }
}

window.CatalogosManager = new CatalogosManager();