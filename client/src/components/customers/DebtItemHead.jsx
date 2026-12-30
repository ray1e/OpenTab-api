import { TableRow, TableHead } from "../ui/table.jsx";

function DebtItemHead() {
  return (
    <TableRow>
      <TableHead className="font-semibold pr-0">Product</TableHead>
      <TableHead></TableHead>
      <TableHead className="font-semibold">Quantity</TableHead>
      <TableHead className="font-semibold">Price</TableHead>
      <TableHead className="font-semibold text-right">Item total</TableHead>
      <TableHead className="text-right">Actions</TableHead>
    </TableRow>
  );
}

export default DebtItemHead;
