import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../ui/index.js';

export function DataTable({ data, columns, meta, label }) {
  return (
    <Table aria-label={label}>
      <TableHeader><TableRow>
        {columns.map(column => <TableHead key={column.header} scope="col">{column.header}</TableHead>)}
      </TableRow></TableHeader>
      <TableBody>
        {data.map(task => (
          <TableRow key={task._id}>
            {columns.map(({ header, accessorKey, cell }) => (
              <TableCell key={header}>{cell({
                row: { original: task },
                getValue: () => task[accessorKey],
                table: { options: { meta } },
              })}</TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
