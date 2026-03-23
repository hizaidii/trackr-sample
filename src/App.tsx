import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { useBrand } from '@/context/BrandContext';
import { Dashboard } from '@/pages/Dashboard';
import { Assets } from '@/pages/Assets';

function DocumentTitle() {
  const { displayName, logoSrc } = useBrand();
  useEffect(() => {
    document.title = `${displayName} · Portfolio`;
    const link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (link) link.href = logoSrc;
  }, [displayName, logoSrc]);
  return null;
}

export default function App() {
  return (
    <>
      <DocumentTitle />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="assets" element={<Assets />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
