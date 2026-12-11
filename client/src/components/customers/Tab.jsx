import { Button } from "../ui/button.jsx";
import { cn } from "cn";
const Tab = ({ onClick, className, label }) => {
  return (
    <Button variant="outline" onClick={onClick} className={cn(className, "text-sm")}>
      {label}
    </Button>
  );
};

export default Tab;
