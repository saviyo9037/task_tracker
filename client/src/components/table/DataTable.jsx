import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from '@tanstack/react-table';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '../ui/index.js';
import { TaskSkeletonRows } from '../../features/tasks/TaskTableSkeleton.jsx';

export function DataTable({ data, columns, meta, label, loadingRows = 0 }) {
  const table = useReactTable({
    data,
    columns,
    getRowId: (task) => task._id,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    meta,
  });
  return (
    <Table aria-label={label} aria-busy={loadingRows > 0}>
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => (
              <TableHead key={header.id} scope="col">
                {header.column.columnDef.header}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
        {loadingRows > 0 && <TaskSkeletonRows rows={loadingRows} />}
      </TableBody>
    </Table>
  );
}
