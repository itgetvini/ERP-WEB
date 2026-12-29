import { Navigate, useParams } from 'react-router-dom';
import { useGetQuotationQuery } from '../../api/quotations';

export const QuotationRedirectPage = () => {
  const { id } = useParams();
  const { data: quotation, isLoading, isError } = useGetQuotationQuery(id, {
    skip: !id,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-indigo-600" />
          <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">
            Đang chuyển hướng tới cơ hội...
          </p>
        </div>
      </div>
    );
  }

  const opportunityId = quotation?.opportunity?.id || quotation?.opportunityId;
  if (opportunityId) {
    return <Navigate to={`/opportunities/${opportunityId}`} replace />;
  }

  if (isError || !isLoading) {
    return <Navigate to="/opportunities" replace />;
  }

  return null;
};
