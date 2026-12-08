import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const execFileAsync = promisify(execFile);

/**
 * Dev-only middleware for `?draw=1` allowing the user to draw custom SVG
 * boundaries in the browser, save them into src/data/roomHotspots.js, and
 * immediately regenerate public/images/objects/<id>.webp.
 */
function devHotspotSaverPlugin() {
  return {
    name: 'dev-hotspot-saver',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/dev/update-hotspot', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        try {
          let raw = '';
          for await (const chunk of req) raw += chunk;
          const { id, visualPath, hitPath, overlayBox } = JSON.parse(raw);

          if (!id || !visualPath || !overlayBox) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Missing required fields' }));
            return;
          }

          const hotspotsPath = path.resolve(process.cwd(), 'src/data/roomHotspots.js');
          let source = await fs.readFile(hotspotsPath, 'utf8');

          const blockRegex = new RegExp(
            `(\\{\\s*id:\\s*'${id}'[\\s\\S]*?)(hitPath:\\s*['"][\\s\\S]*?['"],\\s*)(visualPath:\\s*['"][\\s\\S]*?['"],\\s*)(overlayBox:\\s*\\{[^}]*\\},)`
          );
          if (!blockRegex.test(source)) {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: `Hotspot '${id}' not found` }));
            return;
          }

          source = source.replace(blockRegex, (_, head, oldHit, _oldVis, _oldBox) => {
            const nextHit = hitPath ? `hitPath: '${hitPath}',\n    ` : oldHit;
            const nextVis = `visualPath: '${visualPath}',\n    `;
            const nextBox = `overlayBox: { x: ${overlayBox.x}, y: ${overlayBox.y}, width: ${overlayBox.width}, height: ${overlayBox.height} },`;
            return `${head}${nextHit}${nextVis}${nextBox}`;
          });

          await fs.writeFile(hotspotsPath, source, 'utf8');
          await execFileAsync(process.execPath, [
            path.resolve(process.cwd(), 'scripts/generate-overlays.mjs'),
          ]);

          const stat = await fs.stat(
            path.resolve(process.cwd(), `public/images/objects/${id}.webp`)
          );
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({ ok: true, sizeKb: (stat.size / 1024).toFixed(1) })
          );
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err.message }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devHotspotSaverPlugin()],
});
