import React from 'react';
import { useLocation, useNavigate } from 'react-router';
import CompanyInfo from '../components/CompanyInfo';

const CompanyPage: React.FC = () => {
  const { hash, search } = useLocation();
  const navigate = useNavigate();

  // URL の # 以降はサーバーに届かない。以前の案内への直リンクだけを置き換える。
  React.useEffect(() => {
    if (hash === '#bgm') void navigate({ pathname: '/bgm/', search }, { replace: true });
  }, [hash, search, navigate]);

  return <CompanyInfo />;
};

export default CompanyPage;
