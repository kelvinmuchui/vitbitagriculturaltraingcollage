import app from '../server.js';

export default function handler(req, res) {
  try {
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const vercelPath = parsedUrl.searchParams.get('__vercel_path');

    if (vercelPath !== null) {
      parsedUrl.searchParams.delete('__vercel_path');
      const cleanPath = vercelPath.replace(/^\/+/, '');
      const remainingQuery = parsedUrl.searchParams.toString();
      const rewrittenUrl = `/api/${cleanPath}${remainingQuery ? `?${remainingQuery}` : ''}`;
      req.url = rewrittenUrl;
      req.originalUrl = rewrittenUrl;
    }

    return app(req, res);
  } catch (error) {
    console.error('Vercel API handler error:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        ok: false,
        error: 'The application server encountered an error. Please try again or contact admissions.',
      }));
    }
  }
}
