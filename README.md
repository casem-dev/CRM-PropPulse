
# PropPulse | CRM Inmobiliario

Prototipo de CRM inmobiliario desarrollado como proyecto personal durante mi formación en Desarrollo de Aplicaciones Web (DAW).

## Descripción

PropPulse centraliza la gestión de inmuebles, demandas y actividad comercial mediante una aplicación web orientada al sector inmobiliario.

## Demo online

[Acceder a PropPulse](https://proppulse-crm.netlify.app/)

## Funcionalidades actuales

- Panel de gestión inmobiliaria.
- Gestión de inmuebles y demandas.
- Coincidencias automáticas mediante reglas de negocio.
- Agenda y gestión de actividad comercial.
- Módulo experimental de grupos y bolsa inmobiliaria.
- Formularios y validación de datos.
- Persistencia local mediante localStorage.
- Interfaz responsive.

## Tecnologías

| Tecnología | Aplicación |
|---|---|
| HTML5 | Estructura de la interfaz |
| CSS3 | Diseño y adaptación responsive |
| JavaScript | Lógica de negocio e interactividad |
| localStorage | Persistencia local de datos |
| Git y GitHub | Control de versiones |
| Netlify | Despliegue web |

## Arquitectura

Aplicación frontend sin frameworks ni dependencias externas de ejecución. La lógica de negocio y la persistencia se ejecutan en el navegador.

- `index.html`: página de presentación.
- `app.html`: interfaz del CRM.
- `styles.css`: estilos de la presentación.
- `app.css`: estilos de la aplicación.
- `landing.js`: interactividad de la presentación.
- `app.js`: lógica de la aplicación.
- `img/`: recursos gráficos.

## Ejecución en local

1. Clonar o descargar el repositorio.
2. Abrir la carpeta en Visual Studio Code.
3. Ejecutar `index.html` mediante Live Server.
4. Acceder a la aplicación.

## Estado y limitaciones

Versión beta experimental.

Actualmente no incorpora backend, autenticación real ni base de datos relacional. Las coincidencias automáticas se basan en reglas de negocio, no en modelos de inteligencia artificial.

La aplicación está destinada a demostración y validación del concepto, no a gestionar datos reales de clientes. La demo publicada puede no reflejar los últimos cambios del repositorio.

## Hoja de ruta

- [x] Diseño de identidad visual.
- [x] Desarrollo de la interfaz CRM.
- [x] Persistencia local.
- [x] Sistema de coincidencias automáticas.
- [x] Módulo experimental de grupos.
- [x] Publicación de la demo.
- [ ] Arquitectura modular.
- [ ] Backend y API REST.
- [ ] Base de datos relacional.
- [ ] Autenticación y gestión de usuarios.
- [ ] Pruebas automatizadas y seguridad.
- [ ] Integración de IA y automatización.

## Autor

**Casem Anwar**

Estudiante de Desarrollo de Aplicaciones Web (DAW).

[LinkedIn](https://www.linkedin.com/in/casem-dev)
