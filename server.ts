import fs from 'fs';
import http from 'http';
import path from 'path';
import express from 'express';
import { createServer as createViteServer } from 'vite';

function getCliArg(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index !== -1 && index + 1 < process.argv.length) {
    return process.argv[index + 1];
  }
  const prefixed = process.argv.find((arg) => arg.startsWith(`${flag}=`));
  return prefixed ? prefixed.slice(flag.length + 1) : undefined;
}

const PORT = Number(
  getCliArg('--port') || process.env.DEFAULT_APP_PORT || process.env.PORT || 3000
);
const HOST = getCliArg('--host') || process.env.HOST || '0.0.0.0';
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json());

  app.get('/api/recovery-status', (req, res) => {
    const requestedPath =
      typeof req.query.path === 'string' ? req.query.path : '/deep/missing.html';
    res.status(404).json({
      project: 'INSERT DISK 404',
      system: 'ONLINE',
      archive: 'AVAILABLE',
      httpStatus: 404,
      requestedPath,
      timestamp: new Date().toISOString(),
    });
  });

  if (!isProduction) {
    const watchDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: HOST,
        port: PORT,
        allowedHosts: true,
        ws: {
          server: httpServer,
        },
        hmr: true,
        watch: watchDisabled ? null : {},
      },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const pathname = req.path;

        // Avoid returning HTML for missing static/asset files
        if (
          pathname.startsWith('/api/') ||
          pathname.startsWith('/src/') ||
          pathname.startsWith('/@') ||
          /\.(js|css|map|png|jpg|jpeg|svg|ico|woff2?|json)$/i.test(pathname)
        ) {
          if (pathname.endsWith('.html')) {
            // Virtual broken .html routes like /deep/missing.html should serve the 404 recovery UI
          } else {
            res.status(404).end();
            return;
          }
        }

        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);

        const normalizedPath = pathname.replace(/\/+$/, '') || '/';
        const isWebsitePage =
          normalizedPath === '/' ||
          normalizedPath === '/index.html' ||
          normalizedPath === '/about' ||
          normalizedPath === '/projects' ||
          normalizedPath === '/journal' ||
          normalizedPath === '/archive' ||
          normalizedPath === '/contact';

        const statusCode = isWebsitePage ? 200 : 404;
        res
          .status(statusCode)
          .set({ 'Content-Type': 'text/html' })
          .end(template);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get('*', (req, res) => {
      const normalizedPath = req.path.replace(/\/+$/, '') || '/';
      const indexFile = path.join(distDir, 'index.html');
      const isWebsitePage =
        normalizedPath === '/' ||
        normalizedPath === '/index.html' ||
        normalizedPath === '/about' ||
        normalizedPath === '/projects' ||
        normalizedPath === '/journal' ||
        normalizedPath === '/archive' ||
        normalizedPath === '/contact';
      const statusCode = isWebsitePage ? 200 : 404;
      res.status(statusCode).sendFile(indexFile);
    });
  }

  httpServer.listen(PORT, HOST, () => {
    console.log(`INSERT DISK 404 server listening on http://${HOST}:${PORT}`);
  });
}

startServer();
