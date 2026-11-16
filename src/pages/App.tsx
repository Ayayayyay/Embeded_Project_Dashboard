import React from 'react';
import { AppRoutes } from '@/routes/routes';
import { DashboardLayout } from '@/components/templates';

export const App: React.FC = () => {
  return (
    <DashboardLayout>
      <AppRoutes />
    </DashboardLayout>
  );
};

export default App;
