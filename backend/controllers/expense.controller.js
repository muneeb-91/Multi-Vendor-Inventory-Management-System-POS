import Expense from "../models/expense.model.js";

export const createExpense = async (req, res) => {
  const { expenseType, amount, note = "", date } = req.body;

  const expense = await Expense.create({
    vendorId: req.user.vendorId,
    expenseType,
    amount,
    note,
    date: date || new Date(),
    createdBy: {
      id: req.user._id,
      name: req.user.name || "Vendor",
      role: req.user.role,
    },
  });

  res.status(201).json({
    success: true,
    message: "Expense added successfully.",
    expense,
  });
};

export const getExpenses = async (req, res) => {
  const { startDate, endDate, type } = req.query;
  const filter = { vendorId: req.user.vendorId };

  if (type && type !== "all") filter.expenseType = type;

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }

  const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });

  const totalAmount = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const byType = expenses.reduce(
    (acc, e) => {
      acc[e.expenseType] = (acc[e.expenseType] || 0) + (e.amount || 0);
      return acc;
    },
    { general: 0, rent: 0, utilities: 0, salaries: 0, transport: 0, packaging: 0, maintenance: 0, marketing: 0, others: 0 },
  );

  res.status(200).json({
    success: true,
    expenses,
    summary: {
      count: expenses.length,
      totalAmount,
      byType,
    },
  });
};
