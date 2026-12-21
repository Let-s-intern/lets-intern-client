import { LOCALIZED_YYYY_MDdd_HHmm } from '@/data/dayjsFormat';
import Heading from '@/domain/admin/ui/heading/Heading';
import dayjs from '@/lib/dayjs';
import { Button, Switch } from '@mui/material';
import {
  DataGrid,
  GridActionsCellItem,
  GridColDef,
  GridRowParams,
} from '@mui/x-data-grid';
import { Pencil, Trash } from 'lucide-react';
import { useState } from 'react';
import SeasonEventNavLabelDialog from './SeasonEventNavLabelDialog';
import StaticPageFormDialog from './StaticPageFormDialog';
import {
  StaticPage,
  useDeleteAdminStaticPage,
  useGetAdminStaticPageList,
  usePatchAdminStaticPage,
} from './staticPageApi';
import { dedicatedPageOf, webPathOf } from './staticPagePaths';

const WEB_URL = import.meta.env.VITE_WEB_URL ?? 'http://localhost:3000';

/**
 * 운영이 만든 HTML 을 올리고, 하위주소(slug)마다 하나를 노출한다. 컨셉을 바꿀 때는 새로 올리고 노출을 켠다.
 * bigfirm 은 /mentoring-event 를 대신하고, 그 밖의 하위주소는 /event/{하위주소} 로 열린다.
 */
export default function StaticPageListPage() {
  const { data = [] } = useGetAdminStaticPageList();
  const patch = usePatchAdminStaticPage();
  const remove = useDeleteAdminStaticPage();
  // null: 닫힘, 'new': 등록, StaticPage: 그 행 수정
  const [editing, setEditing] = useState<StaticPage | 'new' | null>(null);
  const [navLabelOpen, setNavLabelOpen] = useState(false);

  const columns: GridColDef<StaticPage>[] = [
    {
      field: 'slug',
      headerName: '노출 위치',
      width: 200,
      valueFormatter: (value: string) => dedicatedPageOf(value)?.label ?? value,
    },
    { field: 'title', headerName: '제목', flex: 1 },
    {
      field: 'isVisible',
      headerName: '노출',
      width: 90,
      renderCell: ({ row }) => (
        <Switch
          checked={row.isVisible}
          onChange={(e) =>
            patch.mutate({ id: row.id, isVisible: e.target.checked })
          }
        />
      ),
    },
    {
      field: 'htmlUrl',
      headerName: 'HTML',
      width: 90,
      sortable: false,
      renderCell: ({ row }) => (
        <a href={row.htmlUrl} target="_blank" rel="noreferrer">
          원본
        </a>
      ),
    },
    {
      field: 'preview',
      headerName: '웹 주소',
      width: 260,
      sortable: false,
      renderCell: ({ row }) => (
        <a
          href={`${WEB_URL}${webPathOf(row.slug)}`}
          target="_blank"
          rel="noreferrer"
        >
          {webPathOf(row.slug)}
        </a>
      ),
    },
    {
      field: 'lastModifiedDate',
      headerName: '수정일',
      width: 180,
      valueFormatter: (value: string | null) =>
        value ? dayjs(value).format(LOCALIZED_YYYY_MDdd_HHmm) : '',
    },
    {
      field: 'actions',
      type: 'actions',
      width: 90,
      getActions: (params: GridRowParams<StaticPage>) => [
        <GridActionsCellItem
          key="edit"
          icon={<Pencil size={18} />}
          label="수정"
          onClick={() => setEditing(params.row)}
        />,
        <GridActionsCellItem
          key="delete"
          icon={<Trash color="red" size={18} />}
          label="삭제"
          onClick={() => {
            if (!window.confirm('삭제할까요?')) return;
            remove.mutate(params.row.id);
          }}
        />,
      ],
    },
  ];

  return (
    <div className="p-5">
      <Heading>정적 페이지 관리</Heading>
      <div className="flex justify-end gap-2 pb-2">
        <Button variant="outlined" onClick={() => setNavLabelOpen(true)}>
          헤더 메뉴 이름
        </Button>
        <Button variant="outlined" onClick={() => setEditing('new')}>
          HTML 등록
        </Button>
      </div>
      <DataGrid
        autoHeight
        rows={data}
        columns={columns}
        disableRowSelectionOnClick
        hideFooter
      />
      {editing && (
        <StaticPageFormDialog
          key={editing === 'new' ? 'new' : editing.id}
          open
          page={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      <SeasonEventNavLabelDialog
        open={navLabelOpen}
        onClose={() => setNavLabelOpen(false)}
      />
    </div>
  );
}
