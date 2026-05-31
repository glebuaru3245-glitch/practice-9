import http from 'http';
import fs from 'fs/promises';

const PORT = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
  // Строга перевірка: тільки GET і тільки маршрут /items
  if (req.url === '/items' && req.method === 'GET') {
    try {
      // Читаємо дані з файлу data.json
      const data = await fs.readFile('data.json', 'utf-8');
      
      // Встановлюємо правильні заголовки та статус 200
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    } catch (err) {
      // Якщо файлу немає або сталася помилка читання
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal Server Error' }));
    }
  } else {
    // Для невідомих маршрутів або неправильних методів (наприклад, POST /items)
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(PORT, () => {
  console.log(`REST LIST server running on port ${PORT}`);
});