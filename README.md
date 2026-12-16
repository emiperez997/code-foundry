<p align="center">
  <img 
    src="./docs/cover.png"
    alt="CodeFoundry - Learn by building real projects"
    height="auto"
    width="100%" 
    />
</p>

CodeFoundry es una plataforma educativa orientada a desarrolladores que buscan aprender
programación y desarrollo de sistemas a través de proyectos reales.

El foco del producto es:

- Aprender a levantar requerimientos
- Tomar decisiones técnicas informadas
- Diseñar soluciones reales
- Implementar, refactorizar y mejorar sistemas
- Usar IA como acompañante técnico (mentor) y no como reemplazo

### Filosofía

- Menos teoría aislada, más práctica contextual
- No existe una única solución correcta
- La experiencia simula trabajo real en equipos de desarrollo

### Público objetivo

- Estudiantes de programación
- Developers junior / semi-senior
- Personas que quieren practicar escenarios reales

<br />

# Estado del MVP

> El alcance vigente está en [docs/mvp-scope.md](docs/mvp-scope.md) y el avance en [docs/roadmap.md](docs/roadmap.md).
> Para instalar y ejecutar el proyecto, seguí [la guía de entorno local](docs/local-setup.md).

El MVP es una **beta cerrada** con un único curso piloto, _Sistema de autenticación
para una aplicación real_ (`real-world-auth`): siete lecciones escritas en español,
tres entregas obligatorias sobre un repositorio propio del alumno y corrección manual.

### Qué incluye

- **Cuentas y acceso:** registro, login, sesión persistente y límites de intentos.
- **Cursos:** catálogo, detalle, inscripción y lecciones en Markdown con recursos externos.
- **Progreso:** lectura completada por módulo, separada de la aprobación del curso.
- **Evaluación:** entregas versionadas por commit, revisión por criterios, devoluciones, reenvíos e historial.
- **Roles:** alumno, profesor corrector y administrador (invitaciones, roles, asignación de cursos).
- **Certificados:** emisión al aprobar las tres entregas, descarga en PDF y verificación pública en `/verify/[code]`.

### Calidad

`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:db` (requiere PostgreSQL),
`pnpm build` y `pnpm test:e2e`. La CI ejecuta typecheck, pruebas, build y E2E en cada PR.

### Límites del MVP

- Un solo curso publicado; los otros cuatro permanecen sin publicar y sin traducir.
- El contenido se gestiona desde el repositorio; no hay editor de cursos.
- Sin avisos por correo: las invitaciones se comparten manualmente y las devoluciones se consultan en la aplicación.
- Sin videos propios ni nota numérica.
- La revocación de certificados es por script (`pnpm certificate:revoke`), sin interfaz.
- El límite de consultas de `/verify` depende de un proxy que sobrescriba `x-forwarded-for`.

### Pendiente antes de abrir la beta

- Desplegar un entorno de pruebas y ejecutar el [checklist de release](docs/release-checklist.md).
- Revisar la interfaz en navegador y móvil y validar el contenido de las lecciones con una persona.
- Probar el repositorio base `starter/` de punta a punta.

### Después del MVP

- Avisos por correo, gestión de contenido desde la aplicación y revocación de certificados desde el panel de administración.
- Traducir y publicar los demás cursos.

<br />

# Roadmap sugerido (muy práctico)

### Fase 1 – Base técnica

- Setup Next.js
- Auth
- DB
- Seed de cursos

### Fase 2 – Producto

- UI base con 1 Design System
- Flujo completo
- Estados

### Fase 3 – IA intensiva

- Refactor con IA
- Review automático
- Copy UX

### Fase 4 – Comparativa

- Reimplementar UI con otro Design System
- Documentar diferencias
