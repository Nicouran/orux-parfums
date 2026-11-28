# ORUX Parfums — Tienda web

Sitio estático (HTML + JS, sin servidor ni base de datos). Se publica gratis en Vercel.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html` | La página: diseño, textos, secciones |
| `app.js` | Lógica: filtros, buscador, ficha y botón LO QUIERO. **Arriba está el número de WhatsApp** |
| `productos.js` | El catálogo: 142 referencias con casa, notas, ocasiones, precios y decants |
| `img/` | Una foto por perfume (fondo marfil, 800×1000 px) |
| `favicon.svg`, `og.png` | Ícono de la pestaña e imagen al compartir el link |

## Publicar en Vercel (igual que Nexia)

1. Entra a vercel.com e inicia sesión.
2. **Add New → Project**. Arrastra esta carpeta completa (o súbela a un repositorio de GitHub e impórtalo).
3. Framework: **Other**. Sin comando de build. Output: la raíz.
4. Deploy. Te queda `orux-parfums.vercel.app` (o el nombre que elijas en Settings → Domains).

## Cambiar el WhatsApp

Abre `app.js` y cambia la línea `whatsapp: '573148280582'` (indicativo + número, sin + ni espacios). Vuelve a publicar.

## Actualizar el catálogo cada mes

Envía el PDF nuevo del proveedor a Claude en el proyecto Perfumería. Te devuelve `productos.js` y la carpeta `img/` actualizados: reemplázalos y vuelve a publicar (en Vercel: Deployments → Redeploy, o sube los archivos al repositorio).

## Enlace directo a un perfume

Cada ficha tiene su link: `https://tu-dominio/#p-jasoor`. Úsalo en historias, estados y mensajes.
