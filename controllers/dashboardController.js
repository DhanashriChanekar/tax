const db = require('../db');

// 1. Monthly Summary (top cards)
exports.getMonthlySummary = (req, res) => {
  const userId = req.user.id;
  const { month, year } = req.query;

  const query = `
    SELECT 
      SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS total_income,
      SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS total_expense,
      (SUM(CASE WHEN type='income' THEN amount ELSE 0 END) -
       SUM(CASE WHEN type='expense' THEN amount ELSE 0 END)) AS savings,
      (CASE 
          WHEN SUM(CASE WHEN type='income' THEN amount ELSE 0 END) > 0 
          THEN ROUND(
              ((SUM(CASE WHEN type='income' THEN amount ELSE 0 END) -
                SUM(CASE WHEN type='expense' THEN amount ELSE 0 END)) 
              / SUM(CASE WHEN type='income' THEN amount ELSE 0 END)) * 100, 2)
          ELSE 0 END
      ) AS saving_rate
    FROM transactions
    WHERE user_id=? AND MONTH(date)=? AND YEAR(date)=?`;

  db.query(query, [userId, month, year], (err, results) => {
    if (err) return res.status(500).json({ success: false, error: err.message });

    const row = results[0] || {};
    // Convert values to numbers
    const summary = {
      total_income: Number(row.total_income || 0),
      total_expense: Number(row.total_expense || 0),
      savings: Number(row.savings || 0),
      saving_rate: Number(row.saving_rate || 0)
    };

    res.json({
      success: true,
      user: { id: req.user.id, username: req.user.username },
      summary
    });
  });
};

// 2. Income vs Expense (chart-ready format)
exports.getIncomeVsExpense = (req, res) => {
  const userId = req.user.id;
  const { mode } = req.query; // year | quarter | month
  let query;

  if (mode === 'year') {
    query = `
      SELECT YEAR(date) AS year,
             SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS total_income,
             SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS total_expense
      FROM transactions
      WHERE user_id=?
      GROUP BY YEAR(date)
      ORDER BY YEAR(date);
    `;
  } else if (mode === 'quarter') {
    query = `
      SELECT YEAR(date) AS year, QUARTER(date) AS quarter,
             SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS total_income,
             SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS total_expense
      FROM transactions
      WHERE user_id=?
      GROUP BY YEAR(date), QUARTER(date)
      ORDER BY YEAR(date), QUARTER(date);
    `;
  } else {
    query = `
      SELECT YEAR(date) AS year, MONTH(date) AS month,
             SUM(CASE WHEN type='income' THEN amount ELSE 0 END) AS total_income,
             SUM(CASE WHEN type='expense' THEN amount ELSE 0 END) AS total_expense
      FROM transactions
      WHERE user_id=?
      GROUP BY YEAR(date), MONTH(date)
      ORDER BY YEAR(date), MONTH(date);
    `;
  }

  db.query(query, [userId], (err, results) => {
    if (err) return res.status(500).json({ success: false, error: err.message });

    const labels = [];
    const income = [];
    const expense = [];

    results.forEach(r => {
      if (mode === 'year') {
        labels.push(`${r.year}`);
      } else if (mode === 'quarter') {
        labels.push(`Q${r.quarter}-${r.year}`);
      } else {
        const label = `${new Date(r.year, r.month - 1).toLocaleString('en-US', { month: 'short' })} ${r.year}`;
        labels.push(label);
      }
      income.push(Number(r.total_income || 0));
      expense.push(Number(r.total_expense || 0));
    });

    res.json({
      success: true,
      user: { id: req.user.id, username: req.user.username },
      data: {
        mode: mode || 'month',
        labels,
        series: { income, expense }
      }
    });
  });
};

// 3. Expense Breakdown (pie chart)
exports.getExpenseBreakdown = (req, res) => {
  const userId = req.user.id;
  const { month, year } = req.query;

  const query = `
    SELECT category, SUM(amount) AS total_spent
    FROM transactions
    WHERE user_id=? AND type='expense' 
      AND MONTH(date)=? AND YEAR(date)=?
    GROUP BY category
    ORDER BY total_spent DESC`;

  db.query(query, [userId, month, year], (err, results) => {
    if (err) return res.status(500).json({ success: false, error: err.message });

    const breakdown = results.map(r => ({
      category: r.category,
      total_spent: Number(r.total_spent || 0)
    }));

    res.json({
      success: true,
      user: { id: req.user.id, username: req.user.username },
      breakdown
    });
  });
};
