import http from 'http';
import fs from 'fs/promises';

const PORT = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
  const { url, method } = req;

  // Регулярний вираз для перевірки маршруту /items/:id
  const match = url.match(/^\/items\/(\d+)$/);

  if (match && method === 'DELETE') {
    const itemId = parseInt(match[1], 10);

    try {
      // Зчитуємо поточні дані
      const fileData = await fs.readFile('data.json', 'utf-8');
      const items = JSON.parse(fileData);

      // Перевіряємо, чи існує елемент із таким ID
      const itemExists = items.some(i => i.id === itemId);

      if (itemExists) {
        // Фільтруємо масив, залишаючи всі елементи, крім обраного
        const updatedItems = items.filter(i => i.id !== itemId);

        // Записуємо оновлений масив назад у файл
        await fs.writeFile('data.json', JSON.stringify(updatedItems, null, 2));

        // Повертаємо 200 OK (без тіла або з порожньою відповіддю)
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Deleted successfully' }));
      } else {
        // Якщо елемент не знайдено
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Item Not Found' }));
      }
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal Server Error' }));
    }
  } else {
    // Невідомі маршрути або неправильні методи
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(PORT, () => {
  console.log(`REST DELETE server running on port ${PORT}`);
});