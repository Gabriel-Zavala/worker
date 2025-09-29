const CACHE_NAME = 'mi-sitio-cache-v1'; // Nombre y versión de la caché
const urlsToCache = [
    '/',           // La página principal
    '/index.html', // El archivo HTML explícito
    // Se eliminan '/styles.css' y '/script.js' porque no existen en el proyecto
];

// ----------------------------------------------------
// EVENTO: INSTALL (Instalación)
// ----------------------------------------------------
self.addEventListener('install', event => {
    console.log('[Service Worker] Instalando...');
    // Si la promesa aquí falla (por ejemplo, por URL incorrecta), el SW no se instala.
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('[Service Worker] Pre-caching de recursos');
                // Ahora solo guarda los dos archivos que sabemos que existen.
                return cache.addAll(urlsToCache);
            })
            .catch(err => {
                // ESTE BLOQUE ES VITAL: Si ves este error, la instalación falló.
                console.error('[Service Worker] Fallo en pre-caching. Revisa las rutas de urlsToCache:', err);
            })
    );
});

// ----------------------------------------------------
// EVENTO: FETCH (Peticiones de red) - Sin Cambios
// ----------------------------------------------------
self.addEventListener('fetch', event => {
    // ... (El código de fetch es correcto para Cache First)
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    console.log('[Service Worker] Sirviendo desde caché:', event.request.url);
                    return response;
                }
                console.log('[Service Worker] Petición de red:', event.request.url);
                return fetch(event.request);
            })
            .catch(error => {
                console.log('[Service Worker] Falló el fetch y la caché', error);
            })
    );
});

// ----------------------------------------------------
// EVENTO: ACTIVATE (Activación) - Sin Cambios
// ----------------------------------------------------
self.addEventListener('activate', event => {
    console.log('[Service Worker] Activando y limpiando cachés antiguas');
    const cacheWhitelist = [CACHE_NAME];

    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log('[Service Worker] Eliminando caché vieja:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    
    return self.clients.claim();
});