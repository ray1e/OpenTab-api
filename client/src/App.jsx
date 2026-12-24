import { Home } from "./pages/Home.jsx";
import { TooltipProvider } from "./components/ui/tooltip.jsx";
import store from "./store.js";
import { Provider } from "react-redux";
import { Route, Routes } from "react-router-dom";
import { Toaster } from "./components/ui/toast.jsx";

function App() {
  return (
    <>
      <Provider store={store}>
        <TooltipProvider>
          <Toaster>
            <Routes>
              <Route path="/" element={<Home />} />
            </Routes>
          </Toaster>
        </TooltipProvider>
      </Provider>
    </>
  );
}

export default App;
