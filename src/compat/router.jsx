'use client';

if (typeof window !== 'undefined') {
  if (typeof window.process === 'undefined') {
    window.process = { env: { NODE_ENV: 'development' } };
  }
}

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter as useNextRouter, useParams as useNextParams } from 'next/navigation';

export function Link({ to, href, className, style, onClick, children, ...props }) {
  const target = to || href || '#';
  return (
    <NextLink href={target} className={className} style={style} onClick={onClick} {...props}>
      {children}
    </NextLink>
  );
}

export function useLocation() {
  let pathname = '/';
  try {
    pathname = usePathname() || (typeof window !== 'undefined' ? window.location.pathname : '/');
  } catch (e) {
    if (typeof window !== 'undefined') pathname = window.location.pathname;
  }

  const [search, setSearch] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setSearch(window.location.search || '');
    }
  }, [pathname]);

  return { pathname, search };
}

export function useNavigate() {
  let router = null;
  try {
    router = useNextRouter();
  } catch (e) {}

  return (path, options) => {
    if (typeof path === 'number') {
      if (path === -1 && typeof window !== 'undefined') window.history.back();
      return;
    }
    if (router) {
      if (options?.replace) router.replace(path);
      else router.push(path);
    } else if (typeof window !== 'undefined') {
      if (options?.replace) window.location.replace(path);
      else window.location.href = path;
    }
  };
}

export function useParams() {
  try {
    return useNextParams() || {};
  } catch (e) {
    return {};
  }
}

export function useSearchParams() {
  let pathname = '/';
  try {
    pathname = usePathname() || '/';
  } catch (e) {}

  let router = null;
  try {
    router = useNextRouter();
  } catch (e) {}

  const [params, setParams] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search);
    }
    return new URLSearchParams();
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setParams(new URLSearchParams(window.location.search));
    }
  }, [pathname]);

  const setSearchParams = (nextInit) => {
    const p = new URLSearchParams(params.toString());
    if (typeof nextInit === 'string') {
      const newUrl = `${pathname}?${nextInit}`;
      if (router) router.push(newUrl);
      else if (typeof window !== 'undefined') window.location.href = newUrl;
      return;
    }
    if (nextInit instanceof URLSearchParams) {
      const newUrl = `${pathname}?${nextInit.toString()}`;
      if (router) router.push(newUrl);
      else if (typeof window !== 'undefined') window.location.href = newUrl;
      return;
    }
    if (typeof nextInit === 'object' && nextInit !== null) {
      Object.entries(nextInit).forEach(([k, v]) => {
        if (v === null || v === undefined) p.delete(k);
        else p.set(k, v);
      });
    }
    const newUrl = `${pathname}?${p.toString()}`;
    if (router) router.push(newUrl);
    else if (typeof window !== 'undefined') window.location.href = newUrl;
  };

  return [params, setSearchParams];
}
