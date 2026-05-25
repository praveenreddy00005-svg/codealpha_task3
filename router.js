const { URL } = require('url');

class Router {
  constructor() {
    this.routes = [];
  }

  add(method, pattern, ...handlers) {
    const keys = [];
    const regex = new RegExp(
      `^${pattern.replace(/\/:([^/]+)/g, (_, key) => {
        keys.push(key);
        return '/([^/]+)';
      })}$`
    );
    this.routes.push({ method: method.toUpperCase(), regex, keys, handlers });
  }

  get(pattern, ...handlers) {
    this.add('GET', pattern, ...handlers);
  }

  post(pattern, ...handlers) {
    this.add('POST', pattern, ...handlers);
  }

  put(pattern, ...handlers) {
    this.add('PUT', pattern, ...handlers);
  }

  delete(pattern, ...handlers) {
    this.add('DELETE', pattern, ...handlers);
  }

  async handle(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname.replace(/\/$/, '') || '/';

    for (const route of this.routes) {
      if (route.method !== req.method) continue;
      const match = pathname.match(route.regex);
      if (!match) continue;

      req.params = {};
      route.keys.forEach((key, i) => {
        req.params[key] = match[i + 1];
      });
      req.query = Object.fromEntries(url.searchParams);

      let body = {};
      if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        body = await readBody(req);
      }
      req.body = body;

      let index = 0;
      const next = async (err) => {
        if (err) return sendError(res, err);
        const handler = route.handlers[index++];
        if (!handler) return;
        try {
          await handler(req, res, next);
        } catch (e) {
          sendError(res, e);
        }
      };

      return next();
    }

    sendJson(res, 404, { success: false, message: `Route not found: ${req.method} ${pathname}` });
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

function sendError(res, err) {
  const status = err.statusCode || 500;
  sendJson(res, status, {
    success: false,
    message: err.isOperational ? err.message : 'Internal server error',
  });
}

module.exports = { Router, sendJson, sendError };
