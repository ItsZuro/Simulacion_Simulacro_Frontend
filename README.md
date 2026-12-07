# CEBE Safety — Portal de entrenamiento

React + TypeScript + Vite + Mantine + TanStack Query. Portal público y áreas de participante y administrador. Consume FastAPI de Render con JWT de usuario; no contiene claves de operador, de OpenAI ni de firma.

## Ejecutar localmente (Node 24)
1. npm install (actualiza package-lock.json; incluir el lockfile actualizado en el commit).
2. npm test
3. npm run build
4. npm run dev
5. Abrir la URL de Vite. Iniciar sesión con una cuenta existente del backend.

El proxy de Vite dirige /api/v1 al backend de Render. Los tokens se mantienen solo en memoria, se eliminan al expirar o al cerrar sesión, y recargar la página requiere volver a iniciar sesión. Los roles se validan en el servidor. El registro público solo funciona cuando el backend tiene AUTH_PUBLIC_REGISTRATION=true. Mantenerlo desactivado para la demo cerrada. Los datos de entrenamientos previos a la autenticación se ven en el área administrativa, no se asignan automáticamente a cuentas.

## Rutas
- / : sitio público, modalidades y características.
- /downloads : descargas PC y VR.
- /login y /register : acceso y registro.
- /profile : panel personal; /profile/sessions y /profile/evaluations.
- /admin/dashboard, /admin/participants, /admin/sessions, /admin/evaluations : administración.

El historial y participantes usan paginación de 100; los filtros y métricas se refieren a la página cargada. Las evaluaciones se consultan sin generar solicitudes nuevas a OpenAI. Los eventos muestran hasta 500 registros por sesión. La imagen del entorno es una ilustración conceptual y no una captura de Unity.

## Vercel
Importar el repositorio con preset Vite, Node 24, comando de build npm run build y salida dist. vercel.json configura el proxy al backend y el fallback de las rutas SPA. No se necesita incluir secretos en Vercel. Verificar que el proxy conserva Authorization y no almacena respuestas privadas, y que el login, navegación directa a rutas y logout funcionan en producción. Si se cambia a acceso directo al backend, configurar CORS explícito para el dominio web.

## Descargas
VITE_PC_DOWNLOAD_URL y VITE_VR_DOWNLOAD_URL son URLs HTTPS públicas opcionales. Pueden configurarse en Vercel y requieren un nuevo build. Sin URL válida, los botones quedan deshabilitados. Publicar únicamente instaladores verificados, sin claves compartidas dentro de Unity. Falta implementar el launcher y adaptar Unity a los tokens de cuenta, validar PC/VR y publicar los instaladores. No distribuir la build de demo que usa una clave privada compartida.

## Antes de abrir el registro público
Revisar privacidad, recuperación de cuentas y protecciones contra abuso del backend. Las evaluaciones son educativas, no certificaciones profesionales.
