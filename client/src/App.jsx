import { Home } from "./pages/Home.jsx";
import { TooltipProvider } from "./components/ui/tooltip.jsx";

function App() {
  return (
    <>
      <TooltipProvider>
        <Home></Home>
      </TooltipProvider>
    </>
  );
}

export default App;
