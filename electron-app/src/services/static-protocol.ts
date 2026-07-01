import { protocol } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getFrontendPath } from './app-paths';

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'todo',
    privileges: {
      standard: true,
      secure: true,
      corsEnabled: true,
      supportFetchAPI: true,
    },
  },
]);

export const registerStaticProtocol = () => {
  protocol.handle('todo', (request) => {
    const frontendPath = getFrontendPath();
    const filePath = resolveStaticFilePath(request.url, frontendPath);

    if (!filePath) {
      return new Response('Not found', { status: 404 });
    }

    return serveStaticFile(filePath);
  });
};

const resolveStaticFilePath = (requestUrl: string, frontendPath: string) => {
  const url = new URL(requestUrl);
  const decodedPath = decodeURIComponent(url.pathname);
  const relativePath = decodedPath === '/' ? '/index.html' : decodedPath;
  const normalizedPath = path
    .normalize(relativePath)
    .replace(/^(\.\.[/\\])+/, '')
    .replace(/^[/\\]/, '');
  const resolvedPath = path.join(frontendPath, normalizedPath);
  const relativeToFrontend = path.relative(frontendPath, resolvedPath);

  if (relativeToFrontend.startsWith('..') || path.isAbsolute(relativeToFrontend)) {
    return undefined;
  }

  return path.extname(resolvedPath)
    ? resolvedPath
    : path.join(resolvedPath, 'index.html');
};

const serveStaticFile = async (filePath: string) => {
  try {
    const data = await fs.readFile(filePath);

    return new Response(data, {
      headers: {
        'content-type': getContentType(filePath),
        'cache-control': 'no-store',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
};

const getContentType = (filePath: string) => {
  const extension = path.extname(filePath).toLowerCase();

  switch (extension) {
    case '.html':
      return 'text/html; charset=utf-8';
    case '.css':
      return 'text/css; charset=utf-8';
    case '.js':
      return 'text/javascript; charset=utf-8';
    case '.json':
      return 'application/json; charset=utf-8';
    case '.svg':
      return 'image/svg+xml';
    case '.ico':
      return 'image/x-icon';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.gif':
      return 'image/gif';
    case '.webp':
      return 'image/webp';
    case '.txt':
      return 'text/plain; charset=utf-8';
    default:
      return 'application/octet-stream';
  }
};
