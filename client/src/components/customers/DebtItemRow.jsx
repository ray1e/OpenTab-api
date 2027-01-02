import { TableRow, TableCell } from "../ui/table.jsx";
import { Badge } from "../ui/badge.jsx";
import { formatCurrency } from "@/utils/formatCurrency.js";
import DebtItemActions from "./DebtItemActions.jsx";
import { Checkbox } from "../ui/checkbox.jsx";

function DebtItemRow({
  item,
  tab,
  onEditItem,
  onPayItem,
  selectedRows,
  onSelectRow,
}) {
  const handleSelectRow = (itemId, checked) => {
    const newSelected = new Set(selectedRows);
    if (checked) {
      newSelected.add(itemId);
    } else {
      newSelected.delete(itemId);
    }
    onSelectRow(newSelected);
  };

  return (
    <TableRow>
      <TableCell>
        <Checkbox
          id={`item-${item._id}-checkbox`}
          name={`item-${item._id}-checkbox`}
          checked={selectedRows.has(item._id)}
          onCheckedChange={(checked) => handleSelectRow(item._id, checked)}
        />
      </TableCell>

      <TableCell className="font-medium">{item?.itemName}</TableCell>
      <TableCell className="px-0 w-fit">
        {item?.itemPaid && (
          <Badge
            variant="outline"
            className="border border-green-500 text-green-700"
          >
            Paid
          </Badge>
        )}
      </TableCell>
      <TableCell>{item?.itemQuantity}</TableCell>
      <TableCell>{formatCurrency(item?.itemPrice)}</TableCell>
      <TableCell className="text-right">
        {formatCurrency(item?.itemPrice * item?.itemQuantity)}
      </TableCell>
      <TableCell className="text-right">
        <DebtItemActions
          onEditItem={onEditItem}
          onPayItem={onPayItem}
          item={item}
          tab={tab}
        />
      </TableCell>
    </TableRow>
  );
}

export default DebtItemRow;
