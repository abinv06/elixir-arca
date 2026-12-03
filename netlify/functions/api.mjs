import serverless from 'serverless-http';
import app from '../../server/index.js';

const expressHandler = serverless(app, {
  binary: ['image/*', 'application/octet-stream'],
});

export const handler = async (event, context) => {
  if (event.path && event.path.startsWith('/.netlify/functions/api')) {
    event.path = event.path.replace(/^\/\.netlify\/functions\/api/, '') || '/';
  }
  if (event.rawPath && event.rawPath.startsWith('/.netlify/functions/api')) {
    event.rawPath = event.rawPath.replace(/^\/\.netlify\/functions\/api/, '') || '/';
  }
  return expressHandler(event, context);
};
