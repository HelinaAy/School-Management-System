import api from './axios';

export const fetchAllTeacherMarks = async (params = {}) => {
  const items = [];
  let page = 1;
  let pages = 1;
  do {
    const res = await api.get('/teacher/marks', { params: { ...params, page, limit: 100 } });
    items.push(...res.data.data.items);
    pages = res.data.data.pagination.pages;
    page += 1;
  } while (page <= pages);
  return items;
};