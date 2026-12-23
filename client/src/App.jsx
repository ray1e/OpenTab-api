import { Home } from "./pages/Home.jsx";
import { TooltipProvider } from "./components/ui/tooltip.jsx";
import store from "./store.js";
import { Provider } from "react-redux";

function App() {
  return (
    <>
      <Provider store={store}>
        <TooltipProvider>
          <Home></Home>
        </TooltipProvider>
      </Provider>
    </>
  );
}

export default App;
