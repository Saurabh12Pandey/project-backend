import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();


export const getConnection = async () => {
  return await pool.getConnection();
};

export const query = async (sql, values) => {
  const connection = await pool.getConnection();
  try {
    const [results] = await connection.execute(sql, values);
    return results;
  } finally {
    connection.release();
  }
};

export default pool;
