import http from 'http';
import fs from 'fs/promises';

const PORT = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
  const { url, method } = req;

  // Регулярний вираз для пошуку /items/:id
  const match = url.match(/^\/items\/(\d+)$/);

  if (match && method === 'PUT') {
    const itemId = parseInt(match[1], 10);
    let body = '';

    // Збираємо тіло запиту
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const updates = JSON.parse(body);

        // Зчитуємо поточну базу даних
        const fileData = await fs.readFile('data.json', 'utf-8');
        const items = JSON.parse(fileData);

        // Шукаємо індекс елемента за ID
        const itemIndex = items.findIndex(i => i.id === itemId);

        if (itemIndex !== -1) {
          // Оновлюємо елемент, зберігаючи його оригінальний ID
          items[itemIndex] = { ...items[itemIndex], ...updates, id: itemId };

          // Записуємо оновлений масив назад у файл
          await fs.writeFile('data.json', JSON.stringify(items, null, 2));

          // Повертаємо 200 OK та оновлений об'єкт
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(items[itemIndex]));
        } else {
          // Якщо елемента з таким ID не існує
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Item Not Found' }));
        }
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Internal Server Error' }));
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(PORT, () => {
  console.log(`REST UPDATE server running on port ${PORT}`);
});