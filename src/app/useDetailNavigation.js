import { useLocation, useNavigate } from 'react-router-dom';
import { routeTo } from './routes.js';
import { detailEntryOptions, detailReturnTarget, validatedDetailOrigin } from './detailNavigation.js';

export function useDetailNavigation(detailKey) {
  const location = useLocation(), navigate = useNavigate();
  const detailLink = (routeId, params, query) => ({
    to:routeTo(routeId, params, query),
    ...detailEntryOptions(location, detailKey),
  });
  return {
    detailLink,
    openDetail(routeId, params, query) {
      const target = detailLink(routeId, params, query);
      navigate(target.to, {state:target.state, replace:target.replace});
    },
    goBack(fallback) {
      const target = detailReturnTarget(location, detailKey, fallback);
      // Companion changes replace the detail entry. The caller remains adjacent,
      // so closing the detail also preserves an order drawer's own back history.
      if (location.state?.detailReturnViaHistory === true && validatedDetailOrigin(location.state.detailOrigin, detailKey)) navigate(-1);
      else navigate(target.to, {state:target.state, replace:true});
    },
  };
}
