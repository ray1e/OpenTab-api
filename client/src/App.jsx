import { Home } from "./pages/Home.jsx";
import { TooltipProvider } from "./components/ui/tooltip.jsx";
import store from "./store.js";
import { Provider } from "react-redux";
import { Route, Routes } from "react-router-dom";

function App() {
  return (
    <>
      <Provider store={store}>
        <TooltipProvider>
          <Routes>
            <Route path="/" element={<Home />} />
          </Routes>
        </TooltipProvider>
      </Provider>
    </>
  );
}

export default App;
