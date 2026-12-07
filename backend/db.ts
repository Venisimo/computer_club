import pg from 'pg';

const pool = new pg.Pool({
    user: "postgres",
    password: '123',
    host: "localhost",
    port: 5432,
    database: "computer_club"
})

pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Ошибка подключения к PostgreSQL:', err);
    } else {
        console.log('Успешное подключение к PostgreSQL. Текущее время в базе данных:', res.rows[0].now);
    }
});

export default pool;