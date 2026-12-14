
import type { SQLiteDatabase } from 'expo-sqlite';

export type Category = 'Food' | 'Transport' | 'Bills' | 'Other';

export type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string;
};

// Create the expenses table
export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL
    );
  `);
}

// Add a new expense
export async function addExpense(
  db: SQLiteDatabase,
  title: string,
  amount: number,
  category: string
) {
  const date = new Date().toISOString().split('T')[0];

  const result = await db.runAsync(
    `INSERT INTO expenses (title, amount, category, date)
     VALUES (?, ?, ?, ?)`,
    title,
    amount,
    category,
    date
  );

  return result.lastInsertRowId;
}

// Get expenses using category and title search
export async function getFilteredExpenses(
  db: SQLiteDatabase,
  selectedFilter: string,
  searchQuery: string
): Promise<Expense[]> {
  const search = `%${searchQuery.trim()}%`;

  if (selectedFilter === 'All') {
    return db.getAllAsync<Expense>(
      `SELECT * FROM expenses
       WHERE title LIKE ?
       ORDER BY id DESC`,
      search
    );
  }

  return db.getAllAsync<Expense>(
    `SELECT * FROM expenses
     WHERE category = ? AND title LIKE ?
     ORDER BY id DESC`,
    selectedFilter,
    search
  );
}

// Update an existing expense
export async function updateExpense(
  db: SQLiteDatabase,
  id: number,
  title: string,
  amount: number,
  category: string
) {
  await db.runAsync(
    `UPDATE expenses
     SET title = ?, amount = ?, category = ?
     WHERE id = ?`,
    title,
    amount,
    category,
    id
  );
}

// Delete an expense
export async function deleteExpense(
  db: SQLiteDatabase,
  id: number
) {
  await db.runAsync(
    'DELETE FROM expenses WHERE id = ?',
    id
  );
}

// Calculate total for the selected category/search
export async function getFilteredTotal(
  db: SQLiteDatabase,
  selectedFilter: string,
  searchQuery: string
): Promise<number> {
  const search = `%${searchQuery.trim()}%`;

  let result: { total: number | null };

  if (selectedFilter === 'All') {
    result = await db.getFirstAsync<{ total: number | null }>(
      `SELECT SUM(amount) AS total
       FROM expenses
       WHERE title LIKE ?`,
      search
    ) ?? { total: 0 };
  } else {
    result = await db.getFirstAsync<{ total: number | null }>(
      `SELECT SUM(amount) AS total
       FROM expenses
       WHERE category = ? AND title LIKE ?`,
      selectedFilter,
      search
    ) ?? { total: 0 };
  }

  return result.total ?? 0;
}
