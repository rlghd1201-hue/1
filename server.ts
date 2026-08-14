import express from 'express';
import { createServer as createViteServer } from 'vite';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const port = 3000;

  // 1. JSON 파싱 미들웨어
  app.use(express.json());

  // 2. Naver API Proxy Endpoint (Vite 미들웨어보다 먼저 정의)
  app.post('/api/naver/proxy', async (req, res) => {
    const { url, method = 'GET', headers = {}, params = {} } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    try {
      const response = await axios({
        url,
        method,
        headers: {
          'X-Naver-Client-Id': req.headers['x-naver-client-id'] || '',
          'X-Naver-Client-Secret': req.headers['x-naver-client-secret'] || '',
          ...headers
        },
        params
      });
      res.json(response.data);
    } catch (error: any) {
      console.error('Naver Proxy Error:', error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: error.message });
    }
  });

  // 3. Vite 미들웨어 설정 (개발 환경)
  const vite = await createViteServer({
    server: { 
      middlewareMode: true,
      host: '0.0.0.0',
      port: 3000
    },
    appType: 'spa', // SPA 모드로 설정하여 Vite가 HTML 서빙을 담당하게 함
  });

  app.use(vite.middlewares);

  // 서버 시작
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server is running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
