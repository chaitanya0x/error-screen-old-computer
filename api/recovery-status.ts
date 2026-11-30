export function GET(request: Request): Response {
  const url = new URL(request.url);
  const requestedPath = url.searchParams.get('path') || '/deep/missing.html';

  return new Response(
    JSON.stringify({
      project: 'INSERT DISK 404',
      system: 'ONLINE',
      archive: 'AVAILABLE',
      httpStatus: 404,
      requestedPath,
      timestamp: new Date().toISOString(),
    }),
    {
      status: 404,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      },
    }
  );
}
