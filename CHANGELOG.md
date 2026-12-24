# Changelog

Cambios de la landing de PídeloEnChinga. El formato sigue
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). El proyecto no usa etiquetas de
versión, así que las entradas se agrupan por fecha.

## [Sin publicar]

### Añadido

- Fondos animados por sección: productos en 3D flotando, ciudad en movimiento, mapa con la ruta de
  reparto, red de puntos y estelas de velocidad. Las escenas 3D siguen al puntero y entran con el
  scroll.
- El resplandor y las brasas del hero son verdes en lugar de naranjas.
- Las tarjetas ilustradas de «Cómo funciona» quedan ocultas para dejar ver el mapa.

### Cambiado

- Los títulos de sección son más grandes y usan la misma fuente en todos los tamaños.
- Todas las secciones comparten ancho y márgenes, con un espaciado interno más compacto.
- El hero cabe en pantallas de teléfono; en pantallas bajas oculta detalles de la tarjeta.
- El pie de página ya no queda tapado por el zorro en el cierre.
- El mapa de «Cómo funciona» es más tenue y los títulos se leen mejor sobre los fondos.
- Al navegar por el menú ya no se dibuja un contorno alrededor de la sección.
- Un segundo gesto de scroll ya cambia de pantalla aunque siga llegando la inercia del anterior.
- En escritorio, el hero deja más margen lateral y muestra más grandes el teléfono y los productos.
- El contenido de la tarjeta del teléfono está centrado y con más espacio.
- La barra superior es más grande, está más separada del borde y no tiene fondo; el fondo del hero
  llega hasta arriba.
- Las tarjetas de categorías y sus imágenes son más grandes, y el fondo 3D de esa sección se ve
  desenfocado.
- El banner del README usa la marca actual: zorro, logotipo y paleta de la landing.
- El pie de página muestra «Términos y condiciones» y «Aviso de privacidad», cada uno en un diálogo
  con el texto legal completo (versión 1.0.0), en lugar de los enlaces a secciones.
- Los mapas y la ruta de ejemplo están en Tlalmanalco.
- Las barras de desplazamiento no se muestran.
- La página ya no falla en navegadores sin WebGL 2: el mapa de fondo simplemente no se muestra.
- El mapa de fondo ya no muestra el recuadro de atribución.

### Rendimiento

- La escena WebGPU (`three`) se descarga cuando la página ya cargó y el navegador está libre.
- Video, escena WebGPU, demo de pedido y mapa se pausan cuando otra sección los tapa.
- `/landing/*`, `/brand/*` y `/cp/*` se guardan un día en caché, con revalidación en segundo plano.

### Corregido

- La rueda del ratón ya no cambia de pantalla detrás del menú o de un formulario abierto.
- Al llevar el foco de teclado a una sección tapada, la página vuelve a mostrarla.
- Cambiar el ancla en la barra de direcciones o con atrás/adelante llega a la sección correcta.
- Shift o Alt con clic en un enlace interno conserva el comportamiento del navegador.
- El envío de un formulario se cancela a los 15 s y muestra las opciones de correo y WhatsApp.
- El autocompletado ya no pone el segundo nombre en «Apellido materno».
- Editar un dígito a la mitad del teléfono ya no manda el cursor al final.
- El Worker rechaza por `content-length` un cuerpo demasiado grande antes de leerlo.

## 2026-12-24

### Añadido

- Solicitud de repartidor con dirección autollenada por código postal y avisos con Sileo.

### Corregido

- Barra superior compacta, escala más contenida y pie dentro de la última pantalla.

## 2026-12-23

### Añadido

- Secciones apiladas a pantalla completa, demo de pedido, formularios de contacto y pie nuevo.
- Encabezado que se pliega en una isla y mapa del recorrido.
- Identidad nueva tomada del sistema de diseño de Figma, con modo claro y oscuro.

## 2026-12-16

### Cambiado

- Mejoras de interfaz y de animaciones.

## 2026-12-15

### Añadido

- Primera publicación de la landing como export estático en Cloudflare.
- Versiones en español e inglés, pruebas web y despliegue desde `release`.

### Corregido

- Diseño responsive.
