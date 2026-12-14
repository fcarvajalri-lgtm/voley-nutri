# VoleyNutri CL (PWA + GitHub)

Aplicación web progresiva (PWA) individual de nutrición deportiva enfocada en voleibol, alimentos y preparaciones chilenas, y sincronización de carga diaria.

## Requisitos de PWA incluidos
- **Web App Manifest (`manifest.json`):** Nombre, íconos, modo `standalone`, color de tema y `start_url`.
- **Service Worker (`sw.js`):** Cacheo de recursos estáticos para apertura rápida y respaldo offline.
- **Metaetiquetas móviles y de instalación (`index.html`):** Soporte para `beforeinstallprompt` y acceso directo desde pantalla de inicio en Android e iOS.
- **HTTPS en producción:** GitHub Pages, Vercel o Netlify sirven la app sobre HTTPS automáticamente, requisito obligatorio para que el Service Worker y la instalación PWA funcionen en navegadores modernos.

## Subir a GitHub
```bash
git init
git add .
git commit -m "feat: VoleyNutri CL PWA ready for GitHub"
git branch -M main
git remote add origin https://github.com/<TU_USUARIO>/voleynutri-cl.git
git push -u origin main
```
