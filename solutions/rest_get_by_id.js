import http from 'http';
import fs from 'fs/promises';

const PORT = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
  const { url, method } = req;

  // Використовуємо регулярний вираз для перевірки маршруту /items/число
  const match = url.match(/^\/items\/(\d+)$/);

  if (match && method === 'GET') {
    // Витягуємо ID з URL та перетворюємо на число
    const itemId = parseInt(match[1], 10);

    try {
      // Зчитуємо поточні дані з файлу
      const fileData = await fs.readFile('data.json', 'utf-8');
      const items = JSON.parse(fileData);

      // Шукаємо елемент із відповідним ID
      const item = items.find(i => i.id === itemId);

      if (item) {
        // Якщо знайшли — віддаємо 200 OK та сам об'єкт
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(item));
      } else {
        // Якщо елемента з таким ID немає
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Item Not Found' }));
      }
    } catch (err) {
      // На випадок проблем із файлом
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal Server Error' }));
    }
  } else {
    // Всі інші маршрути або неправильні методи
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(PORT, () => {
  console.log(`REST GET BY ID server running on port ${PORT}`);
});