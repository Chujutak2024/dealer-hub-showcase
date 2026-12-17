/** An empty successful result is data; refetching it is not a first load. */
export function queryPresentation(queries, { waiting = false, error = false } = {}) {
  const pending = waiting || queries.some(query => query.isFetching || query.isPending);
  const hasData = queries.every(query => query.data !== undefined && query.data !== null);
  return {
    isLoading: !error && pending,
    initialLoading: !error && pending && !hasData,
    isUpdating: !error && pending && hasData,
  };
}
