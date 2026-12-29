// Native controls while the registry components are unavailable.
export const Button = props => <button {...props} />;
export const Input = props => <input {...props} />;
export function Table(props) {
  return <div data-slot="table-container"><table data-slot="table" {...props} /></div>;
}

export const TableHeader = props => <thead data-slot="table-header" {...props} />;
export const TableBody = props => <tbody data-slot="table-body" {...props} />;
export const TableRow = props => <tr data-slot="table-row" {...props} />;
export const TableHead = props => <th data-slot="table-head" {...props} />;
export const TableCell = props => <td data-slot="table-cell" {...props} />;
