import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card.jsx";

const CustomerCard = ({ customerName, amount, activeTabs, className }) => {
  return (
    <div className={className}>
      <Card>
        <CardContent>
          <div className="flex justify-between">
            <span className="text-lg font-semibold">{customerName}</span>
            <span className="text-destructive text-xl font-bold shrink-0 whitespace-nowrap">
              Ksh. {amount}
            </span>
          </div>
          <div>
            <span className="text-base font-medium">
              {activeTabs} unpaid {activeTabs > 1 ? "tabs" : "tab"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerCard;
