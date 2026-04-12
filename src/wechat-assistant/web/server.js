const http = require('http');

const { loadConfig } = require('../config');
const { previewArticle } = require('./preview-article');
const { pushGeneratedDraft } = require('./push-generated-draft');

function json(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
  });
  res.end(JSON.stringify(payload));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });

    req.on('error', reject);
  });
}

function createServer({ previewArticle, pushGeneratedDraft }) {
  return http.createServer(async (req, res) => {
    try {
      if (req.method === 'POST' && req.url === '/api/articles/preview') {
        const body = await readJson(req);
        const result = await previewArticle(body);
        json(res, 200, result);
        return;
      }

      if (req.method === 'POST' && req.url === '/api/articles/push') {
        const body = await readJson(req);
        const result = await pushGeneratedDraft(body);
        json(res, 200, result);
        return;
      }

      json(res, 404, { error: { message: 'Not Found' } });
    } catch (error) {
      json(res, 500, { error: { message: error.message } });
    }
  });
}

module.exports = {
  createServer,
  readJson,
};

if (require.main === module) {
  const config = loadConfig();
  const server = createServer({
    previewArticle: (body) => previewArticle({ config, ...body }),
    pushGeneratedDraft: (body) => pushGeneratedDraft({ config, ...body }),
  });

  server.listen(3008, () => {
    console.log('Web API listening on http://localhost:3008');
  });
}
