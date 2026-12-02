import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Local dev helper middleware so PC preview (localhost:5176) can seamlessly:
 * 1. Resolve 302 redirect URLs (e.g. Pluto TV MX jmp2.uk -> CORS-enabled ipv4.pluto.tv)
 * 2. Fetch external / third-party M3U playlists without browser CORS blocks
 */
function nexoraLocalStreamProxy() {
  return {
    name: 'nexora-local-stream-proxy',
    configureServer(server) {
      server.middlewares.use('/__nexora_proxy/resolve', async (req, res) => {
        try {
          const parsed = new URL(req.url || '', 'http://localhost');
          const target = parsed.searchParams.get('url') || '';
          if (!/^https?:\/\//i.test(target)) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'Invalid URL' }));
            return;
          }
          let cur = target;
          for (let i = 0; i < 6; i += 1) {
            const r = await fetch(cur, {
              redirect: 'manual',
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (Linux; Android 9; MIBOX3) AppleWebKit/537.36 Chrome/110.0 Safari/537.36',
              },
            });
            if (r.status >= 300 && r.status < 400) {
              const loc = r.headers.get('location');
              if (!loc) break;
              cur = new URL(loc, cur).toString();
              continue;
            }
            r.body?.cancel?.().catch(() => {});
            break;
          }
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, url: cur }));
        } catch (err) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: String(err?.message || err) }));
        }
      });

      server.middlewares.use('/__nexora_proxy/text', async (req, res) => {
        try {
          const parsed = new URL(req.url || '', 'http://localhost');
          const target = parsed.searchParams.get('url') || '';
          if (!/^https?:\/\//i.test(target)) {
            res.statusCode = 400;
            res.end('Invalid URL');
            return;
          }
          const r = await fetch(target, {
            redirect: 'follow',
            headers: {
              'User-Agent': 'NexoraStudioTV/1.0 (AndroidTV)',
              Accept: 'text/plain, application/x-mpegURL, */*',
            },
          });
          if (!r.ok) {
            res.statusCode = r.status;
            res.end(`HTTP ${r.status}`);
            return;
          }
          const body = await r.text();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(body);
        } catch (err) {
          res.statusCode = 502;
          res.end(String(err?.message || err));
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), nexoraLocalStreamProxy()],
  server: {
    host: true,
    port: 5175,
  },
  build: {
    target: 'es2018',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'hls-vendor': ['hls.js'],
          'react-vendor': ['react-dom', 'react'],
        },
      },
    },
  },
});
