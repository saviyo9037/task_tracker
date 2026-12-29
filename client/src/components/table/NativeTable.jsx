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
  return (
    <Table aria-label={label} aria-busy={loadingRows > 0}>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.header} scope="col">
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((task) => (
          <TableRow key={task._id}>
            {columns.map(({ header, accessorKey, cell }) => (
              <TableCell key={header}>
                {cell({
                  row: { original: task },
                  getValue: () => task[accessorKey],
                  table: { options: { meta } },
                })}
              </TableCell>
            ))}
          </TableRow>
        ))}
        {loadingRows > 0 && <TaskSkeletonRows rows={loadingRows} />}
      </TableBody>
    </Table>
  );
}
