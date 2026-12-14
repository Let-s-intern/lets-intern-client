import EmptyContainer from '@/common/container/EmptyContainer';
import LoadingContainer from '@/common/loading/LoadingContainer';
import { useGetAllInOnePassListQuery } from '@/api/all-in-one-pass/usePassList';
import PassHeaderSettingDialog from '@/domain/all-in-one-pass/ui/PassHeaderSettingDialog';
import { getListColumns } from '@/domain/all-in-one-pass/ui/list/columns';
import Header from '@/domain/admin/ui/header/Header';
import Heading from '@/domain/admin/ui/heading/Heading';
import { usePaginationModelWithSearchParams } from '@/hooks/usePaginationModelWithSearchParams';
import { Button } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useMemo, useState } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { useNavigate } from 'react-router-dom';

export default function AllInOnePassList() {
  const navigate = useNavigate();
  const [headerSettingOpen, setHeaderSettingOpen] = useState(false);

  const { data, isLoading, error } = useGetAllInOnePassListQuery();
  const list = useMemo(() => data ?? [], [data]);
  const columns = useMemo(() => getListColumns(), []);

  const { paginationModel, handlePaginationModelChange } =
    usePaginationModelWithSearchParams({ defaultPage: 0, defaultPageSize: 20 });

  return (
    <main className="flex flex-col gap-5 p-6">
      <Header>
        <Heading>올인원패스 개설</Heading>
        <div className="flex gap-2">
          <Button variant="outlined" onClick={() => setHeaderSettingOpen(true)}>
            헤더 설정
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<FaPlus size={12} />}
            onClick={() => navigate('/all-in-one-pass/create')}
          >
            올인원패스 개설
          </Button>
        </div>
      </Header>

      {isLoading ? (
        <LoadingContainer />
      ) : error ? (
        <div className="py-4 text-center">에러 발생</div>
      ) : list.length === 0 ? (
        <EmptyContainer text="개설된 올인원패스가 없습니다." />
      ) : (
        <DataGrid
          autoHeight
          rows={list}
          columns={columns}
          pagination
          pageSizeOptions={[10, 20, 50, 100]}
          paginationModel={paginationModel}
          onPaginationModelChange={handlePaginationModelChange}
        />
      )}

      <PassHeaderSettingDialog
        open={headerSettingOpen}
        onClose={() => setHeaderSettingOpen(false)}
      />
    </main>
  );
}
