import { Skeleton } from '../../components/ui/Skeleton.jsx';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '../../components/ui/index.js';
import { columns } from './columns.jsx';
import './table.css';

export function TaskSkeletonRows({ rows }) {
  return Array.from({ length: rows }, (_, index) => (
    <TableRow key={`loading-${index}`} aria-hidden="true">
      <TableCell>
        <Skeleton className="placeholder-title" />
        <Skeleton className="placeholder-description" />
      </TableCell>
      <TableCell>
        <Skeleton />
      </TableCell>
      <TableCell>
        <Skeleton />
      </TableCell>
      <TableCell>
        <Skeleton />
      </TableCell>
      <TableCell>
        <Skeleton className="placeholder-actions" />
      </TableCell>
    </TableRow>
  ));
}

export default function TaskTableSkeleton({ rows }) {
  return (
    <div className="task-table" role="status" aria-label="Loading tasks">
      <Table aria-hidden="true">
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.header}>{column.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TaskSkeletonRows rows={rows} />
        </TableBody>
      </Table>
    </div>
  );
}
