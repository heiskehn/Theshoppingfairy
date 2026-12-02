const toInt = (value, fallback) => {
  const n = parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

const parsePage = (query, defaultLimit) => {
  const page = toInt(query.page, 1);
  const limit = Math.min(toInt(query.limit, defaultLimit), 100);
  return { page, limit, offset: (page - 1) * limit };
};

const pageInfo = (total, { page, limit }) => ({ total, page, limit, pages: Math.ceil(total / limit) });

module.exports = { parsePage, pageInfo };
