const { HttpError } = require('./httpError');

// Form data arrives as strings, JSON bodies as real types. These accept both.
const parseBool = (value, label) => {
  if ([true, 1, 'true', '1'].includes(value)) return 1;
  if ([false, 0, 'false', '0'].includes(value)) return 0;
  throw new HttpError(400, `${label} must be true or false`);
};

const parseAmount = (value, label) => {
  const n = Number(value);
  if (value === '' || value === null || !Number.isFinite(n) || n < 0) {
    throw new HttpError(400, `${label} must be a number of 0 or more`);
  }
  return n;
};

const parseCount = (value, label) => {
  const n = parseAmount(value === '' ? 0 : value, label);
  if (!Number.isInteger(n)) throw new HttpError(400, `${label} must be a whole number`);
  return n;
};

const requiredText = (value, label) => {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) throw new HttpError(400, `${label} is required`);
  return text;
};

const parseJsonValue = (value, label) => {
  if (typeof value !== 'string') return value;
  try { return JSON.parse(value); } catch { throw new HttpError(400, `${label} is not valid`); }
};

const parseList = (value, label) => {
  const list = parseJsonValue(value, label);
  if (!Array.isArray(list)) throw new HttpError(400, `${label} must be a list`);
  return list.map(v => String(v).trim()).filter(Boolean);
};

// { "Sage Green": "#9caf88" }
const parseSwatches = (value) => {
  const map = parseJsonValue(value, 'Colour values');
  if (!map || typeof map !== 'object' || Array.isArray(map)) {
    throw new HttpError(400, 'Colour values are not valid');
  }
  return Object.fromEntries(
    Object.entries(map).filter(([, hex]) => /^#[0-9a-f]{6}$/i.test(hex))
  );
};

module.exports = { parseBool, parseAmount, parseCount, requiredText, parseList, parseSwatches };
