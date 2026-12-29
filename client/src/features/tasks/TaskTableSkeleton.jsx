import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/index.js';
import { columns } from './columns.jsx';
import './table.css';

export default function TaskTableSkeleton({ rows }) {
  return (
    <div className="task-table" role="status" aria-label="Loading tasks">
      <Table aria-hidden="true">
        <TableHeader><TableRow>
          {columns.map(column => <TableHead key={column.header}>{column.header}</TableHead>)}
        </TableRow></TableHeader>
        <TableBody>
          {Array.from({ length: rows }, (_, index) => (
            <TableRow key={index}>
              <TableCell><Skeleton className="placeholder-title" /><Skeleton className="placeholder-description" /></TableCell>
              <TableCell><Skeleton /></TableCell>
              <TableCell><Skeleton /></TableCell>
              <TableCell><Skeleton /></TableCell>
              <TableCell><Skeleton className="placeholder-actions" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
