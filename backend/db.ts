import pg from 'pg';

const pool = new pg.Pool({
    user: "app_user",
    password: 'поменяй_меня',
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

export async function queryAs(role: string, text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL ROLE ${client.escapeIdentifier(role)}`);
    const result = await client.query(text, params);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

export default pool;