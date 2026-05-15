<div class="form-container">
    <div class="form-card">
        <div class="card-header-global">
            <div style="display: flex; align-items: center; justify-content: space-between;">
                <div class="card-header-content">
                    <div class="card-header-icon" style="width: 50px; height: 50px;">
                        <i class="fas fa-bell" style="font-size: 24px; color: #096893;"></i>
                    </div>
                    <div class="card-header-text">
                        <h2>Centro de Notificaciones</h2>
                        <p>Mantente al día con tus actividades</p>
                    </div>
                </div>
                <div>
                    <button class="btn btn-sm" style="background: white; color: #096893; border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer;" onclick="marcarTodasComoLeidas()">
                        <i class="fas fa-check-double"></i> Marcar todas como leídas
                    </button>
                </div>
            </div>
        </div>

        <div class="card-body">
            {{-- Filtros de notificaciones --}}
            <div style="display: flex; gap: 1rem; margin-bottom: 2rem; border-bottom: 2px solid #e9ecef; padding-bottom: 1rem;">
                <button class="btn btn-accent active " data-filter="all" onclick="filtrarNotificaciones('all')">
                    Todas <span class="badge bg-success">{{ $totalNotificaciones ?? 0 }}</span>
                </button>
                <button class="btn btn-accent" data-filter="unread" onclick="filtrarNotificaciones('unread')">
                    No leídas <span class="badge bg-warning">{{ $noLeidas ?? 0 }}</span>
                </button>
                <button class="btn btn-accent" data-filter="read" onclick="filtrarNotificaciones('read')">
                    Leídas <span class="badge bg-info">{{ $leidas ?? 0 }}</span>
                </button>
            </div>

            {{-- Lista de notificaciones --}}
            <div class="notifications-list" id="notificationsList">
                @forelse($notificaciones ?? [] as $notificacion)
                <div class="notification-item {{ $notificacion->leida ? '' : 'unread' }}" data-id="{{ $notificacion->id }}" data-estado="{{ $notificacion->leida ? 'read' : 'unread' }}">
                    <div style="display: flex; gap: 1rem; align-items: start;">
                        {{-- Icono según tipo --}}
                        <div style="width: 40px; height: 40px; border-radius: 50%; background: {{ $notificacion->color ?? '#e9ecef' }}; display: flex; align-items: center; justify-content: center;">
                            <i class="fas {{ $notificacion->icono ?? 'fa-bell' }}" style="color: white;"></i>
                        </div>

                        {{-- Contenido --}}
                        <div style="flex: 1;">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <h4 style="margin: 0; font-size: 1rem; font-weight: 600;">
                                    {{ $notificacion->titulo }}
                                    @if(!$notificacion->leida)
                                    <span style="background: #096893; color: white; font-size: 0.7rem; padding: 0.2rem 0.5rem; border-radius: 10px; margin-left: 0.5rem;">NUEVA</span>
                                    @endif
                                </h4>
                                <small style="color: #6c757d;">{{ $notificacion->fecha }}</small>
                            </div>
                            <p style="margin: 0.5rem 0 0; color: #4a5568;">
                                {{ $notificacion->mensaje }}
                            </p>

                            {{-- Acciones --}}
                            <div style="margin-top: 1rem; display: flex; gap: 1rem;">
                                @if(!$notificacion->leida)
                                <button class="btn-link" onclick="marcarComoLeida({{ $notificacion->id }})">
                                    <i class="fas fa-check"></i> Marcar como leída
                                </button>
                                @endif
                                @if($notificacion->accion_url)
                                <a href="{{ $notificacion->accion_url }}" class="btn-link">
                                    <i class="fas fa-external-link-alt"></i> Ver detalles
                                </a>
                                @endif
                            </div>
                        </div>
                    </div>
                </div>
                @empty
                <div style="text-align: center; padding: 3rem;">
                    <i class="fas fa-bell-slash" style="font-size: 48px; color: #dee2e6;"></i>
                    <h3 style="color: #6c757d; margin-top: 1rem;">No hay notificaciones</h3>
                    <p style="color: #adb5bd;">Cuando recibas notificaciones, aparecerán aquí</p>
                </div>
                @endforelse
            </div>

            {{-- Paginación --}}
            @if(isset($notificaciones) && method_exists($notificaciones, 'links'))
            <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #dee2e6;">
                {{ $notificaciones->links() }}
            </div>
            @endif
        </div>
    </div>
</div>