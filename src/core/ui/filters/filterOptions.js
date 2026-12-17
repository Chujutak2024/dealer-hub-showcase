export const enabledValues = options => options.filter(option => !option.disabled).map(option => option.value);

export function toggleFilterValue(values, value) {
  return values.includes(value) ? values.filter(item => item !== value) : [...values, value];
}

const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function searchFilterOptions(options, query) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return options.filter(option => {
    const text = normalize(`${option.label} ${option.keywords || ''}`);
    return terms.every(term => text.includes(term));
  });
}
