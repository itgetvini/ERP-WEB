/**
 * Allow only http(s) URLs in dynamic <a href> bindings.
 */
export const safeHref = (url) => {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : undefined;
};
