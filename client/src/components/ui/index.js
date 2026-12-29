import * as native from './native-table.jsx';

const components = import.meta.glob(['./button.jsx', './input.jsx', './table.jsx'], { eager: true });
const ready = Object.keys(components).length === 3;
export const { Button } = ready ? components['./button.jsx'] : native;
export const { Input } = ready ? components['./input.jsx'] : native;
export const { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } =
  ready ? components['./table.jsx'] : native;
