const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const CLIENT_ID     = '7MC71ciRxtR7YVKoRGuL';
const CLIENT_SECRET = '7MC71ciRxtR7YVKoRGuL';
const PORT = 3000;

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.png':  'image/png',
  '.ico':  'image/x-icon',
};

function httpsRequest(options, body) {
  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { resolve(data); }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

const server = http.createServer(async (req, res) => {

  // CORS 헤더 (Live Server 5500 → Node 3000 허용)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  // ── POST /api/naver-auth ──────────────────────────────────
  if (req.method === 'POST' && req.url === '/api/naver-auth') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const { code, state } = JSON.parse(body);

        // 1. 인가 코드 → 액세스 토큰
        console.log('[서버] 토큰 요청 중...');
        const tokenData = await httpsRequest({
          hostname: 'nid.naver.com',
          path: `/oauth2.0/token?grant_type=authorization_code&client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}&code=${code}&state=${state}`,
          method: 'GET',
        });
        console.log('[서버] 토큰 응답:', JSON.stringify(tokenData));

        if (!tokenData.access_token) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({
            message: `토큰 발급 실패: ${tokenData.error || ''} - ${tokenData.error_description || ''}`
          }));
        }

        // 2. 액세스 토큰 → 사용자 정보
        console.log('[서버] 사용자 정보 요청 중...');
        const userInfo = await httpsRequest({
          hostname: 'openapi.naver.com',
          path: '/v1/nid/me',
          method: 'GET',
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        console.log('[서버] 사용자 정보 응답:', JSON.stringify(userInfo));

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ user: userInfo.response }));

      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: '서버 오류: ' + err.message }));
      }
    });
    return;
  }

  // ── 정적 파일 서빙 ────────────────────────────────────────
  let urlPath = req.url.split('?')[0];
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(__dirname, urlPath);
  const ext = path.extname(filePath);

  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not Found'); }
    res.writeHead(200, { 'Content-Type': mime[ext] || 'text/plain' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`✅ 네이버 인증 서버 실행 중: http://localhost:${PORT}`);
  console.log(`   브라우저는 VS Code Live Server(5500)로 접속하세요.`);
});
