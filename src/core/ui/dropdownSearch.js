const normalize = value => String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim();

// Filter only the caller's options. Searching never adds a location or changes its value.
export function filterDropdownOptions(options, query) {
  const term=normalize(query);
  return term?options.filter(option=>normalize(option.label).includes(term)):options;
}
