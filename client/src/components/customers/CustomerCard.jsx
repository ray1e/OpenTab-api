import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card.jsx";

const CustomerCard = ({
  customerName,
  amount,
  activeTabs,
  className,
  onSelect,
}) => {
  return (
    <div className={className}>
      <Card
        role="button"
        tabIndex={0}
        onClick={onSelect}
        className="transition-transform duration-200 ease-out hover:scale-102 cursor-pointer"
      >
        <CardContent>
          <div className="flex justify-between">
            <span className="text-base font-semibold">{customerName}</span>
            <span className="text-destructive text-base font-medium shrink-0 whitespace-nowrap">
              Ksh. {amount}
            </span>
          </div>
          <div>
            <span className="text-sm font-light">
              {activeTabs} unpaid {activeTabs !== 1 ? "tabs" : "tab"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerCard;
