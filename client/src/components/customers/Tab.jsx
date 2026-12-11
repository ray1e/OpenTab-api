import { Button } from "../ui/button.jsx";

const Tab = ({ onClick, className, label }) => {
  return (
    <Button variant="outline" onClick={onClick} className={className}>
      {label}
    </Button>
  );
};

export default Tab;
