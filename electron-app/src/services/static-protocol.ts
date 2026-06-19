import { net, protocol } from 'electron';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getFrontendPath } from './app-paths';

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'todo',
    privileges: {
      standard: true,
      secure: true,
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

    return net.fetch(pathToFileURL(filePath).toString());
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
