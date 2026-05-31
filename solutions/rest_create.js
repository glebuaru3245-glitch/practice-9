import http from 'http';
import fs from 'fs/promises';

const PORT = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
  const { url, method } = req;

  // Перевіряємо маршрут /items та метод POST
  if (url === '/items' && method === 'POST') {
    let body = '';

    // Збираємо дані, які передає клієнт у тілі запиту
    req.on('data', chunk => {
      body += chunk.toString();
    });

    // Коли всі дані отримано, починаємо обробку
    req.on('end', async () => {
      try {
        // Парсимо новий об'єкт від клієнта
        const newItem = JSON.parse(body);

        // Зчитуємо поточний масив із файлу data.json
        const fileData = await fs.readFile('data.json', 'utf-8');
        const items = JSON.parse(fileData);

        // Додаємо новий елемент до масиву
        items.push(newItem);

        // Записуємо оновлений масив назад у файл (із гарними відступами)
        await fs.writeFile('data.json', JSON.stringify(items, null, 2));

        // Повертаємо статус 201 Created та сам створений об'єкт
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(newItem));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Internal Server Error' }));
      }
    });
  } else {
    // Для невідомих маршрутів або неправильних методів (наприклад, GET /items на цьому сервері)
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(PORT, () => {
  console.log(`REST CREATE server running on port ${PORT}`);
});