
import type { Request, Response, NextFunction } from "express";

const incomeCategories = [
  "Gaji",
  "Uang Saku",
  "Bonus",
  "Lainnya",
];

const expenseCategories = [
  "Makanan",
  "Transportasi",
  "Belanja",
  "Tagihan",
  "Lainnya",
];

const paymentMethods = [
  "Tunai",
  "Transfer Bank",
  "E-Wallet",
];

const allowedFields = [
  "type",
  "amount",
  "category",
  "payment_method",
  "note",
  "transaction_date",
];

function isValidDate(value: unknown): boolean {
  if (typeof value !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function isValidType(value: unknown): boolean {
  return value === "income" || value === "expense";
}

function isValidCategory(
  category: unknown,
  type?: unknown
): boolean {
  if (typeof category !== "string") return false;

  if (type === "income") {
    return incomeCategories.includes(category);
  }

  if (type === "expense") {
    return expenseCategories.includes(category);
  }

  return (
    incomeCategories.includes(category) ||
    expenseCategories.includes(category)
  );
}

function isValidPaymentMethod(value: unknown): boolean {
  return (
    typeof value === "string" &&
    paymentMethods.includes(value)
  );
}

function isValidAmount(value: unknown): boolean {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= 999999999999.99
  );
}

function isValidNote(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.length <= 500)
  );
}

function isValidBody(body: unknown): body is Record<string, unknown> {
  return (
    typeof body === "object" &&
    body !== null &&
    !Array.isArray(body)
  );
}

// Validasi transaksi baru
export function validateCreateTransaction(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const body: unknown = req.body;

  if (!isValidBody(body)) {
    return res.status(400).json({
      success: false,
      message: "Format body request tidak valid.",
    });
  }

  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field)
  );

  if (unknownFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Terdapat field yang tidak dikenal.",
      fields: unknownFields,
    });
  }

  if (!isValidType(body.type)) {
    return res.status(400).json({
      success: false,
      message: "Tipe transaksi harus income atau expense.",
    });
  }

  function isValidAmount(value: unknown): boolean {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value <= 0 ||
    value > 999999999999.99
  ) {
    return false;
  }

  const rounded = Math.round(value * 100);

  return Math.abs(value * 100 - rounded) < 0.000001;
}

  if (!isValidCategory(body.category, body.type)) {
    return res.status(400).json({
      success: false,
      message: "Kategori tidak sesuai dengan tipe transaksi.",
    });
  }

  if (!isValidPaymentMethod(body.payment_method)) {
    return res.status(400).json({
      success: false,
      message: "Metode pembayaran tidak valid.",
    });
  }

  if (!isValidNote(body.note)) {
    return res.status(400).json({
      success: false,
      message: "Catatan maksimal 500 karakter.",
    });
  }

  if (!isValidDate(body.transaction_date)) {
    return res.status(400).json({
      success: false,
      message: "Tanggal harus valid dengan format YYYY-MM-DD.",
    });
  }

  return next();
}

// Validasi perubahan transaksi
export function validateUpdateTransaction(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const body: unknown = req.body;

  if (!isValidBody(body)) {
    return res.status(400).json({
      success: false,
      message: "Format body request tidak valid.",
    });
  }

  const fields = Object.keys(body);

  if (fields.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Minimal satu field harus diubah.",
    });
  }

  const unknownFields = fields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (unknownFields.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Terdapat field yang tidak dikenal.",
      fields: unknownFields,
    });
  }

  if ("type" in body && !isValidType(body.type)) {
    return res.status(400).json({
      success: false,
      message: "Tipe transaksi harus income atau expense.",
    });
  }

  if ("amount" in body && !isValidAmount(body.amount)) {
    return res.status(400).json({
      success: false,
      message: "Nominal harus berupa angka positif.",
    });
  }

  if (
    "category" in body &&
    !isValidCategory(body.category, body.type)
  ) {
    return res.status(400).json({
      success: false,
      message: "Kategori transaksi tidak valid.",
    });
  }

  if (
    "payment_method" in body &&
    !isValidPaymentMethod(body.payment_method)
  ) {
    return res.status(400).json({
      success: false,
      message: "Metode pembayaran tidak valid.",
    });
  }

  if ("note" in body && !isValidNote(body.note)) {
    return res.status(400).json({
      success: false,
      message: "Catatan maksimal 500 karakter.",
    });
  }

  if (
    "transaction_date" in body &&
    !isValidDate(body.transaction_date)
  ) {
    return res.status(400).json({
      success: false,
      message: "Tanggal harus valid dengan format YYYY-MM-DD.",
    });
  }

  return next();
}
